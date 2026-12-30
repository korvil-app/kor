import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="gerar-3d-base",categoria="construcao",dona="K-O.R";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kor:construcao:gerar-3d-base",[]);h.push(registro);salvar("kor:construcao:gerar-3d-base",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"gerar 3d base: "+(texto||"pronto"),registro}}
export function historico(){return ler("kor:construcao:gerar-3d-base",[])}
