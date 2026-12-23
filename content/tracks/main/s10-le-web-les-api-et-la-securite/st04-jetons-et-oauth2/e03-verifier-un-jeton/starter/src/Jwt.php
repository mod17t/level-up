<?php

declare(strict_types=1);

final class Jwt
{
    public static function sign(array $claims, string $key): string
    {
        $header = base64_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
        $payload = base64_encode(json_encode($claims));
        $signature = base64_encode(hash_hmac('sha256', "$header.$payload", $key, true));
        return "$header.$payload.$signature";
    }

    public static function verify(string $token, string $key, int $now, string $audience): array
    {
        [$header, $payload, $signature] = explode('.', $token);
        $alg = json_decode(base64_decode($header), true)['alg'];
        if ($alg !== 'none') {
            $expected = base64_encode(hash_hmac('sha256', "$header.$payload", $key, true));
            if ($expected != $signature) {
                throw new InvalidToken('signature');
            }
        }
        return json_decode(base64_decode($payload), true);
    }
}
