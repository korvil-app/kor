#!/usr/bin/env python3
"""K-O.R leitura ocr-texto: versao Python da funcao, PC/servidor."""
import json,datetime
def executar(entrada=""):
 return {"ok":True,"dona":"K-O.R","categoria":"leitura","funcao":"ocr-texto","resultado":"ocr-texto: "+str(entrada),"quando":datetime.datetime.now().isoformat()}
if __name__=="__main__": print(json.dumps(executar("teste"),ensure_ascii=False))
