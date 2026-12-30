#!/usr/bin/env python3
"""K-O.R cameras camera-frente: versao Python da funcao, PC/servidor."""
import json,datetime
def executar(entrada=""):
 return {"ok":True,"dona":"K-O.R","categoria":"cameras","funcao":"camera-frente","resultado":"camera-frente: "+str(entrada),"quando":datetime.datetime.now().isoformat()}
if __name__=="__main__": print(json.dumps(executar("teste"),ensure_ascii=False))
