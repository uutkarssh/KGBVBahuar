import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'

/**
 * Captures the hidden A4 sheet element with html2canvas at scale 3
 * and puts it on a single A4 portrait page of a jsPDF document.
 * html2canvas is used (instead of jsPDF text rendering) so all Hindi
 * conjuncts and matras render exactly like the browser shows them.
 */
export async function exportSheetToPdf(sheetEl: HTMLElement, fileName: string): Promise<void> {
  const canvas = await html2canvas(sheetEl, {
    scale: 3,
    backgroundColor: '#ffffff',
    logging: false,
    useCORS: false,
    allowTaint: false,
  })

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true })
  const pw = pdf.internal.pageSize.getWidth()
  const ph = pdf.internal.pageSize.getHeight()
  pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pw, ph, undefined, 'FAST')
  pdf.save(fileName)
}

/** Same capture but returns a Blob (used for the Share button). */
export async function sheetToPdfBlob(sheetEl: HTMLElement): Promise<Blob> {
  const canvas = await html2canvas(sheetEl, {
    scale: 3,
    backgroundColor: '#ffffff',
    logging: false,
  })
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true })
  const pw = pdf.internal.pageSize.getWidth()
  const ph = pdf.internal.pageSize.getHeight()
  pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pw, ph, undefined, 'FAST')
  return pdf.output('blob')
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 4000)
}
