/**
 * Génère le hash bcrypt à placer dans STAFF_PASSWORD_HASH (déploiement Vercel serverless).
 * Usage : STAFF_PASSWORD='mot-de-passe-solide' npm run auth:hash
 * Ne jamais committer le mot de passe ni le hash dans le dépôt.
 */
import bcrypt from 'bcryptjs'

const password = String(process.env.STAFF_PASSWORD || process.argv[2] || '')

if (password.length < 12) {
  console.error('Définissez STAFF_PASSWORD (12 caractères minimum) : STAFF_PASSWORD=... npm run auth:hash')
  process.exit(1)
}

const hash = await bcrypt.hash(password, 12)
console.log('STAFF_PASSWORD_HASH=' + hash)
console.log('SESSION_SECRET=' + (await import('node:crypto')).randomBytes(32).toString('base64url'))
