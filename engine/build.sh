#!/usr/bin/env bash
# Builds litehtml + bridge to a single JS file (wasm embedded).
# usage: LITEHTML=/path/to/litehtml ./build.sh   (needs emcc on PATH)
set -e
here=$(cd "$(dirname "$0")" && pwd); obj=${OBJ:-/tmp/lh-obj}; mkdir -p "$obj"
# needs the binaryen version that matches your emscripten (4.0.9 expects 123)
inc="-I$LITEHTML/include -I$LITEHTML/include/litehtml -I$LITEHTML/src -I$LITEHTML/src/gumbo/src"
export inc obj
cc1() { o="$obj/$(basename "$1").o"; [ "$o" -nt "$1" ] && exit 0
  case $1 in *.c) emcc -Oz $inc -c "$1" -o "$o";; *) em++ -Oz -std=c++17 $inc -c "$1" -o "$o";; esac; }
export -f cc1
ls "$LITEHTML"/src/*.cpp "$LITEHTML"/src/gumbo/src/*.c "$here"/litehtml_wasm.cpp | xargs -P"$(nproc)" -I{} bash -c 'cc1 {}'
em++ -Oz "$obj"/*.o -o "$here/../public/litehtml.js" \
  -sMODULARIZE -sEXPORT_NAME=createLitehtml -sSINGLE_FILE -sALLOW_MEMORY_GROWTH -sENVIRONMENT=web,node -sFILESYSTEM=0 \
  -sEXPORTED_FUNCTIONS=_malloc,_free -sEXPORTED_RUNTIME_METHODS=stringToNewUTF8
ls -la "$here/../public/litehtml.js"
