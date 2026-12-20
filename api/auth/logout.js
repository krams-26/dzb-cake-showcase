import { withApi } from '../lib/handler.js'
import { clearSessionCookie } from '../lib/auth-cookie.js'

export default withApi(
  (_req, res) => {
    clearSessionCookie(res)
    res.status(204).end()
  },
  { methods: ['POST'] },
)
