<?php

declare(strict_types=1);

final class CsrfGuard
{
    public function __construct(private readonly string $secret, private readonly string $siteOrigin)
    {
    }

    public function token(string $sessionId): string
    {
        return hash_hmac('sha256', $sessionId, $this->secret);
    }

    public function allows(string $method, string $sessionId, ?string $token, ?string $origin): bool
    {
        // À compléter.
        return $method === 'GET' || $token !== null;
    }
}
