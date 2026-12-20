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

/** Bold SVG tick drawn in the "अनुमानित आवश्यकता" column. */
function TickMark() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 13 L9 19 L21 5" stroke="#000" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * Devanagari vowel signs / matras combine with the base consonant and take
 * (almost) no horizontal space, so the printable width of a name is better
 * estimated from the count of base characters.
 */
const COMBINING = /[\u0900-\u0903\u093A-\u094F\u0951-\u0957\u0962\u0963]/g

function nameFont(name: string): number {
  const adv = name.replace(COMBINING, '').length
  if (adv <= 28) return 9
  if (adv <= 34) return 8.3
  return 7.6
}

const COLS = [30, 44, 170, 82, 52] // = 378

function Table({ rows }: { rows: Row[] }) {
  return (
    <table
      style={{
        width: 378,
        tableLayout: 'fixed',
        fontSize: 9,
      }}
    >
      <colgroup>
        <col style={{ width: COLS[0] }} />
        <col style={{ width: COLS[1] }} />
        <col style={{ width: COLS[2] }} />
        <col style={{ width: COLS[3] }} />
        <col style={{ width: COLS[4] }} />
      </colgroup>
      <thead>
        <tr style={{ height: 24 }}>
          <th className="sh" style={{ height: 24, fontSize: 8 }}>क्र0सं0</th>
          <th className="sh" style={{ height: 24, fontSize: 7.5 }}>सामान कोड</th>
          <th className="sh" style={{ height: 24, fontSize: 8.5 }}>सामान का नाम / विवरण</th>
          <th className="sh" style={{ height: 24, fontSize: 8 }}>अनुमानित आवश्यकता</th>
          <th className="sh" style={{ height: 24, fontSize: 7.5 }}>मात्रा (इकाई)</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.serial} style={{ height: 21 }}>
            <td className="sc" style={{ height: 21, textAlign: 'center' }}>{r.serial}</td>
            <td className="sc" style={{ height: 21, textAlign: 'center' }}>{r.code ?? ''}</td>
            <td className="sc" style={{ height: 21, textAlign: 'left', fontSize: nameFont(r.name) }}>
              {r.name}
            </td>
            <td className="sc" style={{ height: 21, textAlign: 'center', fontWeight: 700 }}>
              {r.checked ? (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 3,
                    verticalAlign: 'middle',
                    lineHeight: 1,
                  }}
                >
                  <TickMark />
                  {r.qty ? <span>{r.qty}</span> : null}
                </span>
              ) : null}
            </td>
            <td className="sc" style={{ height: 21, textAlign: 'center' }}>{r.unit}</td>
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

      {/* two side-by-side tables — flex-start so the shorter right table
          is never stretched and its rows keep the fixed 21px height */}
      <div style={{ display: 'flex', gap: 6, marginTop: 6, alignItems: 'flex-start' }}>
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
