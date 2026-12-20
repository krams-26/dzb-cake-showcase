import { withApi } from '../lib/handler.js'
import { getSession } from '../lib/auth-cookie.js'

export default withApi(
  (req, res) => {
    const user = getSession(req)
    if (!user) {
      return res.status(401).json({ error: 'Non connecté' })
    }
    return res.json({ user })
  },
  { methods: ['GET'] },
)
