import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { existsSync, readdirSync, statSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const apiRoot = path.resolve(__dirname, 'api')

/** Même port que `npm run server` (variable API_PORT dans .env / .env.local). */
function apiProxyTarget(mode: string) {
  const env = loadEnv(mode, process.cwd(), '')
  const port = env.API_PORT || process.env.API_PORT || '8787'
  return `http://127.0.0.1:${port}`
}

const BASE_SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
}

// Hash du bloc JSON-LD inline de index.html (doit rester identique au build).
const JSON_LD_HASH = "'sha256-AwoS/I1rjLqnSOW+zc6yC6UnJqcDPP2oq/uUieCl26M='"

function contentSecurityPolicy(isDev: boolean) {
  const scriptSrc = isDev ? "'self' 'unsafe-inline'" : `'self' ${JSON_LD_HASH}`
  const connectSrc = isDev ? "'self' ws: wss:" : "'self'"
  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://images.unsplash.com https://images.pexels.com",
    "font-src 'self' data:",
    `connect-src ${connectSrc}`,
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ].join('; ')
}

/** En-têtes de sécurité appliqués au serveur Vite (dev) et au preview du build. */
function securityHeadersPlugin(): Plugin {
  const apply = (res: Parameters<Parameters<NonNullable<Plugin['configureServer']>>[0]['middlewares']['use']>[0][1], isDev: boolean) => {
    for (const [name, value] of Object.entries(BASE_SECURITY_HEADERS)) {
      res.setHeader(name, value)
    }
    res.setHeader('Content-Security-Policy', contentSecurityPolicy(isDev))
  }
  return {
    name: 'dzb-security-headers',
    configureServer(server) {
      server.middlewares.use((_req, res, next) => {
        apply(res, true)
        next()
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((_req, res, next) => {
        apply(res, false)
        next()
      })
    },
  }
}

type ApiRoute = { file: string; params: Record<string, string> }

function resolveApiRoute(pathname: string): ApiRoute | null {
  const segments = pathname
    .replace(/^\/api\/?/, '')
    .split('/')
    .filter(Boolean)
    .map((segment) => decodeURIComponent(segment))

  if (!segments.length) return null
  if (segments[0] === 'lib') return null
  if (segments.some((segment) => segment === '.' || segment === '..' || segment.includes('\\'))) {
    return null
  }

  const candidates: ApiRoute[] = [
    { file: path.join(apiRoot, ...segments) + '.js', params: {} },
    { file: path.join(apiRoot, ...segments, 'index.js'), params: {} },
  ]

  const parentDir = path.join(apiRoot, ...segments.slice(0, -1))
  if (existsSync(parentDir)) {
    for (const entry of readdirSync(parentDir)) {
      const match = /^\[(.+)\]\.js$/.exec(entry)
      if (match) {
        candidates.push({
          file: path.join(parentDir, entry),
          params: { [match[1]]: segments[segments.length - 1] },
        })
      }
    }
  }

  return candidates.find((candidate) => existsSync(candidate.file) && statSync(candidate.file).isFile()) ?? null
}

/**
 * Émule localement les Serverless Functions Vercel (`/api/*`) pendant `npm run dev`,
 * sans base MySQL. Les gestionnaires exécutés sont les vrais fichiers de `api/`.
 */
function serverlessApiDevPlugin(): Plugin {
  return {
    name: 'dzb-serverless-api-dev',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = req.url || ''
        if (rawUrl !== '/api' && !rawUrl.startsWith('/api/')) return next()

        const url = new URL(rawUrl, 'http://localhost')
        const route = resolveApiRoute(url.pathname)
        if (!route) {
          res.statusCode = 404
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify({ error: 'Route API introuvable' }))
          return
        }

        const query: Record<string, string> = {}
        url.searchParams.forEach((value, key) => {
          query[key] = value
        })
        Object.assign(query, route.params)

        const expressLike = req as typeof req & { query: Record<string, string> }
        expressLike.query = query

        const augmented = res as typeof res & {
          status: (code: number) => typeof res
          json: (payload: unknown) => typeof res
        }
        augmented.status = (code) => {
          res.statusCode = code
          return res
        }
        augmented.json = (payload) => {
          if (!res.getHeader('Content-Type')) {
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
          }
          res.end(JSON.stringify(payload))
          return res
        }

        import(`${pathToFileURL(route.file).href}?t=${Date.now()}`)
          .then((mod) => {
            const handler = mod.default
            if (typeof handler !== 'function') {
              augmented.status(404).json({ error: 'Route API introuvable' })
              return
            }
            return Promise.resolve(handler(req, res)).catch((error) => {
              console.error('[dev-api]', error)
              if (!res.writableEnded) {
                augmented.status(500).json({ error: 'Erreur serveur' })
              }
            })
          })
          .catch((error) => next(error))
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Expose les variables serveur (.env / .env.local) aux fonctions de `api/` en dev.
  for (const [key, value] of Object.entries(env)) {
    if (!key.startsWith('VITE_') && process.env[key] === undefined) process.env[key] = value
  }

  const useExpressApi = process.env.DZB_EXPRESS_API === '1'
  const proxy = {
    '/api': {
      target: apiProxyTarget(mode),
      changeOrigin: true,
    },
  }

  return {
    plugins: [
      react(),
      securityHeadersPlugin(),
      ...(useExpressApi ? [] : [serverlessApiDevPlugin()]),
    ],
    resolve: {
      dedupe: ['react-resizable-panels'],
      alias: {
        '@': path.resolve(__dirname, './src'),
        'react-resizable-panels': path.resolve(
          __dirname,
          'node_modules/react-resizable-panels',
        ),
      },
    },
    server: {
      port: 3000,
      strictPort: true,
      host: true,
      allowedHosts: true,
      ...(useExpressApi ? { proxy } : {}),
    },
    preview: {
      port: 4173,
      host: true,
      ...(useExpressApi ? { proxy } : {}),
    },
  }
})
