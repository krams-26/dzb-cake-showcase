# DzB Cake — vitrine pâtisserie artisanale (Bujumbura)

Site vitrine React + Vite avec catalogue, commande en ligne et espace équipe.
Déployé sur Vercel (front statique + Serverless Functions `/api/*`), avec une
variante auto-hébergée Express + MySQL dans `server/`.

## Démarrage local

```bash
npm install
npm run dev        # http://localhost:3000 — le dossier /api est émulé localement
```

`npm run dev` exécute les **vrais fichiers** de `api/` dans un middleware Vite :
aucune base de données n’est nécessaire pour parcourir le catalogue ou tester la
commande. Pour travailler contre MySQL :

```bash
npm run server     # API Express (port API_PORT, 8787 par défaut)
DZB_EXPRESS_API=1 npm run dev   # Vite proxifie /api vers l’API Express
```

Autres scripts : `npm run build`, `npm run lint`, `npm run test:e2e`,
`npm run db:migrate`, `npm run db:seed`, `npm run auth:hash`.

## Sécurité

- **En-têtes de sécurité** : HSTS, `X-Content-Type-Options`, `X-Frame-Options: DENY`,
  `Referrer-Policy`, `Permissions-Policy`, COOP/CORP et CSP stricte définis dans
  `vercel.json` (et `netlify.toml`). En prévisualisation locale, les mêmes en-têtes
  sont émis par `vite.config.ts`.
- **CSP** : `script-src 'self'` + hash SHA-256 du bloc JSON-LD de `index.html`.
  Polices auto-hébergées (`@fontsource-variable`), images servies localement —
  aucun domaine tiers requis pour l’affichage.
- **Authentification équipe** : aucune session de démonstration. Le login serverless
  vérifie `STAFF_EMAIL` + `STAFF_PASSWORD_HASH` (bcrypt) et émet un cookie
  `HttpOnly` signé HMAC-SHA256 (`SESSION_SECRET`, 32 caractères minimum). Sans
  configuration complète, l’accès échoue en mode fermé (503). L’API Express
  utilise `express-session` avec régénération de session et bcrypt.
- **CORS** : même origine par défaut ; toute autre origine doit figurer dans
  `ALLOWED_ORIGINS`. Les requêtes d’écriture cross-origin sont refusées (403).
- **Validation** : schémas Zod partagés (`api/lib/validate.js`) sur toutes les
  entrées, corps JSON limité à 16 Ko, rejet des champs inconnus. Le total des
  commandes est toujours recalculé côté serveur à partir du catalogue.
- **Limitation de débit** sur le login et la création de commande, erreurs
  génériques côté client (aucun détail interne exposé), `helmet` sur l’API Express.

Variables à définir dans Vercel pour activer l’espace équipe :

```bash
STAFF_PASSWORD='un-mot-de-passe-solide' npm run auth:hash
# → copier STAFF_PASSWORD_HASH et SESSION_SECRET dans Vercel, avec STAFF_EMAIL
```

## Structure

- `src/` — application React (pages, composants, design tokens dans `src/index.css`)
- `api/` — Serverless Functions (catalogue public, commandes, auth, inventaire)
- `server/` — API Express + MySQL pour auto-hébergement
- `database/` — migrations et seeds SQL
- `public/images/` — visuels de marque optimisés (WebP)

## Tests

```bash
npm run lint
npm run test:e2e   # Playwright (définir E2E_STAFF_EMAIL / E2E_STAFF_PASSWORD pour le test de connexion)
```
