#!/bin/bash
# coklu.sh <modül> <ad...>: dört işlemde üretir
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1; cd "$(dirname "$0")"; m=$1; shift; printf "%s\n" "$@" | xargs -P 4 -n ${GRUP:-6} sh -c 'IFS=,; python3 uret.py '$m' "$*" 2>&1 | grep -v " sn$" || true' _
