import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="ler-tela",categoria="leitura",dona="K-O.R";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kor:leitura:ler-tela",[]);h.push(registro);salvar("kor:leitura:ler-tela",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"ler tela: "+(texto||"pronto"),registro}}
export function historico(){return ler("kor:leitura:ler-tela",[])}
