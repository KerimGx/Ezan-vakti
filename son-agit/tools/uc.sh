#!/bin/bash
# üç sınıfı aynı anda ölç: tools/uc.sh <zorluk> <bölge> → özet
D=$(mktemp -d); cd "$(dirname "$0")/.."; for c in yasbozan golgebicen kandilci; do timeout ${3:-110} node tools/bot.mjs $c $1 $2 1 > $D/$c 2>&1 & done; wait
for c in yasbozan golgebicen kandilci; do echo "== $c"; grep -E "TAKILDI|GECEMEDI|KAPALI|BITTI|hesap|Error" $D/$c | cut -c1-220; grep -oE "z[0-9]+ sv[0-9]+ oyuncu[0-9]+ [0-9.]+dk|olum[0-9]+|boss[0-9]+sn" $D/$c | paste -sd' ' | sed 's/ z/\nz/g' | awk '{printf "%s%s", $0, (NR%4?" | ":"\n")}'; echo; done; rm -r $D
