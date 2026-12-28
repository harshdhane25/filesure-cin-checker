import test from 'node:test'
import assert from 'node:assert/strict'
import { checkOne, checkList } from './src/checker.js'

test('valid CIN', () => {
  const r = checkOne(' l17110mh1973plc019786 ')
  assert.deepEqual([r.errors.length, r.listing, r.state, r.year], [0, 'Listed', 'Maharashtra', 1973])
})
test('letter O in year', () => assert.match(checkOne('U72900MH2O16PTC281055').errors[0], /letter O/))
test('LLPIN', () => assert.equal(checkOne('AAA-1234').errors.length, 0))
test('wrong length', () => assert.match(checkOne('U72900MH2016PTC28105').errors[0], /has 20/))
test('duplicates and empty lines', () => {
  const { results } = checkList('AAA-1234\n\nAAA-1234')
  assert.equal(results.length, 2)
  assert.match(results[1].warnings[0], /Duplicate/)
})
