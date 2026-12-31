// kor — chamada leve, sem duplicar o motor. Nicho: imagem, câmera e visual.
export function pedirPesquisa(assunto) {
  return { comando: 'pesquisa-combinada', iaPedido: 'kor', nicho: 'imagem, câmera e visual', assunto };
}
