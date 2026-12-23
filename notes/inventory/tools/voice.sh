#!/bin/bash
# voice and animation pass at 768x1024: Explain to Me on every subject (every tab of the grade-8 boards), then lessons autoplay
cd /home/claude
X="addition:3,subtraction:3,multiplication:3,division:4,fractions:5,probability:7,lines:8,placevalue:1,moneytime:2,equalfrac:4,tenths:4,ratios:6,proportions:7"
T=""
for op in functions pythagoras equations systems intervals; do for t in 0 1 2 3; do T="$T,$op:8:$t"; done; done
for op in areas unions inequal; do for t in 0 1 2 3 4; do T="$T,$op:8:$t"; done; done
for t in 0 1 2 3 4 5; do T="$T,volume:8:$t"; done
T=${T#,}
( OUT=exp T=120000 node invx.cjs $X 768x1024 > inv/exp1.log 2>&1 ) &
( OUT=exp T=120000 node invx.cjs $T 768x1024 > inv/exp2.log 2>&1 ) &
wait
( OUT=lesv SPD=22 TL=100000 PARTS=learn node inv.cjs volume:8,areas:8 768x1024 > inv/lesv1.log 2>&1 ) &
( OUT=lesv SPD=22 TL=100000 PARTS=learn LES=1,5,9 node inv.cjs addition:3,fractions:5,probability:7,lines:8,ratios:6,pythagoras:8,functions:8,systems:8,intervals:8,unions:8,inequal:8 768x1024 > inv/lesv2.log 2>&1 ) &
wait
echo VOICE-DONE >> inv/stage.txt
