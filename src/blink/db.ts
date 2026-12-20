/**
 * Couche données : API REST (Serverless sur Vercel, Express + MySQL en auto-hébergement).
 * Auth personnel : cookie de session signé via `/api/auth/*` (voir StaffAuthContext).
 */
export { database, ApiError, apiUrl } from '../data/api-database'
export type { OrderInput, OrderLineInput } from '../data/api-database'
