(() => {
  // measure intrinsic (unconstrained) width of each tab label at 11px / -0.02em
  const out = []
  for (const tab of document.querySelectorAll('.nb-tab')) {
    const s = tab.querySelector('span')
    const probe = s.cloneNode(true)
    probe.style.maxWidth = 'none'
    probe.style.whiteSpace = 'nowrap'
    probe.style.display = 'inline-block'
    s.parentElement.appendChild(probe)
    out.push({ txt: probe.textContent, intrinsic: Math.ceil(probe.getBoundingClientRect().width) })
    probe.remove()
  }
  return JSON.stringify({ vw: window.innerWidth, labels: out })
})()
