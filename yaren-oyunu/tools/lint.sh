#!/bin/sh
# Tanımsız ad, çift anahtar gibi hataları arar: tools/lint.sh   (eslint yoksa .cache/lint içine kurar)
cd "$(dirname "$0")/.." || exit 1
L=${YAREN_LINT:-.cache/lint}
if [ ! -d "$L/node_modules/eslint" ]; then mkdir -p "$L" && (cd "$L" && npm init -y >/dev/null && npm i eslint@9 globals prettier@3 --silent >/dev/null); fi
L=$(cd "$L" && pwd)
cat > "$L/eslint.config.mjs" <<'X'
import globals from 'globals';
export default [{ files: ['**/*.js'], languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: { ...globals.browser } }, rules: { 'no-undef': 'error', 'no-dupe-keys': 'error', 'no-dupe-args': 'error', 'no-const-assign': 'error', 'no-redeclare': 'error', 'no-unreachable': 'warn', 'no-dupe-else-if': 'error', 'no-duplicate-case': 'error' } }];
X
rm -rf "$L/src" && cp -r src "$L/src" && cd "$L" && ./node_modules/.bin/eslint src && echo "lint temiz"
