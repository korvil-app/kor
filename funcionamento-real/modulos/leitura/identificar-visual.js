import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="identificar-visual",categoria="leitura",dona="K-O.R";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kor:leitura:identificar-visual",[]);h.push(registro);salvar("kor:leitura:identificar-visual",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"identificar visual: "+(texto||"pronto"),registro}}
export function historico(){return ler("kor:leitura:identificar-visual",[])}
