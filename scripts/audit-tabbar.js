(() => {
  const de = document.documentElement
  const tabs = [...document.querySelectorAll('.nb-tab')]
  const labels = tabs.map((t) => {
    const s = t.querySelector('span')
    return { txt: s.textContent, over: s.scrollWidth - s.clientWidth }
  })
  const st = document.querySelector('.top-16')
  const fbWrap = document.querySelector('div.fixed')
  let fb = null
  for (const d of document.querySelectorAll('div.fixed')) {
    const b = d.querySelector('button')
    if (b && /PDF/.test(b.textContent)) {
      const r = b.getBoundingClientRect()
      const tb = document.querySelector('.nb-tabbar').getBoundingClientRect()
      fb = {
        text: b.textContent.trim(),
        w: Math.round(r.width),
        h: Math.round(r.height),
        bottom: Math.round(r.bottom),
        gapToTabbar: Math.round(tb.top - r.bottom),
      }
    }
  }
  return JSON.stringify({
    sideways: de.scrollWidth > de.clientWidth + 1,
    clippedLabels: labels.filter((l) => l.over > 0),
    stickyH: st ? Math.round(st.getBoundingClientRect().height) : null,
    floatBtn: fb,
  })
})()
