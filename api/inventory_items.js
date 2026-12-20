import { INVENTORY_ITEMS } from './lib/static-catalog.js'
import { withApi } from './lib/handler.js'
import { isStaff } from './lib/auth-cookie.js'

export default withApi(
  (req, res) => {
    if (!isStaff(req)) return res.status(401).json({ error: 'Authentification requise' })
    return res.json(INVENTORY_ITEMS)
  },
  { methods: ['GET'] },
)
