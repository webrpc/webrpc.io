# built in, pinned to a version if you like
webrpc-gen -schema=api.ridl -target=golang
webrpc-gen -schema=api.ridl -target=typescript@v0.31.0

# any Git repository, your fork included
webrpc-gen -schema=api.ridl \
    -target=github.com/acme/gen-rust@v0.3.0

# a folder on disk
webrpc-gen -schema=api.ridl \
    -target=./templates/validators