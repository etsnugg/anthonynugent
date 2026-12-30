import { randomBytes, timingSafeEqual } from 'crypto'

/** 32 octets aléatoires, soit 43 caractères : impossible à deviner. */
export const nouveauJeton = () => randomBytes(32).toString('base64url')

export function memeJeton(a?: string | null, b?: string | null) {
  if (!a || !b || a.length < 32 || b.length < 32) return false
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}
