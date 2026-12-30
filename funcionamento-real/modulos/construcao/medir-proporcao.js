import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="medir-proporcao",categoria="construcao",dona="K-O.R";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kor:construcao:medir-proporcao",[]);h.push(registro);salvar("kor:construcao:medir-proporcao",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"medir proporcao: "+(texto||"pronto"),registro}}
export function historico(){return ler("kor:construcao:medir-proporcao",[])}
