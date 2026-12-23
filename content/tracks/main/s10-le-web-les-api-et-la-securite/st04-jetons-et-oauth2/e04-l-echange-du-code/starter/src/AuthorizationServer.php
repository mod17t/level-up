<?php

declare(strict_types=1);

final class AuthorizationServer
{
    /** @param array<string, string> $clients client_id ⇒ redirect_uri enregistrée */
    public function __construct(private readonly Clock $clock, private readonly array $clients)
    {
    }

    public static function challenge(string $verifier): string
    {
        return '';
    }

    public function authorize(string $clientId, string $redirectUri, string $challenge, string $method, int $userId): string
    {
        return '';
    }

    /** @return array{user: int, access_token: string} */
    public function exchange(string $clientId, string $code, string $redirectUri, string $verifier): array
    {
        throw new OAuthError('invalid_grant');
    }

    public function tokenValid(string $token): bool
    {
        return false;
    }
}
