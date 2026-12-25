#!/bin/bash
# Rebuilds engine-*.js and engine-*.wasm from whisper.cpp. You only need this to update the engine.
# Needs: emscripten (tried with 4.0.9 and binaryen 123), cmake, curl.  Usage: whisper/src/build.sh [folder with whisper.cpp's code]
set -e
V=1.9.6; here=$(cd "$(dirname "$0")" && pwd); work=${WORK:-$(mktemp -d)}; src=$1
[ -n "$src" ] || { curl -sL https://github.com/ggml-org/whisper.cpp/archive/refs/tags/v$V.tar.gz | tar xz -C "$work"; src=$work/whisper.cpp-$V; }
src=$(cd "$src" && pwd)
one() { # name, flags for compiling, flags for linking
  emcmake cmake -S "$src" -B "$work/$1" -DCMAKE_BUILD_TYPE=Release -DBUILD_SHARED_LIBS=OFF -DGGML_OPENMP=OFF -DCMAKE_HAVE_LIBC_PTHREAD=1 -DTHREADS_HAVE_PTHREAD_ARG=0 -DWHISPER_WASM_SINGLE_FILE=OFF \
    -DWHISPER_BUILD_TESTS=OFF -DWHISPER_BUILD_EXAMPLES=OFF -DCMAKE_C_FLAGS="-O3 -msimd128 $2" -DCMAKE_CXX_FLAGS="-O3 -msimd128 $2" >/dev/null
  cmake --build "$work/$1" -j"$(nproc)" --target whisper
  em++ -O3 -msimd128 $2 -std=c++17 -I"$src/include" -I"$src/ggml/include" "$here/leaves-whisper.cpp" $(find "$work/$1" -name '*.a') -o "$here/../engine-$1.js" \
    -sMODULARIZE=1 -sEXPORT_NAME=LeavesWhisper -sENVIRONMENT=worker -sFILESYSTEM=0 -sALLOW_MEMORY_GROWTH=1 -sINITIAL_MEMORY=128MB -sSTACK_SIZE=5MB \
    -sEXPORTED_RUNTIME_METHODS=HEAPU8,HEAPF32,UTF8ToString,stringToNewUTF8 -sEXPORTED_FUNCTIONS=_malloc,_free -Wno-pthreads-mem-growth $3
}
one single "" "-sMAXIMUM_MEMORY=4GB"
one threads "-pthread" "-sMAXIMUM_MEMORY=2GB -sPTHREAD_POOL_SIZE=Module.leavesThreads"
ls -la "$here/.."
