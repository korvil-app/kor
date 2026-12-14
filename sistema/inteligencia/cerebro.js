// Cérebro do K-O.R — foco: câmeras, visual, scanner e construção
const FOCO = "câmeras, visual, scanner e construção";
const COMANDOS = ["abrir câmera", "escanear", "construir visual"];
function pensar(pedido){
  const p = pedido.toLowerCase();
  const cmd = COMANDOS.find(c => p.includes(c.split(' ')[0]));
  return cmd ? {acao: cmd, foco: FOCO} : {acao:'perguntar', pergunta:'Quer que eu faça isso no foco de '+FOCO+'?'};
}
if (typeof module !== 'undefined') module.exports = {pensar, FOCO, COMANDOS};
