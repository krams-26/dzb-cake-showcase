import { CATEGORIES } from './lib/static-catalog.js'
import { withApi } from './lib/handler.js'

export default withApi(
  (_req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
    return res.json(CATEGORIES)
  },
  { methods: ['GET'] },
)
