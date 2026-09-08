#!/usr/bin/env bash
# 压缩 CSS / JS 到 .min 文件（HTML 引用的是 .min）；改完源文件后运行，deploy.sh 会自动调用
set -euo pipefail
cd "$(dirname "$0")/.."
npx --yes csso-cli site/css/style.css -o site/css/style.min.css
npx --yes terser site/js/main.js -o site/js/main.min.js -c -m --comments false
npx --yes terser site/js/build-core.js -o site/js/build-core.min.js -c -m --comments false
ls -la site/css/style.min.css site/js/main.min.js site/js/build-core.min.js | awk '{print $5, $9}'
