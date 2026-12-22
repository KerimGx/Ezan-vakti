#!/bin/bash
# kullanım: film.sh [çekim,çekim…]  (boşsa hepsi)
cd "$(dirname "$0")"; mkdir -p seg; rm -f film.done seg/hata.log; W=",$1,"
python3 segs.py > segs.txt
awk '{print $3-$2, $0}' segs.txt | sort -rn | cut -d' ' -f2- | while read id a b; do [ "$W" = ",," ] || [[ "$W" == *",$id,"* ]] && echo "$id $a $b"; done | xargs -P ${P:-4} -L 1 bash -c 'node render.js seg $1 $2 seg/$0.mp4 > seg/$0.log 2>&1 || echo "HATA $0" >> seg/hata.log'
[ -n "$NOCAT" ] && exit 0
awk '{print "file seg/"$1".mp4"}' segs.txt > list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i list.txt -i audio/final.m4a -map 0:v -map 1:a -c copy -shortest -movflags +faststart -metadata title="Âlemlere Rahmet" -metadata language=tur alemlere-rahmet.mp4 && echo tamam > film.done
