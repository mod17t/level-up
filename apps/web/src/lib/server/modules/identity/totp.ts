// Codes à usage unique basés sur le temps (TOTP, RFC 6238 ; HOTP, RFC 4226) : HMAC-SHA1, pas de 30 s, 6 chiffres.
// Ce sont les réglages par défaut de toutes les applications d'authentification.
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export const STEP_SECONDS = 30;
const DIGITS = 6;

export function base32Encode(bytes: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let out = '';
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31];
  return out;
}

export function base32Decode(text: string): Buffer {
  const clean = text.replace(/[\s=-]/g, '').toUpperCase();
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const c of clean) {
    const i = ALPHABET.indexOf(c);
    if (i < 0) throw new Error('caractère base32 invalide');
    value = (value << 5) | i;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

/** Secret de 160 bits (taille recommandée pour HMAC-SHA1), en base32. */
export const newSecret = () => base32Encode(randomBytes(20));

export const counterAt = (now: Date) => Math.floor(now.getTime() / 1000 / STEP_SECONDS);

/** Code HOTP pour un compteur donné (RFC 4226, section 5.3). */
export function hotp(secret: string, counter: number): string {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const mac = createHmac('sha1', base32Decode(secret)).update(msg).digest();
  const offset = mac[mac.length - 1]! & 0x0f;
  const bin = ((mac[offset]! & 0x7f) << 24) | (mac[offset + 1]! << 16) | (mac[offset + 2]! << 8) | mac[offset + 3]!;
  return String(bin % 10 ** DIGITS).padStart(DIGITS, '0');
}

/**
 * Vérifie un code, avec une tolérance d'un pas (30 s) de part et d'autre pour l'horloge du téléphone. Renvoie le
 * compteur accepté, ou null. Un compteur inférieur ou égal à `lastCounter` est refusé : un code ne sert qu'une fois.
 */
export function verifyTotp(secret: string, code: string, now: Date, lastCounter: number): number | null {
  const digits = code.replace(/\s/g, '');
  if (!/^\d{6}$/.test(digits)) return null;
  const current = counterAt(now);
  for (const counter of [current - 1, current, current + 1]) {
    if (counter <= lastCounter) continue;
    if (timingSafeEqual(Buffer.from(hotp(secret, counter)), Buffer.from(digits))) return counter;
  }
  return null;
}

/** Adresse otpauth:// lue par les applications d'authentification (à partir du QR code). */
export function otpauthUri(issuer: string, account: string, secret: string): string {
  const label = encodeURIComponent(`${issuer}:${account}`);
  return `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=${DIGITS}&period=${STEP_SECONDS}`;
}
