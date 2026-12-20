import { ITEMS, UNIT_HI } from '../data/items'
import { MONTHS_HI } from '../i18n'
import { fmtDateForPrint } from '../types'
import type { Draft, Settings } from '../types'

/**
 * The exact A4 (794 x 1123 px) Hindi government-style demand sheet.
 * Rendered as HTML; captured with html2canvas for the PDF and reused
 * for the on-screen preview and window.print().
 */

interface Row {
  serial: number
  code: number | null
  name: string
  unit: string
  checked: boolean
  qty: string
}

function buildRows(draft: Draft): { left: Row[]; right: Row[] } {
  const sel = (serial: number) => draft.items[serial] ?? { checked: false, qty: '' }
  const std = (serial: number): Row => {
    const it = ITEMS[serial - 1]
    const s = sel(serial)
    return { serial, code: it.code, name: it.hi, unit: UNIT_HI[it.unit], checked: s.checked, qty: s.qty }
  }
  const left: Row[] = []
  const right: Row[] = []
  for (let s = 1; s <= 42; s++) left.push(std(s))
  for (let s = 43; s <= 70; s++) right.push(std(s))
  for (let i = 0; i < 10; i++) {
    const c = draft.custom[i]
    right.push({
      serial: 71 + i,
      code: null,
      name: c?.name ?? '',
      unit: c ? UNIT_HI[c.unit] : '',
      checked: !!c?.checked,
      qty: c?.qty ?? '',
    })
  }
  return { left, right }
}

function TickMark() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
      <path d="M3 13 L9 19 L21 5" stroke="#000" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Table({ rows }: { rows: Row[] }) {
  return (
    <table
      style={{
        width: 378,
        borderCollapse: 'collapse',
        tableLayout: 'fixed',
        fontSize: 7.5,
      }}
    >
      <colgroup>
        <col style={{ width: 32 }} />
        <col style={{ width: 46 }} />
        <col style={{ width: 176 }} />
        <col style={{ width: 82 }} />
        <col style={{ width: 42 }} />
      </colgroup>
      <thead>
        <tr style={{ height: 24 }}>
          <th className="sh" style={{ fontSize: 7.5 }}>क्र0सं0</th>
          <th className="sh" style={{ fontSize: 7.5 }}>सामान कोड</th>
          <th className="sh" style={{ fontSize: 7.5 }}>सामान का नाम / विवरण</th>
          <th className="sh" style={{ fontSize: 6.8 }}>अनुमानित आवश्यकता</th>
          <th className="sh" style={{ fontSize: 6.8 }}>मात्रा (इकाई)</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.serial} style={{ height: 21 }}>
            <td className="sc" style={{ textAlign: 'center' }}>{r.serial}</td>
            <td className="sc" style={{ textAlign: 'center' }}>{r.code ?? ''}</td>
            <td className="sc" style={{ textAlign: 'left', fontSize: r.name.length > 36 ? 6.6 : r.name.length > 44 ? 6 : 7.5 }}>
              {r.name}
            </td>
            <td className="sc" style={{ textAlign: 'center', fontWeight: 700 }}>
              {r.checked ? (
                <>
                  <TickMark />
                  {r.qty ? <span style={{ marginLeft: 2 }}>{r.qty}</span> : null}
                </>
              ) : null}
            </td>
            <td className="sc" style={{ textAlign: 'center' }}>{r.unit}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function Sheet({
  draft,
  settings,
  domId,
}: {
  draft: Draft
  settings: Settings
  domId?: string
}) {
  const { left, right } = buildRows(draft)
  return (
    <div
      id={domId}
      className="kgbv-sheet"
      style={{
        width: 794,
        height: 1123,
        background: '#ffffff',
        color: '#000',
        padding: '16px 16px 6px',
        fontFamily: "'Bakbak One', sans-serif",
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* header */}
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 15.5, fontWeight: 700, lineHeight: 1.25 }}>
          {settings.schoolName} {draft.place || settings.location}
        </div>
        <div style={{ fontSize: 11.5, lineHeight: 1.3 }}>
          Demand Of Food &amp; Daily use items For {settings.session}
        </div>
        <div style={{ fontSize: 11, lineHeight: 1.3 }}>
          (माह का नाम जिसके हेतु मांग पत्र प्रेषित किया जा रहा है: {MONTHS_HI[draft.monthIndex]})
        </div>
      </div>

      {/* two side-by-side tables */}
      <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
        <Table rows={left} />
        <Table rows={right} />
      </div>

      {/* footer */}
      <div
        style={{
          marginTop: 'auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          paddingLeft: 26,
          paddingRight: 26,
        }}
      >
        <div style={{ fontSize: 11.5 }}>दिनांक:- {fmtDateForPrint(draft.date)}</div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 11.5 }}>हस्ताक्षर ({settings.designation || 'वार्डेन'})</div>
          <div style={{ height: 18 }} />
          <div style={{ fontSize: 11.5, borderTop: '1px solid #000', paddingTop: 2 }}>
            {draft.sigName || settings.wardenName}
          </div>
          <div style={{ fontSize: 10 }}>{settings.designation || 'वार्डेन'}</div>
        </div>
      </div>

      <div style={{ textAlign: 'center', fontSize: 9.5, marginTop: 2, marginBottom: 0 }}>
        के.जी.बी.वि. मीरजापुर
      </div>
    </div>
  )
}
