#!/bin/sh
# 用法：sh _src/build.sh <站> [輸出檔]：把 _src/<站>.js 打包成 <站>/scene.js（three 0.187＋esbuild 借用 promo-video 的 node_modules）
cd "$(dirname "$0")"
NM=../../singroom-project/promo-video/node_modules
NODE_PATH="$NM" "$NM/@esbuild/win32-x64/esbuild.exe" "$1.js" --bundle --minify --target=es2022 --format=iife --legal-comments=eof --outfile="${2:-../$1/scene.js}" --log-level=error
