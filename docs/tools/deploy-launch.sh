#!/bin/bash
# Safe live deploy that also handles NEW files and a homepage template merged from live.
# usage: deploy-launch.sh <label> <commit> <merged-json-file> file1 file2 ...
#   - every target must be committed at <commit> (working tree equal to it)
#   - a target that exists on live must equal BASE_COMMIT (what we last deployed); otherwise it is a conflict
#   - <merged-json-file> (e.g. templates/index.json) must equal live's current copy plus our additions:
#     every section/order entry on live must be unchanged in our version (no owner edit lost),
#     except sections we own, listed in OWN_SECTIONS=a,b
# Steps: 1 full live pull  2 conflict check  3 unpublished backup  4 verify backup identical
#        5 push --only targets  6 pull live again: only targets changed, each equal to <commit>
set -u
S=${WORK:-/c/Users/Moham/AppData/Local/Temp/als-deploy}; mkdir -p $S
R=/c/Users/Moham/Desktop/cursor_live_theme
STORE=s0fxf8-rf.myshopify.com; LIVE=143709175906
LABEL=$1; COMMIT=$2; MERGED=$3; shift 3; FILES="$@"
cd $S; rm -rf bk-$LABEL bkv-$LABEL post-$LABEL; mkdir bk-$LABEL bkv-$LABEL post-$LABEL
for f in $FILES; do git -C $R diff --quiet $COMMIT -- $f || { echo "ABORT: $f differs from $COMMIT"; exit 1; }; done
cmd //c "shopify.cmd theme pull --store $STORE --theme $LIVE --path bk-$LABEL" >/dev/null 2>&1
N=$(find bk-$LABEL -type f | wc -l); echo "live pulled: $N files"; [ $N -gt 400 ] || { echo "ABORT: pull incomplete"; exit 1; }
for f in $FILES; do
  if [ "$f" = "$MERGED" ]; then
    OWN_SECTIONS=${OWN_SECTIONS:-} python - "$S/bk-$LABEL/$f" "$R/$f" <<'PY' || { echo "ABORT: live $MERGED changed since merge"; exit 1; }
import json, sys
def load(p):
    t = open(p, encoding='utf8').read(); return json.loads(t[t.index('{'):])
import os
own = set(filter(None, os.environ.get('OWN_SECTIONS', '').split(',')))
live, ours = load(sys.argv[1]), load(sys.argv[2])
assert all(ours['sections'].get(k) == v for k, v in live['sections'].items() if k not in own), 'section changed'
assert [k for k in ours['order'] if k in live['sections']] == live['order'], 'order changed'
PY
  elif [ -f bk-$LABEL/$f ]; then
    # an existing live file must equal what we last deployed (BASE_COMMIT) or already equal the new version
    if git -C $R show ${BASE_COMMIT:-$COMMIT}:$f 2>/dev/null | diff -q --strip-trailing-cr - bk-$LABEL/$f >/dev/null; then echo "base ok: $f"
    elif git -C $R show $COMMIT:$f | diff -q --strip-trailing-cr - bk-$LABEL/$f >/dev/null; then echo "note: $f already on live and identical"
    else echo "ABORT: $f on live differs from ${BASE_COMMIT:-$COMMIT} (conflict)"; exit 1; fi
  fi
done
echo "conflict check: passed"
OUT=$(cmd //c "shopify.cmd theme push --store $STORE --path bk-$LABEL --unpublished --theme Backup-live-pre-$LABEL-$(date +%F) --json" 2>&1 | tail -3)
ID=$(echo "$OUT" | grep -o '"id":[0-9]*' | head -1 | cut -d: -f2); [ -n "$ID" ] || { echo "ABORT: backup upload failed: $OUT"; exit 1; }
cmd //c "shopify.cmd theme pull --store $STORE --theme $ID --path bkv-$LABEL" >/dev/null 2>&1
diff -rq --strip-trailing-cr bk-$LABEL bkv-$LABEL >/dev/null || { echo "ABORT: backup $ID not identical"; diff -rq --strip-trailing-cr bk-$LABEL bkv-$LABEL | head; exit 1; }
echo "backup verified: theme $ID ($N files identical)"
ONLY=$(for f in $FILES; do echo -n "--only $f "; done)
(cd $R && cmd //c "shopify.cmd theme push --store $STORE --theme $LIVE --allow-live $ONLY") 2>&1 | grep -iE "error|warn|pushed" | head -5
cmd //c "shopify.cmd theme pull --store $STORE --theme $LIVE --path post-$LABEL" >/dev/null 2>&1
CH=$(diff -rq --strip-trailing-cr bk-$LABEL post-$LABEL | sed -e 's/^Files bk-[^/]*\/\(.*\) and .*/\1/' -e "s/^Only in post-$LABEL\/\(.*\): \(.*\)/\1\/\2/"); echo "changed on live:"; echo "$CH"
for f in $FILES; do
  if [[ $f == *.json ]]; then
    python - "$S/post-$LABEL/$f" "$R/$f" <<'PY' && echo "OK $f" || echo "MISMATCH $f"
import json, sys
def load(p):
    t = open(p, encoding='utf8').read(); return json.loads(t[t.index('{'):])
assert load(sys.argv[1]) == load(sys.argv[2])
PY
  else
    git -C $R show $COMMIT:$f | cmp -s <(tr -d '\r' < /dev/stdin) <(tr -d '\r' < post-$LABEL/$f) && echo "OK $f" || {
      git -C $R show $COMMIT:$f > /tmp/c.bin; cmp -s /tmp/c.bin post-$LABEL/$f && echo "OK $f" || echo "MISMATCH $f"; }
  fi
done
EXTRA=$(echo "$CH" | grep -v -x -F "$(printf '%s\n' $FILES)" | grep -v '^$'); [ -z "$EXTRA" ] && echo "no unexpected changes" || echo "UNEXPECTED: $EXTRA"
echo "DONE backup=$ID"
