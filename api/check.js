import { checkList } from '../src/checker.js'

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Send a POST request.' })
  const text = req.body?.text
  if (typeof text !== 'string') return res.status(400).json({ error: 'Send JSON like {"text": "AAA-1234"}.' })
  res.status(200).json(checkList(text))
}
