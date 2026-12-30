import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="virar-camera",categoria="cameras",dona="K-O.R";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kor:cameras:virar-camera",[]);h.push(registro);salvar("kor:cameras:virar-camera",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"virar camera: "+(texto||"pronto"),registro}}
export function historico(){return ler("kor:cameras:virar-camera",[])}
