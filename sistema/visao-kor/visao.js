// Visão do K-O.R: quem comanda câmeras e visual é o K-O.R; aqui só chama
// Uso neste foco: é o dono da visão: câmeras, scanner e gestos de todas as IAs
async function abrirCamera(video){
  const stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});
  video.srcObject = stream; return stream;
}
