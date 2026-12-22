#!/bin/sh
# 用法：在 violin/src 執行 sh build.sh，輸出 ../violin3d.js（需要裝有 three 0.187 和 esbuild 的 node_modules）
NM=${NM:-../../../singroom-project/promo-video/node_modules}
NODE_PATH="$NM" "$NM/@esbuild/win32-x64/esbuild.exe" "${1:-main.js}" --bundle --minify --target=es2022 --format=iife --legal-comments=eof --outfile="${2:-../violin3d.js}" --log-level=warning
