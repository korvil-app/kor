#!/usr/bin/env python3
"""K-O.R construcao medir-proporcao: versao Python da funcao, PC/servidor."""
import json,datetime
def executar(entrada=""):
 return {"ok":True,"dona":"K-O.R","categoria":"construcao","funcao":"medir-proporcao","resultado":"medir-proporcao: "+str(entrada),"quando":datetime.datetime.now().isoformat()}
if __name__=="__main__": print(json.dumps(executar("teste"),ensure_ascii=False))
