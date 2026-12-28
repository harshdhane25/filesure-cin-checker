export const MAX = 5000

const STATES = {
  AN: 'Andaman and Nicobar Islands', AP: 'Andhra Pradesh', AR: 'Arunachal Pradesh', AS: 'Assam', BR: 'Bihar',
  CH: 'Chandigarh', CT: 'Chhattisgarh', DN: 'Dadra and Nagar Haveli', DD: 'Daman and Diu', DL: 'Delhi',
  DC: 'Delhi (ROC Delhi-II)', GA: 'Goa', GJ: 'Gujarat', HR: 'Haryana', HP: 'Himachal Pradesh',
  JK: 'Jammu and Kashmir', JH: 'Jharkhand', KA: 'Karnataka', KL: 'Kerala', LH: 'Ladakh', LD: 'Lakshadweep',
  MP: 'Madhya Pradesh', MH: 'Maharashtra', PN: 'Maharashtra (ROC Pune)', MR: 'Maharashtra (ROC Mumbai-II)',
  ME: 'Maharashtra (ROC Nagpur)', MN: 'Manipur', ML: 'Meghalaya', MZ: 'Mizoram', NL: 'Nagaland',
  OR: 'Odisha', OD: 'Odisha', PY: 'Puducherry', PB: 'Punjab', RJ: 'Rajasthan', SK: 'Sikkim',
  TN: 'Tamil Nadu', TZ: 'Tamil Nadu (ROC Coimbatore)', TG: 'Telangana', TS: 'Telangana', TR: 'Tripura',
  UP: 'Uttar Pradesh', UW: 'Uttar Pradesh (ROC UP-II)', UR: 'Uttarakhand', UT: 'Uttarakhand',
  WB: 'West Bengal', WR: 'West Bengal (ROC Kolkata-II)',
}
const TYPES = {
  PTC: 'Private limited', PLC: 'Public limited', OPC: 'One Person Company', NPL: 'Section 8 (not for profit)',
  GOI: 'Central government company', SGC: 'State government company', FTC: 'Private, foreign subsidiary',
  FLC: 'Public, foreign subsidiary', GAP: 'Public, limited by guarantee', GAT: 'Private, limited by guarantee',
  ULL: 'Public, unlimited liability', ULT: 'Private, unlimited liability',
}

export function checkOne(input) {
  const id = input.toUpperCase().replace(/[\s\u200B]/g, '').replace(/[–—]/g, '-')
  const r = { input, id, kind: 'Unknown', errors: [], warnings: [] }
  const fail = (message) => r.errors.push(message)

  if (/^[A-Z]{3}-?\d{4}$/.test(id)) {
    r.kind = 'LLP'
    r.listing = 'Not applicable'
    if (!id.includes('-')) fail(`Add a hyphen: ${id.slice(0, 3)}-${id.slice(3)}`)
  } else if (/^F\d{5}$/.test(id)) {
    fail('This is a foreign company number (FCRN), not a CIN or LLPIN.')
  } else if (/[^A-Z0-9]/.test(id) && id.length > 10) {
    fail('A CIN can only contain letters and digits.')
  } else if (id.length <= 10) {
    fail('Not an LLPIN (3 letters, hyphen, 4 digits, like AAA-1234) and too short for a CIN.')
  } else if (id.length !== 21) {
    fail(`A CIN has 21 characters. This has ${id.length}.`)
  } else {
    r.kind = 'Company'
    const digits = (from, to, name) => {
      for (let i = from; i < to; i++) {
        if (id[i] >= '0' && id[i] <= '9') continue
        fail(`Character ${i + 1} (${name}) must be a digit, not "${id[i]}".${id[i] === 'O' ? ' Did you type the letter O for zero?' : ''}`)
        return false
      }
      return true
    }
    const state = id.slice(6, 8), type = id.slice(12, 15)
    if (id[0] === 'L') r.listing = 'Listed'
    else if (id[0] === 'U') r.listing = 'Unlisted'
    else fail(`Character 1 must be L (listed) or U (unlisted), not "${id[0]}".`)
    if (digits(1, 6, 'industry code')) r.industry = id.slice(1, 6)
    r.state = STATES[state]
    if (!r.state) fail(`Characters 7–8: "${state}" is not a known state or ROC code.`)
    if (digits(8, 12, 'year')) {
      const year = Number(id.slice(8, 12))
      if (year < 1850 || year > new Date().getFullYear()) fail(`Characters 9–12: ${year} is not a possible incorporation year.`)
      else r.year = year
    }
    r.type = TYPES[type]
    if (!r.type) fail(`Characters 13–15: "${type}" is not a known company type.`)
    if (digits(15, 21, 'registration number') && id.slice(15) === '000000') fail('The registration number cannot be 000000.')
    if (id[0] === 'L' && ['PTC', 'OPC'].includes(type)) r.warnings.push('A listed private company is unusual. Verify on MCA.')
  }
  return r
}

export function checkList(text) {
  const items = text.split(/[\n,;\t]+/).map((s) => s.trim()).filter(Boolean)
  const seen = new Map()
  const results = items.slice(0, MAX).map((item, i) => {
    const r = checkOne(item)
    if (seen.has(r.id)) r.warnings.push(`Duplicate of entry ${seen.get(r.id)}.`)
    else seen.set(r.id, i + 1)
    return r
  })
  return { results, skipped: Math.max(0, items.length - MAX) }
}
