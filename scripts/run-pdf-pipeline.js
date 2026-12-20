(async () => {
  const load = (src) =>
    new Promise((res, rej) => {
      const s = document.createElement('script')
      s.src = src
      s.onload = res
      s.onerror = rej
      document.head.appendChild(s)
    })
  const base = location.pathname.replace(/\/[^/]*$/, '')
  if (!window.html2canvas) await load(base + '/html2canvas.min.js')
  if (!window.jspdf) await load(base + '/jspdf.umd.min.js')

  const sheetEl = document.getElementById('pdf-sheet')
  if (!sheetEl) return 'NO SHEET'

  // exactly the app's pipeline (lib/pdf.ts): html2canvas scale 3 -> jsPDF A4 portrait
  const canvas = await html2canvas(sheetEl, {
    scale: 3,
    backgroundColor: '#ffffff',
    logging: false,
    useCORS: false,
    allowTaint: false,
  })
  const { jsPDF } = window.jspdf
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true })
  const pw = pdf.internal.pageSize.getWidth()
  const ph = pdf.internal.pageSize.getHeight()
  pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pw, ph, undefined, 'FAST')
  const pages = pdf.getNumberOfPages()
  const pdfBytes = pdf.output('arraybuffer').byteLength

  // small PNG (scale 1) of the same sheet for offline image analysis
  const small = await html2canvas(sheetEl, { scale: 1, backgroundColor: '#ffffff', logging: false })

  // stash results where the shell can read them in two steps
  window.__pdfResult = { pages, pdfBytes, canvasW: canvas.width, canvasH: canvas.height }
  return JSON.stringify(window.__pdfResult)
})()
