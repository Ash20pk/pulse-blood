#!/bin/sh
# Prints where LLVM's WebAssembly linker is.
for f in "$BLOOD_WASM_LD" "$(command -v wasm-ld)" /opt/homebrew/opt/lld*/bin/wasm-ld /usr/lib/llvm-*/bin/wasm-ld; do
  [ -n "$f" ] && [ -x "$f" ] && { echo "$f"; exit 0; }
done
echo "The React build needs LLVM's wasm-ld: brew install lld, or apt install lld. Or point BLOOD_WASM_LD at one." >&2
exit 1
