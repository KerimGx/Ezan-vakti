#!/bin/bash
# tools/dv.sh çıktı bölge sınıf seviye yetenek kareler sütun kalite [boss]
S=/tmp/claude-0/s/963269571415/scratchpad; o=$1; shift; SURE=115000 W=640 H=330 node tools/onizle.mjs dovus "$@" $S/$o.png 2>&1 | head -12
