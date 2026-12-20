#!/bin/bash
# Verification sweep for the fixed KGBV app (subset matrix, page-load based).
BASE="http://localhost:4173/KGBVBahuar"
AUDIT='(() => {
  const de = document.documentElement;
  const out = { path: location.hash || "#/", sw: de.scrollWidth, cw: de.clientWidth,
    sidewaysScroll: de.scrollWidth > de.clientWidth + 1 };
  const hero = document.querySelector("section.nb-card-lg");
  if (hero) { out.heroBg = getComputedStyle(hero).backgroundColor; out.heroH1 = getComputedStyle(hero.querySelector("h1")).color; }
  const tabs = [...document.querySelectorAll(".nb-tab")];
  if (tabs.length) { out.tabs = tabs.length;
    out.labelsClipped = tabs.some(t => { const s = t.querySelector("span"); return s && s.scrollWidth > s.clientWidth + 1; }); }
  const st = document.querySelector(".top-16");
  if (st) out.stickyBarH = Math.round(st.getBoundingClientRect().height);
  const sa = [...document.querySelectorAll("button")].find(b => /सभी चुनें|Select all/.test(b.textContent));
  if (sa) out.twoBtnRow = getComputedStyle(sa.parentElement).display + " " + Math.round(sa.getBoundingClientRect().width);
  const nameEl = document.querySelector("[role=checkbox] .font-hindi");
  if (nameEl) out.nameClipped = nameEl.scrollWidth > nameEl.clientWidth + 1;
  const fb = [...document.querySelectorAll("button")].find(b => /PDF बनाएँ|Make PDF/.test(b.textContent) && getComputedStyle(b).position === "fixed");
  out.floatBtn = fb ? fb.textContent.trim() : null;
  return JSON.stringify(out);
})()'

run_page () {  # vw theme lang hash
  agent-browser open "$BASE/" >/dev/null 2>&1
  agent-browser eval "localStorage.setItem('kgbv.theme','$2'); localStorage.setItem('kgbv.lang','$3'); 'ok'" >/dev/null
  agent-browser open "$BASE/$4" >/dev/null 2>&1
  agent-browser reload >/dev/null 2>&1
  agent-browser wait --load networkidle >/dev/null 2>&1
  echo "[$1 $2 $3 $4] $(agent-browser eval "$AUDIT" 2>/dev/null | tail -1)"
}

for VW in 360 390 412; do
  agent-browser set viewport $VW 800 >/dev/null
  for THEME in light dark; do
    for PAGE in "" "#/checklist" "#/settings"; do run_page $VW $THEME hi "$PAGE"; done
  done
  run_page $VW light en "#/checklist"
  run_page $VW dark en ""
done
run_page 360 light hi "#/review"
run_page 360 light hi "#/history"
