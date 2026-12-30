import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="segmentar-pessoa",categoria="visao",dona="K-O.R";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kor:visao:segmentar-pessoa",[]);h.push(registro);salvar("kor:visao:segmentar-pessoa",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"segmentar pessoa: "+(texto||"pronto"),registro}}
export function historico(){return ler("kor:visao:segmentar-pessoa",[])}
