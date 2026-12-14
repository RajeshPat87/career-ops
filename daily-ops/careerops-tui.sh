# careerops-tui.sh - shell shortcuts for the in-house dashboard (source from ~/.bashrc)
#   cdash    full-screen Go TUI over the tracker (career-ops dashboard/)
#   ctoday   today's run: shortlist + new evaluations + pipeline counts
#   clog     follow today's daily-run log
#   crun     run the daily job now (EVAL_TOP=0 crun = scan + triage only)

CO_DIR="${CO_DIR:-$HOME/career-ops}"

cdash() {
  local bin="$CO_DIR/dashboard/career-dashboard"
  if [ ! -x "$bin" ]; then
    command -v go >/dev/null || { echo "Go 1.24+ needed: see setup step 4"; return 1; }
    (cd "$CO_DIR" && node build-dashboard.mjs) || return 1
  fi
  "$bin" --path "$CO_DIR"
}

ctoday() {
  ( cd "$CO_DIR" || return
    local B=$'\e[1m' D=$'\e[2m' G=$'\e[32m' Y=$'\e[33m' R=$'\e[0m'
    echo "${B}CAREER-OPS  $(date '+%a %d %b %Y')${R}"
    echo "${D}────────────────────────────────────────────────────────${R}"
    local pend=$(awk '/^## Pending/{f=1;next}/^## /{f=0}f&&/^- \[ \]/' data/pipeline.md 2>/dev/null | wc -l)
    echo "Pipeline pending : $pend"
    if [ -f data/shortlist.md ]; then
      echo "$(head -1 data/shortlist.md | sed 's/^# //')"
      echo "${G}${B}Worth a look${R}"
      awk '/^## Worth/{f=1;next}/^## /{f=0}f&&/^- /' data/shortlist.md | head -15 | sed 's/^- /  • /'
      echo "${Y}Maybe${R}: $(awk '/^## Maybe/{f=1;next}/^## /{f=0}f&&/^- /' data/shortlist.md | wc -l)   ${D}Skip: $(awk '/^## Skip/{f=1;next}/^## /{f=0}f&&/^- /' data/shortlist.md | wc -l)${R}"
    else
      echo "no shortlist yet - run: crun"
    fi
    echo "${B}Evaluated today${R}"
    ls -t reports/*-"$(date +%F)".md 2>/dev/null | while read -r f; do
      printf "  %-6s %s\n" "$(grep -m1 -oE '[0-9]\.[0-9]/5' "$f")" "$(head -1 "$f" | sed 's/^# //')"
    done
    echo "${B}Tracker${R}"
    node stats.mjs --summary 2>/dev/null | head -12 | sed 's/^/  /'
    local log="data/daily-logs/$(date +%Y%m%d).log"
    [ -f "$log" ] && echo "${D}last step: $(grep '^===' "$log" | tail -1)${R}"
  )
}

clog() { tail -f "$CO_DIR/data/daily-logs/$(date +%Y%m%d).log"; }
crun() { "$HOME/bin/careerops-daily.sh" && ctoday; }
