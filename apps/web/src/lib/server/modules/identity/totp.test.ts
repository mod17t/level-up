import { describe, expect, it } from 'vitest';
import { base32Decode, base32Encode, hotp, newSecret, otpauthUri, verifyTotp, counterAt } from './totp.ts';

// Secret de test de la RFC 6238 (annexe B), en base32 : « 12345678901234567890 » en ASCII.
const RFC_SECRET = base32Encode(Buffer.from('12345678901234567890'));

describe('TOTP (RFC 6238)', () => {
  it('base32 aller-retour', () => {
    expect(RFC_SECRET).toBe('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
    expect(base32Decode(RFC_SECRET).toString()).toBe('12345678901234567890');
    expect(base32Decode('gezd gnbv-gy3t')).toEqual(Buffer.from('1234567'));
    expect(newSecret()).toMatch(/^[A-Z2-7]{32}$/);
  });

  it('vecteurs de test de la RFC (SHA-1, 6 derniers chiffres)', () => {
    // RFC 6238 annexe B : 94287082, 07081804, 14050471, 89005924, 69279037, 65353130 sur 8 chiffres.
    const cases: [number, string][] = [
      [59, '287082'],
      [1111111109, '081804'],
      [1111111111, '050471'],
      [1234567890, '005924'],
      [2000000000, '279037'],
      [20000000000, '353130'],
    ];
    for (const [t, code] of cases) expect(hotp(RFC_SECRET, Math.floor(t / 30))).toBe(code);
  });

  it('tolère un pas d’horloge, refuse au-delà et refuse de rejouer un code', () => {
    const now = new Date(1_800_000_000_000);
    const c = counterAt(now);
    expect(verifyTotp(RFC_SECRET, hotp(RFC_SECRET, c), now, 0)).toBe(c);
    expect(verifyTotp(RFC_SECRET, hotp(RFC_SECRET, c - 1), now, 0)).toBe(c - 1);
    expect(verifyTotp(RFC_SECRET, hotp(RFC_SECRET, c + 1), now, 0)).toBe(c + 1);
    expect(verifyTotp(RFC_SECRET, hotp(RFC_SECRET, c - 2), now, 0)).toBeNull();
    expect(verifyTotp(RFC_SECRET, hotp(RFC_SECRET, c), now, c)).toBeNull();
    expect(verifyTotp(RFC_SECRET, `${hotp(RFC_SECRET, c).slice(0, 3)} ${hotp(RFC_SECRET, c).slice(3)}`, now, 0)).toBe(c);
    expect(verifyTotp(RFC_SECRET, 'abcdef', now, 0)).toBeNull();
  });

  it('adresse otpauth', () => {
    expect(otpauthUri('Level Up', 'moi@example.com', 'ABC')).toBe(
      'otpauth://totp/Level%20Up%3Amoi%40example.com?secret=ABC&issuer=Level%20Up&algorithm=SHA1&digits=6&period=30',
    );
  });
});
