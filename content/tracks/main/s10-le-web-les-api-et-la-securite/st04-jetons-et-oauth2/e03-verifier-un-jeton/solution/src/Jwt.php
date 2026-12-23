<?php

declare(strict_types=1);

final class Jwt
{
    private const LEEWAY = 30;

    public static function sign(array $claims, string $key): string
    {
        $header = self::encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
        $payload = self::encode(json_encode($claims, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
        return "$header.$payload." . self::signature("$header.$payload", $key);
    }

    /** @return array<string, mixed> */
    public static function verify(string $token, string $key, int $now, string $audience): array
    {
        // 1. La forme.
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            throw new InvalidToken('format');
        }
        [$header, $payload, $signature] = $parts;
        $headerData = self::object(self::decode($header));
        $claims = self::object(self::decode($payload));
        self::decode($signature);

        // 2. L'algorithme : celui du serveur, pas celui que le jeton voudrait.
        if (($headerData['alg'] ?? null) !== 'HS256'
            || (array_key_exists('typ', $headerData) && $headerData['typ'] !== 'JWT')) {
            throw new InvalidToken('algorithme');
        }

        // 3. La signature, avant de croire quoi que ce soit dans les déclarations.
        if (!hash_equals(self::signature("$header.$payload", $key), $signature)) {
            throw new InvalidToken('signature');
        }

        // 4. Les dates.
        $exp = $claims['exp'] ?? null;
        if (!is_int($exp) || $now >= $exp + self::LEEWAY) {
            throw new InvalidToken('expire');
        }
        if (array_key_exists('nbf', $claims)
            && (!is_int($claims['nbf']) || $now < $claims['nbf'] - self::LEEWAY)) {
            throw new InvalidToken('pas-encore-valide');
        }

        // 5. Le destinataire.
        $aud = $claims['aud'] ?? null;
        $forUs = $aud === $audience || (is_array($aud) && array_is_list($aud) && in_array($audience, $aud, true));
        if (!$forUs) {
            throw new InvalidToken('audience');
        }

        return $claims;
    }

    private static function signature(string $data, string $key): string
    {
        return self::encode(hash_hmac('sha256', $data, $key, true));
    }

    private static function encode(string $bytes): string
    {
        return rtrim(strtr(base64_encode($bytes), '+/', '-_'), '=');
    }

    private static function decode(string $part): string
    {
        if ($part === '' || preg_match('/^[A-Za-z0-9_-]+\z/', $part) !== 1) {
            throw new InvalidToken('format');
        }
        $bytes = base64_decode(strtr($part, '-_', '+/'), true);
        if ($bytes === false) {
            throw new InvalidToken('format');
        }
        return $bytes;
    }

    /** @return array<string, mixed> */
    private static function object(string $json): array
    {
        $value = json_decode($json);
        if (!$value instanceof stdClass) {
            throw new InvalidToken('format');
        }
        return json_decode($json, true);
    }
}
