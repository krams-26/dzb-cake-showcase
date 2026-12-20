import { withApi } from './lib/handler.js'

export default withApi(
  (_req, res) => {
    res.json({ ok: true })
  },
  { methods: ['GET'] },
)
