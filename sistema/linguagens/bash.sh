#!/usr/bin/env bash
# K-O.R em Bash — centro = (x + largura/2)
medirenquadramento() { echo $(( $1 + $2 )); }
echo "K-O.R: $(medirenquadramento 2 3)"
