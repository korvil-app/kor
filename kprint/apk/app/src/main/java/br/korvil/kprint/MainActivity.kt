package br.korvil.kprint

import android.Manifest
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.media.projection.MediaProjectionManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.view.Gravity
import android.widget.Button
import android.widget.CheckBox
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast

class MainActivity : Activity() {

    private lateinit var micCheck: CheckBox
    private lateinit var statusView: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(48, 56, 48, 56)
            setBackgroundColor(Color.rgb(7, 3, 15))
        }

        root.addView(TextView(this).apply {
            text = "⚡ K-PRINT"
            textSize = 34f
            setTextColor(Color.rgb(192, 132, 252))
            gravity = Gravity.CENTER
        })
        root.addView(TextView(this).apply {
            text = "Captura KORVIL no celular\nBolha flutuante sobre qualquer app"
            textSize = 16f
            setTextColor(Color.rgb(221, 214, 254))
            gravity = Gravity.CENTER
            setPadding(0, 12, 0, 28)
        })
        root.addView(TextView(this).apply {
            text = "Como funciona:\n" +
                "• Toque na bolha ⚡ = print da tela inteira\n" +
                "• Segure a bolha = começar/parar a gravação de vídeo\n" +
                "• Arraste a bolha para mudar de lugar\n" +
                "• Funciona dentro de qualquer app, em primeiro ou segundo plano, gravando todo o uso enquanto estiver ativado\n" +
                "• Prints vão para Imagens/K-PRINT e vídeos para Filmes/K-PRINT\n\n" +
                "O Android pede sua permissão a cada ativação e mostra aviso de gravação. " +
                "App de banco ou protegido pode sair preto no print/vídeo."
            textSize = 15f
            setTextColor(Color.WHITE)
            setPadding(0, 0, 0, 24)
        })

        micCheck = CheckBox(this).apply {
            text = "Gravar minha voz junto (microfone)"
            setTextColor(Color.WHITE)
            textSize = 16f
        }
        root.addView(micCheck)

        root.addView(bigButton("1) Permitir bolha sobre os apps") {
            if (Settings.canDrawOverlays(this)) {
                toast("Bolha já permitida ✔")
            } else {
                startActivity(
                    Intent(
                        Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                        Uri.parse("package:$packageName")
                    )
                )
            }
        })

        root.addView(bigButton("2) ⚡ ATIVAR K-PRINT") { activate() })

        root.addView(bigButton("Parar K-PRINT") {
            startService(Intent(this, CaptureService::class.java).setAction(CaptureService.ACTION_STOP))
            toast("K-PRINT parado.")
        })

        statusView = TextView(this).apply {
            textSize = 14f
            setTextColor(Color.rgb(103, 232, 249))
            setPadding(0, 24, 0, 0)
        }
        root.addView(statusView)

        setContentView(ScrollView(this).apply { addView(root) })
        refreshStatus()
    }

    override fun onResume() {
        super.onResume()
        refreshStatus()
    }

    private fun refreshStatus() {
        if (!::statusView.isInitialized) return
        val bubble = if (Settings.canDrawOverlays(this)) "✔ permitida" else "✖ falta permitir (passo 1)"
        statusView.text = "Bolha sobre os apps: $bubble"
    }

    private fun bigButton(label: String, onClick: () -> Unit): Button =
        Button(this).apply {
            text = label
            textSize = 17f
            setPadding(24, 28, 24, 28)
            val lp = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
            lp.topMargin = 18
            layoutParams = lp
            setOnClickListener { onClick() }
        }

    private fun activate() {
        if (!Settings.canDrawOverlays(this)) {
            toast("Primeiro permita a bolha (passo 1).")
            return
        }
        val needed = mutableListOf<String>()
        if (Build.VERSION.SDK_INT >= 33 &&
            checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) needed.add(Manifest.permission.POST_NOTIFICATIONS)
        if (micCheck.isChecked &&
            checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED
        ) needed.add(Manifest.permission.RECORD_AUDIO)
        if (needed.isNotEmpty()) {
            requestPermissions(needed.toTypedArray(), REQ_PERMISSIONS)
            toast("Permita e toque em ATIVAR de novo.")
            return
        }
        val manager = getSystemService(MediaProjectionManager::class.java)
        @Suppress("DEPRECATION")
        startActivityForResult(manager.createScreenCaptureIntent(), REQ_CAPTURE)
    }

    @Deprecated("startActivityForResult simples, sem dependência extra")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode != REQ_CAPTURE) return
        if (resultCode != RESULT_OK || data == null) {
            toast("Captura não permitida.")
            return
        }
        val intent = Intent(this, CaptureService::class.java).apply {
            action = CaptureService.ACTION_START
            putExtra(CaptureService.EXTRA_RESULT_CODE, resultCode)
            putExtra(CaptureService.EXTRA_DATA, data)
            putExtra(CaptureService.EXTRA_MIC, micCheck.isChecked)
        }
        startForegroundService(intent)
        toast("K-PRINT ativo ⚡ Toque na bolha para print, segure para gravar.")
        moveTaskToBack(true)
    }

    private fun toast(msg: String) = Toast.makeText(this, msg, Toast.LENGTH_LONG).show()

    companion object {
        private const val REQ_CAPTURE = 1001
        private const val REQ_PERMISSIONS = 1002
    }
}
