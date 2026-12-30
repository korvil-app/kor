#!/usr/bin/env python3
"""K-O.R leitura comparar-imagens: versao Python da funcao, PC/servidor."""
import json,datetime
def executar(entrada=""):
 return {"ok":True,"dona":"K-O.R","categoria":"leitura","funcao":"comparar-imagens","resultado":"comparar-imagens: "+str(entrada),"quando":datetime.datetime.now().isoformat()}
if __name__=="__main__": print(json.dumps(executar("teste"),ensure_ascii=False))
