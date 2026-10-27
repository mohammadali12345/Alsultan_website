#!/bin/bash
# Safe live deploy: usage  deploy.sh <label> <prev-commit> <new-commit> file1 file2 ...
# 1 full pull of live -> 2 upload as unpublished backup -> 3 pull backup back and diff (must be identical)
# 4 conflict check: each target file on live must equal <prev-commit> -> 5 push --only targets
# 6 pull live back: exactly the target files changed, each equal to <new-commit>.
set -u
S=${WORK:-/c/Users/Moham/AppData/Local/Temp/als-deploy}; mkdir -p $S
R=/c/Users/Moham/Desktop/cursor_live_theme
STORE=s0fxf8-rf.myshopify.com; LIVE=143709175906
LABEL=$1; PREV=$2; NEW=$3; shift 3; FILES="$@"
cd $S
rm -rf bk-$LABEL bkv-$LABEL post-$LABEL; mkdir bk-$LABEL bkv-$LABEL post-$LABEL
cmd //c "shopify.cmd theme pull --store $STORE --theme $LIVE --path bk-$LABEL" >/dev/null 2>&1
N=$(find bk-$LABEL -type f | wc -l); echo "live pulled: $N files"; [ $N -gt 400 ] || { echo "ABORT: pull incomplete"; exit 1; }
for f in $FILES; do git -C $R show $PREV:$f > /tmp/prev 2>/dev/null || { echo "ABORT: $f not in $PREV"; exit 1; }
  diff -q --strip-trailing-cr /tmp/prev bk-$LABEL/$f >/dev/null || { echo "ABORT: live $f differs from $PREV (conflict)"; exit 1; }; done
echo "conflict check: all targets match $PREV"
OUT=$(cmd //c "shopify.cmd theme push --store $STORE --path bk-$LABEL --unpublished --theme Backup-live-pre-$LABEL-$(date +%F) --json" 2>&1 | tail -3)
ID=$(echo "$OUT" | grep -o '"id":[0-9]*' | head -1 | cut -d: -f2); [ -n "$ID" ] || { echo "ABORT: backup upload failed: $OUT"; exit 1; }
cmd //c "shopify.cmd theme pull --store $STORE --theme $ID --path bkv-$LABEL" >/dev/null 2>&1
diff -rq --strip-trailing-cr bk-$LABEL bkv-$LABEL >/dev/null || { echo "ABORT: backup $ID not identical"; exit 1; }
echo "backup verified: theme $ID ($N files identical)"
ONLY=$(for f in $FILES; do echo -n "--only $f "; done)
(cd $R && cmd //c "shopify.cmd theme push --store $STORE --theme $LIVE --allow-live $ONLY") >/dev/null 2>&1
cmd //c "shopify.cmd theme pull --store $STORE --theme $LIVE --path post-$LABEL" >/dev/null 2>&1
CH=$(diff -rq --strip-trailing-cr bk-$LABEL post-$LABEL | sed 's/^Files bk-[^/]*\/\(.*\) and .*/\1/'); echo "changed on live:"; echo "$CH"
for f in $FILES; do git -C $R show $NEW:$f | diff -q --strip-trailing-cr - post-$LABEL/$f >/dev/null && echo "OK $f" || echo "MISMATCH $f"; done
EXTRA=$(echo "$CH" | grep -v -x -F "$(printf '%s\n' $FILES)" | grep -v '^$'); [ -z "$EXTRA" ] && echo "no unexpected changes" || echo "UNEXPECTED: $EXTRA"
echo "DONE backup=$ID"
