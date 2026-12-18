#!/usr/bin/env bash
# Menjalankan Maven: pakai 'mvn' di PATH, atau distribusi Maven di cache Maven Wrapper.
set -e

if command -v mvn >/dev/null 2>&1; then
  exec mvn "$@"
fi

MVN_BIN=$(find "$HOME/.m2/wrapper/dists" -maxdepth 4 -path "*/bin/mvn" -type f 2>/dev/null | head -n 1)
if [ -n "$MVN_BIN" ]; then
  exec "$MVN_BIN" "$@"
fi

echo "Maven tidak ditemukan. Pasang Maven 3.9+ atau pastikan cache Maven Wrapper tersedia di ~/.m2/wrapper/dists." >&2
exit 1
