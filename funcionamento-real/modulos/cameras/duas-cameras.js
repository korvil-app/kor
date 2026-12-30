import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="duas-cameras",categoria="cameras",dona="K-O.R";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kor:cameras:duas-cameras",[]);h.push(registro);salvar("kor:cameras:duas-cameras",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"duas cameras: "+(texto||"pronto"),registro}}
export function historico(){return ler("kor:cameras:duas-cameras",[])}
