#!/usr/bin/env python3
"""K-O.R cameras duas-cameras: versao Python da funcao, PC/servidor."""
import json,datetime
def executar(entrada=""):
 return {"ok":True,"dona":"K-O.R","categoria":"cameras","funcao":"duas-cameras","resultado":"duas-cameras: "+str(entrada),"quando":datetime.datetime.now().isoformat()}
if __name__=="__main__": print(json.dumps(executar("teste"),ensure_ascii=False))
