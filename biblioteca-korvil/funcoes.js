// Biblioteca K-O.R — funções reais e comandos combinados, sem duplicar nicho.
export const IA = {
  "repo": "kor",
  "nome": "K-O.R",
  "nicho": "imagem, câmera e visual",
  "funcoes": [
    "Visão pela câmera em tempo real",
    "Scanner de imagem e documento",
    "Reconhecer objetos e gestos",
    "Vídeo combinado com a voz da K-ONVERSA",
    "Telas renderizadas",
    "Câmeras de casa ENTRADA e VARANDA",
    "Foto e captura da câmera",
    "Descrição visual para o Kai resumir",
    "Monitoramento visual",
    "Chamar K-EDITOR para editar"
  ]
};
export function pedirPesquisa(assunto) { return { comando: "pesquisa-combinada", de: "kor", nicho: "imagem, câmera e visual", assunto }; }
export async function executar(comando, dados = {}, config = {}) {
  if (!config.endpoint) return { ok: false, motivo: "pronto para conectar: ligue o endpoint da IA/servidor", comando, dados };
  const r = await fetch(config.endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ia: "kor", comando, dados }) });
  return { ok: r.ok, status: r.status, resultado: r.ok ? await r.json() : null };
}
