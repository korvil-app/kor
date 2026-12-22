package br.korvil.kprint

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.ContentValues
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.hardware.display.DisplayManager
import android.hardware.display.VirtualDisplay
import android.media.ImageReader
import android.media.MediaRecorder
import android.media.projection.MediaProjection
import android.media.projection.MediaProjectionManager
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.ParcelFileDescriptor
import android.provider.MediaStore
import android.util.DisplayMetrics
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.TextView
import android.widget.Toast
import androidx.core.app.NotificationCompat
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class CaptureService : Service() {

    private val handler = Handler(Looper.getMainLooper())
    private var projection: MediaProjection? = null
    private var virtualDisplay: VirtualDisplay? = null
    private var imageReader: ImageReader? = null
    private var bubble: TextView? = null
    private var bubbleParams: WindowManager.LayoutParams? = null
    private var recorder: MediaRecorder? = null
    private var recording = false
    private var useMic = false
    private var videoUri: Uri? = null
    private var videoFd: ParcelFileDescriptor? = null
    private var width = 1080
    private var height = 1920
    private var density = 320

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_STOP -> {
                stopSelf()
                return START_NOT_STICKY
            }
            ACTION_PRINT -> {
                startForegroundNow()
                takeScreenshot()
                return START_NOT_STICKY
            }
            ACTION_RECORD -> {
                startForegroundNow()
                toggleRecord()
                return START_NOT_STICKY
            }
        }

        // ACTION_START (ou primeiro start)
        if (projection != null) return START_NOT_STICKY
        val resultCode = intent?.getIntExtra(EXTRA_RESULT_CODE, 0) ?: 0
        val data: Intent? = if (Build.VERSION.SDK_INT >= 33) {
            intent?.getParcelableExtra(EXTRA_DATA, Intent::class.java)
        } else {
            @Suppress("DEPRECATION")
            intent?.getParcelableExtra(EXTRA_DATA)
        }
        useMic = intent?.getBooleanExtra(EXTRA_MIC, false) ?: false
        if (resultCode == 0 || data == null) {
            stopSelf()
            return START_NOT_STICKY
        }

        // Android 14: serviço em primeiro plano (tipo mediaProjection) ANTES de pegar a projeção.
        startForegroundNow()

        val wm = getSystemService(WindowManager::class.java)
        if (Build.VERSION.SDK_INT >= 30) {
            val bounds = wm.currentWindowMetrics.bounds
            width = bounds.width()
            height = bounds.height()
            density = resources.displayMetrics.densityDpi
        } else {
            val metrics = DisplayMetrics()
            @Suppress("DEPRECATION")
            wm.defaultDisplay.getRealMetrics(metrics)
            width = metrics.widthPixels
            height = metrics.heightPixels
            density = metrics.densityDpi
        }
        if (width % 2 != 0) width -= 1
        if (height % 2 != 0) height -= 1

        val manager = getSystemService(MediaProjectionManager::class.java)
        val proj = manager.getMediaProjection(resultCode, data)
        projection = proj
        proj.registerCallback(object : MediaProjection.Callback() {
            override fun onStop() {
                handler.post { stopSelf() }
            }
        }, handler)

        val reader = ImageReader.newInstance(width, height, PixelFormat.RGBA_8888, 2)
        imageReader = reader
        virtualDisplay = proj.createVirtualDisplay(
            "K-PRINT",
            width,
            height,
            density,
            DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR,
            reader.surface,
            null,
            handler
        )
        showBubble()
        toast("K-PRINT ativo ⚡ Toque na bolha = print • Segure = gravar/parar")
        return START_NOT_STICKY
    }

    /* ---------------- bolha flutuante ---------------- */

    private fun showBubble() {
        if (bubble != null) return
        val wm = getSystemService(WindowManager::class.java)
        val size = (64 * resources.displayMetrics.density).toInt()
        val view = TextView(this).apply {
            text = "⚡"
            textSize = 26f
            gravity = Gravity.CENTER
            setTextColor(Color.WHITE)
            background = bubbleBackground(recording)
            elevation = 12f
        }
        val params = WindowManager.LayoutParams(
            size,
            size,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = 24
            y = 240
        }
        bubble = view
        bubbleParams = params

        var downX = 0f
        var downY = 0f
        var startX = 0
        var startY = 0
        var moved = false
        var longFired = false
        val longPress = Runnable {
            longFired = true
            toggleRecord()
        }
        view.setOnTouchListener { _, event ->
            when (event.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    downX = event.rawX
                    downY = event.rawY
                    startX = params.x
                    startY = params.y
                    moved = false
                    longFired = false
                    handler.postDelayed(longPress, 600)
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dx = (event.rawX - downX).toInt()
                    val dy = (event.rawY - downY).toInt()
                    if (kotlin.math.abs(dx) > 12 || kotlin.math.abs(dy) > 12) {
                        moved = true
                        handler.removeCallbacks(longPress)
                    }
                    params.x = startX + dx
                    params.y = startY + dy
                    runCatching { wm.updateViewLayout(view, params) }
                    true
                }
                MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                    handler.removeCallbacks(longPress)
                    if (!moved && !longFired && event.actionMasked == MotionEvent.ACTION_UP) {
                        takeScreenshot()
                    }
                    true
                }
                else -> false
            }
        }
        wm.addView(view, params)
    }

    private fun bubbleBackground(rec: Boolean): GradientDrawable =
        GradientDrawable().apply {
            shape = GradientDrawable.OVAL
            setColor(if (rec) Color.rgb(220, 38, 38) else Color.rgb(76, 29, 149))
            setStroke(4, if (rec) Color.rgb(252, 165, 165) else Color.rgb(103, 232, 249))
        }

    private fun refreshBubble() {
        bubble?.apply {
            text = if (recording) "⏺" else "⚡"
            background = bubbleBackground(recording)
        }
    }

    /* ---------------- print ---------------- */

    private fun takeScreenshot() {
        if (projection == null) {
            toast("Ative o K-PRINT primeiro.")
            return
        }
        if (recording) {
            toast("Gravando: pare o vídeo para tirar print.")
            return
        }
        // Esconde a bolha para ela não sair no print; a mudança de tela gera quadro novo.
        bubble?.visibility = View.INVISIBLE
        handler.postDelayed({
            val ok = captureFrame()
            bubble?.visibility = View.VISIBLE
            if (!ok) {
                // Segunda tentativa: quadro pode ainda não ter chegado.
                bubble?.visibility = View.INVISIBLE
                handler.postDelayed({
                    val ok2 = captureFrame()
                    bubble?.visibility = View.VISIBLE
                    if (!ok2) toast("Não consegui o print agora. Toque de novo.")
                }, 450)
            }
        }, 300)
    }

    private fun captureFrame(): Boolean {
        val reader = imageReader ?: return false
        val image = runCatching { reader.acquireLatestImage() }.getOrNull() ?: return false
        try {
            val plane = image.planes[0]
            val buffer = plane.buffer
            val pixelStride = plane.pixelStride
            val rowStride = plane.rowStride
            val rowPadding = rowStride - pixelStride * width
            val full = Bitmap.createBitmap(
                width + rowPadding / pixelStride,
                height,
                Bitmap.Config.ARGB_8888
            )
            full.copyPixelsFromBuffer(buffer)
            val cropped = Bitmap.createBitmap(full, 0, 0, width, height)
            if (cropped !== full) full.recycle()
            saveImage(cropped)
            cropped.recycle()
            return true
        } catch (e: Exception) {
            return false
        } finally {
            image.close()
        }
    }

    private fun saveImage(bitmap: Bitmap) {
        val name = "K-PRINT-" + stamp() + ".png"
        val values = ContentValues().apply {
            put(MediaStore.Images.Media.DISPLAY_NAME, name)
            put(MediaStore.Images.Media.MIME_TYPE, "image/png")
            put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/K-PRINT")
            put(MediaStore.Images.Media.IS_PENDING, 1)
        }
        val uri = contentResolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values)
        if (uri == null) {
            toast("Não consegui guardar o print.")
            return
        }
        contentResolver.openOutputStream(uri)?.use { out ->
            bitmap.compress(Bitmap.CompressFormat.PNG, 100, out)
        }
        values.clear()
        values.put(MediaStore.Images.Media.IS_PENDING, 0)
        contentResolver.update(uri, values, null, null)
        toast("Print guardado em Imagens/K-PRINT ✔")
    }

    /* ---------------- vídeo ---------------- */

    private fun toggleRecord() {
        if (projection == null) {
            toast("Ative o K-PRINT primeiro.")
            return
        }
        if (recording) stopRecording() else startRecording()
    }

    private fun startRecording() {
        val vd = virtualDisplay ?: return
        try {
            val name = "K-PRINT-" + stamp() + ".mp4"
            val values = ContentValues().apply {
                put(MediaStore.Video.Media.DISPLAY_NAME, name)
                put(MediaStore.Video.Media.MIME_TYPE, "video/mp4")
                put(MediaStore.Video.Media.RELATIVE_PATH, "Movies/K-PRINT")
                put(MediaStore.Video.Media.IS_PENDING, 1)
            }
            val uri = contentResolver.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, values)
                ?: throw IllegalStateException("sem destino")
            val fd = contentResolver.openFileDescriptor(uri, "w")
                ?: throw IllegalStateException("sem arquivo")
            videoUri = uri
            videoFd = fd

            val rec = if (Build.VERSION.SDK_INT >= 31) MediaRecorder(this) else {
                @Suppress("DEPRECATION")
                MediaRecorder()
            }
            if (useMic) rec.setAudioSource(MediaRecorder.AudioSource.MIC)
            rec.setVideoSource(MediaRecorder.VideoSource.SURFACE)
            rec.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
            rec.setOutputFile(fd.fileDescriptor)
            rec.setVideoSize(width, height)
            rec.setVideoEncoder(MediaRecorder.VideoEncoder.H264)
            rec.setVideoEncodingBitRate(8_000_000)
            rec.setVideoFrameRate(30)
            if (useMic) {
                rec.setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
                rec.setAudioEncodingBitRate(128_000)
                rec.setAudioSamplingRate(44_100)
            }
            rec.prepare()
            vd.setSurface(rec.surface)
            vd.resize(width, height, density)
            rec.start()
            recorder = rec
            recording = true
            refreshBubble()
            startForegroundNow()
            toast("Gravando tudo ⏺ Segure a bolha para parar.")
        } catch (e: Exception) {
            toast("Não consegui gravar: ${e.message}")
            runCatching { recorder?.release() }
            recorder = null
            recording = false
            videoFd?.close()
            videoFd = null
            videoUri?.let { contentResolver.delete(it, null, null) }
            videoUri = null
            imageReader?.surface?.let { virtualDisplay?.setSurface(it) }
            refreshBubble()
        }
    }

    private fun stopRecording() {
        val rec = recorder
        recorder = null
        recording = false
        var saved = false
        try {
            rec?.stop()
            saved = true
        } catch (e: Exception) {
            saved = false
        }
        runCatching { rec?.release() }
        videoFd?.close()
        videoFd = null
        val uri = videoUri
        videoUri = null
        if (uri != null) {
            if (saved) {
                val values = ContentValues().apply {
                    put(MediaStore.Video.Media.IS_PENDING, 0)
                }
                contentResolver.update(uri, values, null, null)
            } else {
                contentResolver.delete(uri, null, null)
            }
        }
        // Volta a alimentar o leitor de print.
        imageReader?.surface?.let { virtualDisplay?.setSurface(it) }
        refreshBubble()
        startForegroundNow()
        toast(if (saved) "Vídeo guardado em Filmes/K-PRINT ✔" else "Gravação curta demais, não guardou.")
    }

    /* ---------------- notificação / ciclo de vida ---------------- */

    private fun startForegroundNow() {
        val nm = getSystemService(NotificationManager::class.java)
        nm.createNotificationChannel(
            NotificationChannel(CHANNEL, "K-PRINT", NotificationManager.IMPORTANCE_LOW)
        )
        fun actionPending(action: String, code: Int): PendingIntent {
            val intent = Intent(this, CaptureService::class.java).setAction(action)
            return if (Build.VERSION.SDK_INT >= 26) {
                PendingIntent.getForegroundService(
                    this, code, intent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
            } else {
                PendingIntent.getService(
                    this, code, intent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
            }
        }
        val openApp = PendingIntent.getActivity(
            this, 0,
            Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val notification: Notification = NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(android.R.drawable.ic_menu_camera)
            .setContentTitle(if (recording) "K-PRINT gravando ⏺" else "K-PRINT ativo ⚡")
            .setContentText("Bolha: toque = print • segure = gravar/parar")
            .setContentIntent(openApp)
            .setOngoing(true)
            .addAction(0, "Print", actionPending(ACTION_PRINT, 1))
            .addAction(0, if (recording) "Parar vídeo" else "Gravar", actionPending(ACTION_RECORD, 2))
            .addAction(0, "Parar tudo", actionPending(ACTION_STOP, 3))
            .build()
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(
                NOTIF_ID,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION
            )
        } else {
            startForeground(NOTIF_ID, notification)
        }
    }

    override fun onDestroy() {
        handler.removeCallbacksAndMessages(null)
        if (recording) {
            runCatching { recorder?.stop() }
            recording = false
        }
        runCatching { recorder?.release() }
        recorder = null
        videoFd?.close()
        videoFd = null
        bubble?.let { view ->
            runCatching { getSystemService(WindowManager::class.java).removeView(view) }
        }
        bubble = null
        runCatching { virtualDisplay?.release() }
        virtualDisplay = null
        runCatching { imageReader?.close() }
        imageReader = null
        runCatching { projection?.stop() }
        projection = null
        super.onDestroy()
    }

    private fun stamp(): String =
        SimpleDateFormat("yyyyMMdd-HHmmss", Locale.US).format(Date())

    private fun toast(msg: String) =
        handler.post { Toast.makeText(this, msg, Toast.LENGTH_LONG).show() }

    companion object {
        const val ACTION_START = "br.korvil.kprint.START"
        const val ACTION_STOP = "br.korvil.kprint.STOP"
        const val ACTION_PRINT = "br.korvil.kprint.PRINT"
        const val ACTION_RECORD = "br.korvil.kprint.RECORD"
        const val EXTRA_RESULT_CODE = "resultCode"
        const val EXTRA_DATA = "data"
        const val EXTRA_MIC = "mic"
        private const val CHANNEL = "kprint"
        private const val NOTIF_ID = 77
    }
}
