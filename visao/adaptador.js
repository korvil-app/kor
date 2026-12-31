// Adaptador original KORVIL — kor/visao (v2 frente1, offline principal)
// Base opcional online: MediaPipe Tasks Vision (Apache-2.0). Biblioteca nao copiada.
const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10';
export function status(){ return {ia:'kor',funcao:'visao',offlinePrincipal:true,
  exigeDownload:'MediaPipe via CDN + modelo .task (MBs a dezenas de MB) na 1a vez + permissao de camera. Depois cache.',
  semDownload:'analisarPixels/detectarMovimento executam; landmarks nao fingem funcionar.'}; }
export async function carregar(){ try{ const m=await import(CDN); return {ok:true,fonte:'cdn',modulo:m}; }
  catch(e){ return {ok:false,motivo:String(e),fallback:'analisarPixels/detectarMovimento'}; } }
export function analisarPixels(dados,largura,altura){ const n=largura*altura; let r=0,g=0,b=0,brilho=0;
  for(let i=0;i<n;i++){ const o=i*4; r+=dados[o]; g+=dados[o+1]; b+=dados[o+2];
    brilho+=0.2126*dados[o]+0.7152*dados[o+1]+0.0722*dados[o+2]; }
  return {pixels:n,brilhoMedio:+(brilho/n).toFixed(1),
    corMedia:{r:Math.round(r/n),g:Math.round(g/n),b:Math.round(b/n)}}; }
export function detectarMovimento(anterior,atual,largura,altura,limiar=25){ const n=largura*altura;
  let mudaram=0,soma=0; for(let i=0;i<n;i++){ const o=i*4;
    const d=Math.abs(atual[o]-anterior[o])+Math.abs(atual[o+1]-anterior[o+1])+Math.abs(atual[o+2]-anterior[o+2]);
    soma+=d; if(d/3>limiar) mudaram++; }
  const fracao=+(mudaram/n).toFixed(3);
  return {movimento:fracao>0.02,fracaoPixelsMudaram:fracao,diferencaMedia:+(soma/n/3).toFixed(1)}; }
export async function abrirCamera(video){ if(!globalThis.navigator?.mediaDevices?.getUserMedia)
    return {ok:false,motivo:'camera indisponivel neste ambiente'};
  try{ const stream=await navigator.mediaDevices.getUserMedia({video:true,audio:false});
    if(video) video.srcObject=stream; return {ok:true,stream}; }
  catch(e){ return {ok:false,motivo:String(e)}; } }
export function testeOffline(){ const preto=new Uint8ClampedArray([0,0,0,255, 0,0,0,255]);
  const branco=new Uint8ClampedArray([255,255,255,255, 0,0,0,255]);
  const a=analisarPixels(branco,2,1), m=detectarMovimento(preto,branco,2,1);
  return {ok:a.brilhoMedio===127.5 && m.movimento && m.fracaoPixelsMudaram===0.5,detalhe:{analise:a,movimento:m}}; }
