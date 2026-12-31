#!/bin/bash
# Üç sınıfı aynı anda ölçer: tools/olc.sh <zorluk> <bölge>
D=$(mktemp -d); for c in yasbozan golgebicen kandilci; do timeout ${3:-58} node "$(dirname "$0")/bot.mjs" $c ${1:-1} ${2:-99} > $D/$c 2>&1 & done; wait
for c in yasbozan golgebicen kandilci; do echo "== $c"; grep -E "^(TAKILDI|GECEMEDI|CIKIS|TypeError|    at)" $D/$c | sort | uniq -c | head -6; grep -E "^[1-5] z.(1|3|5|7|8) " $D/$c | cut -c1-150; grep -E "ZORLUK|hesap" $D/$c; done
