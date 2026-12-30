const $ = (id) => document.getElementById(id)
const EXAMPLE = 'L17110MH1973PLC019786'
const SAMPLES = [EXAMPLE, 'U72900MH2016PTC281055', 'AAA-1234', 'U72900MH2O16PTC281055', 'U12345XX2020ABC000001'].join('\n')
const PARTS = [['Listing', 0, 1], ['Industry', 1, 6], ['State', 6, 8], ['Year', 8, 12], ['Type', 12, 15], ['Number', 15, 21]]
let results = []
let filter = 'All'
let limit = 50
let timer
let latest = 0

// textContent means pasted text is never run as HTML
function el(tag, className = '', text = '') {
  const node = document.createElement(tag)
  node.className = className
  node.textContent = text
  return node
}

// A CIN pulled apart into its six labelled pieces
function strip(code, bad = []) {
  const box = el('div', 'strip')
  PARTS.forEach(([name, from, to], i) => {
    const part = el('span')
    part.append(el('b', 'c' + i + (bad.includes(i) ? ' wrong' : ''), code.slice(from, to)), el('small', '', name))
    box.append(part)
  })
  return box
}

function card(r) {
  const item = el('li', 'card ' + (r.valid ? 'good' : 'bad'))
  const head = el('div', 'head')
  const shortId = r.id.length > 60 ? r.id.slice(0, 60) + '…' : r.id
  head.append(el('code', '', shortId), el('strong', '', r.valid ? '✓ Valid format' : '✕ Not valid'))
  item.append(head)
  addExtras(item, r)
  if (r.kind === 'Company') item.append(strip(r.id, r.bad))
  r.errors.forEach((message) => item.append(el('p', 'error', message)))
  r.warnings.forEach((message) => item.append(el('p', 'warning', message)))
  if (r.kind === 'Unknown') return item

  const facts = el('dl')
  const rows = [['Entity', r.kind], ['Listing', r.listing], ['State', r.state], ['Incorporated', r.year], ['Company type', r.type], ['Industry code', r.industry]]
  const missing = r.kind === 'LLP' ? 'Not in an LLPIN' : 'Could not read'
  for (const [label, value] of rows) {
    const box = el('div')
    box.append(el('dt', '', label), el('dd', value ? '' : 'muted', value || missing))
    facts.append(box)
  }
  item.append(facts)
  return item
}

const inGroup = (name) => results.filter((r) => name === 'All' || r.valid === (name === 'Valid'))

function render() {
  $('empty').hidden = results.length > 0
  $('output').hidden = results.length === 0
  drawStats()
  $('filters').replaceChildren(...['All', 'Valid', 'Not valid'].map((name) => {
    const button = el('button', '', `${name} ${inGroup(name).length}`)
    button.setAttribute('aria-pressed', name === filter)
    button.onclick = () => { filter = name; limit = 50; render() }
    return button
  }))
  const shown = visible()
  $('list').replaceChildren(...shown.slice(0, limit).map(card))
  if (!shown.length) $('list').append(el('li', '', 'No entries in this group.'))
  $('more').hidden = shown.length <= limit
}

async function check() {
  const text = $('input').value
  const request = ++latest
  let data = { results: [] }
  let message = ''
  if (text.trim()) {
    $('status').textContent = 'Checking…'
    try {
      const response = await fetch('/api/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })
      const body = await response.json()
      if (response.ok) data = body
      else message = body.error
    } catch {
      message = 'Could not reach the server. Try again.'
    }
  }
  if (request !== latest) return // the user typed more, so ignore this old answer
  results = data.results
  if (data.skipped) message = `Only the first 5000 entries were checked. ${data.skipped} were skipped.`
  $('status').textContent = message
  render()
}

function change() {
  filter = 'All'
  limit = 50
  query = $('search').value = ''
  latest++
  $('clear').hidden = !$('input').value
  clearTimeout(timer)
  timer = setTimeout(check, 300) // wait for a pause in typing
}

$('input').oninput = change
$('examples').onclick = () => { $('input').value = SAMPLES; change() }
$('clear').onclick = () => { $('input').value = ''; change() }
$('more').onclick = () => { limit += 50; render() }
$('csv').onclick = () => {
  // A leading = + - @ could run as a formula in Excel, so prefix it
  const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`
  const rows = [['Input', 'Valid format', 'Entity', 'Listing', 'State', 'Year', 'Type', 'Problems'],
    ...visible().map((r) => [r.input, r.valid ? 'Yes' : 'No', r.kind, r.listing, r.state, r.year, r.type, r.errors.join(' ')])]
  const link = el('a')
  link.href = URL.createObjectURL(new Blob([rows.map((row) => row.map(cell).join(',')).join('\n')], { type: 'text/csv' }))
  link.download = 'cin-results.csv'
  link.click()
}
$('anatomy').append(strip(EXAMPLE))

// ----- Extra features -----
let query = ''

function visible() {
  return inGroup(filter).filter((r) => [r.id, r.state, r.type, r.year].join(' ').toLowerCase().includes(query))
}

function addExtras(item, r) {
  if (r.summary) {
    const row = el('div', 'summary')
    const copy = el('button', '', 'Copy')
    copy.onclick = () => navigator.clipboard.writeText(`${r.id}: ${r.summary}`).then(() => { copy.textContent = 'Copied' })
    row.append(el('p', '', r.summary), copy)
    item.append(row)
  }
  if (r.fix) {
    const use = el('button', 'fix', `Did you mean ${r.fix}? Use it`)
    use.onclick = () => { $('input').value = $('input').value.replace(r.input, r.fix); change() }
    item.append(use)
  }
}

function drawStats() {
  const count = (test) => results.filter(test).length
  const tiles = [['Valid companies', count((r) => r.valid && r.kind === 'Company')], ['Valid LLPs', count((r) => r.valid && r.kind === 'LLP')],
    ['Listed', count((r) => r.valid && r.listing === 'Listed')], ['Need fixing', count((r) => !r.valid)]]
  $('stats').replaceChildren(...tiles.map(([label, number]) => {
    const tile = el('div', 'card')
    tile.append(el('b', '', number), el('small', '', label))
    return tile
  }))
  const states = {}
  results.forEach((r) => { if (r.valid && r.state) states[r.state] = (states[r.state] || 0) + 1 })
  const top = Object.entries(states).sort((a, b) => b[1] - a[1]).slice(0, 5)
  $('chart').hidden = !top.length
  $('chart').replaceChildren(el('strong', '', 'Top states'), ...top.map(([name, number]) => {
    const row = el('div', 'bar'), fill = el('i')
    fill.style.width = `${(number / top[0][1]) * 100}%`
    row.append(el('span', '', name), fill, el('b', '', number))
    return row
  }))
}

async function loadFile(file) {
  if (!file) return
  if (file.size > 400000) return ($('status').textContent = 'That file is too large. Use one under 400 KB.')
  $('input').value = await file.text()
  change()
}

$('pick').onclick = () => $('upload').click()
$('upload').onchange = (e) => { loadFile(e.target.files[0]); e.target.value = '' }
$('input').ondragover = (e) => e.preventDefault()
$('input').ondrop = (e) => { if (e.dataTransfer.files[0]) { e.preventDefault(); loadFile(e.dataTransfer.files[0]) } }
$('search').oninput = (e) => { query = e.target.value.toLowerCase(); limit = 50; render() }
$('print').onclick = () => { limit = Infinity; render(); window.print() }

try { document.documentElement.classList.toggle('dark', localStorage.dark === '1') } catch {}
$('theme').onclick = () => {
  const dark = document.documentElement.classList.toggle('dark')
  try { localStorage.dark = dark ? '1' : '' } catch {}
}
