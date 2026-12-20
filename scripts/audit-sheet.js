(() => {
  const sheet = document.getElementById('pdf-sheet')
  if (!sheet) return 'NO SHEET'
  const tables = [...sheet.querySelectorAll('table')]
  const badCells = []
  for (const td of sheet.querySelectorAll('td, th')) {
    if (td.scrollWidth > td.clientWidth + 1) badCells.push({ txt: td.textContent.slice(0, 22), over: td.scrollWidth - td.clientWidth })
  }
  const rows = tables.map((tb) => {
    const trs = [...tb.querySelectorAll('tbody tr')]
    const hts = trs.map((tr) => Math.round(tr.getBoundingClientRect().height))
    return { bodyRows: trs.length, heights: [...new Set(hts)], tableH: Math.round(tb.getBoundingClientRect().height) }
  })
  const t0 = tables[0].querySelector('tbody td')
  const cs = getComputedStyle(t0)
  const tickCells = [...sheet.querySelectorAll('td')].filter((td) => td.querySelector('svg'))
  const tickSample = tickCells[0]
  return JSON.stringify({
    fontsLoaded: document.fonts.check("12px 'Bakbak One'", 'आटा (गेहूँ)') && document.fonts.check("12px 'Bakbak One'", 'ABCDEFG'),
    clippedCells: badCells,
    tables: rows,
    cellBorder: cs.borderRightWidth + ' ' + cs.borderRightStyle + ' | ' + cs.borderBottomWidth,
    tableBorder: getComputedStyle(tables[0]).borderTopWidth + ' ' + getComputedStyle(tables[0]).borderLeftWidth,
    borderCollapse: getComputedStyle(tables[0]).borderCollapse,
    nameFont: getComputedStyle(sheet.querySelectorAll('td')[2]).fontSize,
    longNameFont: (() => {
      const tds = [...sheet.querySelectorAll('td')]
      const n = tds.find((td) => td.textContent.includes('कपड़े धोने'))
      return n ? getComputedStyle(n).fontSize + ' | ' + n.textContent.trim() : 'not found'
    })(),
    tickSample: tickSample ? { html: tickSample.innerHTML.replace(/\s+/g, ' ').slice(0, 160), h: Math.round(tickSample.getBoundingClientRect().height) } : null,
    title: sheet.children[0].textContent.trim().slice(0, 90),
    footer: sheet.children[2].textContent.trim().replace(/\s+/g, ' ').slice(0, 110),
    lastLine: sheet.children[3].textContent.trim(),
    sheetSize: Math.round(sheet.getBoundingClientRect().width) + 'x' + Math.round(sheet.getBoundingClientRect().height),
  })
})()
