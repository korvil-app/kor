import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="detectar-objetos",categoria="visao",dona="K-O.R";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kor:visao:detectar-objetos",[]);h.push(registro);salvar("kor:visao:detectar-objetos",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"detectar objetos: "+(texto||"pronto"),registro}}
export function historico(){return ler("kor:visao:detectar-objetos",[])}
