#!/bin/bash
# the inventory, two at a time (2 cores): lessons layout pass, then Explain voice pass
cd /home/claude
A="addition:3,subtraction:3,multiplication:3,division:4,fractions:5,probability:7,lines:8,placevalue:1,moneytime:2,equalfrac:4,tenths:4,ratios:6,proportions:7,pythagoras:8,functions:8,equations:8,systems:8,volume:8,areas:8,intervals:8,unions:8,inequal:8"
run(){ OUT=$1 PARTS=$3 SETTLE=1700 TL=60000 node inv1.cjs $A $2 > inv/$1.log 2>&1; }
( run tabP 768x1024 learn,show; run lap 1366x768 learn; run big 2560x1440 learn ) &
( run tabL 1024x768 learn,show; run desk 1920x1080 learn; run phone 390x844 learn ) &
wait
echo LESSONS-DONE > inv/stage.txt
