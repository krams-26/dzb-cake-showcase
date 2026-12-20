/**
 * Notes sécurité (documentation interne, aucune donnée sensible).
 *
 * - API Serverless (Vercel) : `api/lib/handler.js` applique en-têtes de sécurité,
 *   CORS allowlist et contrôle d’origine ; `api/lib/validate.js` valide les entrées.
 * - Session équipe : cookie HttpOnly signé HMAC (`SESSION_SECRET` ≥ 32 caractères),
 *   vérifié à chaque requête (`api/lib/auth-cookie.js`). Sans `STAFF_EMAIL` +
 *   `STAFF_PASSWORD_HASH`, le login échoue en mode fermé (503).
 * - API Express : `helmet`, sessions `express-session` régénérées à la connexion,
 *   bcrypt, rate limiting, prix recalculés côté serveur (`server/`).
 * - Front : CSP stricte (`vercel.json`, `vite.config.ts`), images same-origin,
 *   aucune donnée sensible dans le bundle ; `import.meta.env` n’expose que `VITE_*`.
 */
export {}
