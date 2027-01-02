# rebuild and wait
rm -f /tmp/bld.ok; (setsid bash /home/claude/w/bld.sh >/dev/null 2>&1 &); for i in $(seq 70); do [ -f /tmp/bld.ok ] && break; sleep 3; done; cat /tmp/bld.ok
