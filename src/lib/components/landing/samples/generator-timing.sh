$ time webrpc-gen -schema=api.ridl -target=golang \
    -pkg=proto -server -client -out=proto/api.gen.go

real    0m0.21s