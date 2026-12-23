<?php

declare(strict_types=1);

final class CsrfGuard
{
    private const SAFE = ['GET', 'HEAD', 'OPTIONS'];

    public function __construct(private readonly string $secret, private readonly string $siteOrigin)
    {
    }

    public function token(string $sessionId): string
    {
        return hash_hmac('sha256', $sessionId, $this->secret);
    }

    public function allows(string $method, string $sessionId, ?string $token, ?string $origin): bool
    {
        if (in_array(strtoupper($method), self::SAFE, true)) {
            return true;
        }
        if ($origin !== null && $origin !== $this->siteOrigin) {
            return false;   // « null » compris
        }
        return $token !== null && hash_equals($this->token($sessionId), $token);
    }
}
