import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="exportar-visual",categoria="construcao",dona="K-O.R";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kor:construcao:exportar-visual",[]);h.push(registro);salvar("kor:construcao:exportar-visual",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"exportar visual: "+(texto||"pronto"),registro}}
export function historico(){return ler("kor:construcao:exportar-visual",[])}
