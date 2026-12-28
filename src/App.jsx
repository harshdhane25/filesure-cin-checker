import { useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { CheckCircle2, XCircle, Download } from 'lucide-react'
import { checkList, MAX } from './checker.js'
import './index.css'

const EXAMPLE = 'L17110MH1973PLC019786'
const SAMPLES = [EXAMPLE, 'U72900MH2016PTC281055', 'AAA-1234', 'U72900MH2O16PTC281055', 'U12345XX2020ABC000001'].join('\n')
const PARTS = [
  ['Listing', 0, 1, 'bg-violet-200'], ['Industry', 1, 6, 'bg-sky-200'], ['State', 6, 8, 'bg-emerald-200'],
  ['Year', 8, 12, 'bg-amber-200'], ['Type', 12, 15, 'bg-rose-200'], ['Number', 15, 21, 'bg-slate-200'],
]

// The signature element: a CIN pulled apart into its six labelled pieces
function Strip({ id }) {
  return (
    <div className="flex flex-wrap gap-x-1 gap-y-2">
      {PARTS.map(([name, from, to, color]) => (
        <span key={name} className="flex flex-col items-center">
          <b className={`font-code rounded px-1.5 py-1 text-base sm:text-2xl ${color}`}>{id.slice(from, to)}</b>
          <small className="mt-1 text-xs text-slate-600">{name}</small>
        </span>
      ))}
    </div>
  )
}

function Result({ r }) {
  const ok = r.errors.length === 0
  const Icon = ok ? CheckCircle2 : XCircle
  const missing = r.kind === 'LLP' ? 'Not in an LLPIN' : 'Could not read'
  return (
    <li className={`space-y-3 rounded-lg border-l-4 bg-white p-4 ${ok ? 'border-emerald-600' : 'border-red-600'}`}>
      <div className="flex items-start gap-2">
        <Icon className={`mt-0.5 size-5 shrink-0 ${ok ? 'text-emerald-700' : 'text-red-700'}`} />
        <p className="font-code min-w-0 break-all">{r.id.length > 60 ? r.id.slice(0, 60) + '…' : r.id}</p>
        <b className="ml-auto shrink-0 text-sm">{ok ? 'Valid format' : 'Not valid'}</b>
      </div>
      {r.kind === 'Company' && <Strip id={r.id} />}
      {r.errors.map((e) => <p key={e} className="text-red-800">{e}</p>)}
      {r.warnings.map((w) => <p key={w} className="text-amber-800">{w}</p>)}
      {r.kind !== 'Unknown' && (
        <dl className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-5">
          {[['Entity', r.kind], ['Listing', r.listing], ['State', r.state], ['Incorporated', r.year], ['Company type', r.type]].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-slate-500">{label}</dt>
              <dd className={value ? 'font-semibold' : 'text-slate-400'}>{value || missing}</dd>
            </div>
          ))}
        </dl>
      )}
    </li>
  )
}

function downloadCsv(rows) {
  // Prefix formula characters so a pasted value cannot run inside Excel
  const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`
  const table = [['Input', 'Valid format', 'Entity', 'Listing', 'State', 'Year', 'Type', 'Problems'],
    ...rows.map((r) => [r.input, r.errors.length ? 'No' : 'Yes', r.kind, r.listing, r.state, r.year, r.type, r.errors.join(' ')])]
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([table.map((row) => row.map(cell).join(',')).join('\n')], { type: 'text/csv' }))
  link.download = 'cin-results.csv'
  link.click()
}

function App() {
  const [text, setText] = useState('')
  const [filter, setFilter] = useState('All')
  const [limit, setLimit] = useState(50)
  const { results, skipped } = useMemo(() => checkList(text), [text])
  const groups = {
    All: results,
    Valid: results.filter((r) => !r.errors.length),
    'Not valid': results.filter((r) => r.errors.length),
  }
  const shown = groups[filter]
  const change = (value) => { setText(value); setFilter('All'); setLimit(50) }
  const button = 'rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-semibold hover:border-indigo-700'

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:py-14">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">What does this CIN say?</h1>
        <p className="text-slate-600">Paste CINs or LLPINs, one per line. Results appear as you type.</p>
      </header>

      <section className="space-y-3">
        <textarea
          aria-label="CINs and LLPINs, one per line" rows={6} value={text} spellCheck="false"
          onChange={(e) => change(e.target.value)} placeholder={`${EXAMPLE}\nAAA-1234`}
          className="font-code w-full rounded-lg border-2 border-slate-300 bg-white p-3 focus:border-indigo-700 focus:outline-none"
        />
        <div className="flex flex-wrap gap-2">
          <button className={button} onClick={() => change(SAMPLES)}>Try examples</button>
          {text && <button className={button} onClick={() => change('')}>Clear</button>}
        </div>
      </section>

      {results.length === 0 ? (
        <section className="space-y-3 rounded-lg bg-white p-4">
          <h2 className="font-bold">How a 21-character CIN is built</h2>
          <Strip id={EXAMPLE} />
          <p className="text-sm text-slate-600">An LLPIN is shorter: three letters, a hyphen and four digits, like AAA-1234.</p>
        </section>
      ) : (
        <section className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {Object.entries(groups).map(([name, list]) => (
              <button key={name} aria-pressed={filter === name} onClick={() => { setFilter(name); setLimit(50) }}
                className={`${button} ${filter === name ? '!border-indigo-800 !bg-indigo-800 text-white' : ''}`}>
                {name} {list.length}
              </button>
            ))}
            <button className={`${button} ml-auto flex items-center gap-1`} onClick={() => downloadCsv(shown)}>
              <Download className="size-4" /> Download CSV
            </button>
          </div>
          {skipped > 0 && <p role="alert" className="text-amber-800">Only the first {MAX} entries were checked. {skipped} were skipped.</p>}
          {shown.length === 0 && <p>No entries in this group.</p>}
          <ul className="space-y-3">{shown.slice(0, limit).map((r, i) => <Result key={i} r={r} />)}</ul>
          {shown.length > limit && <button className={button} onClick={() => setLimit(limit + 50)}>Show 50 more</button>}
        </section>
      )}

      <footer className="text-sm text-slate-500">
        This checks the format only. It does not confirm that a company or LLP exists. Verify on the MCA portal.
      </footer>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)
