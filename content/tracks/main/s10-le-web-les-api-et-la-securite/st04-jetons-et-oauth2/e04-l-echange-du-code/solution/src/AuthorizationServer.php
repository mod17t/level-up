<?php

declare(strict_types=1);

final class AuthorizationServer
{
    private const CODE_TTL = 60;

    /** @var array<string, array{client: string, redirect: string, challenge: string, user: int, at: int}> codes en attente */
    private array $pending = [];

    /** @var array<string, string> code déjà échangé ⇒ jeton émis */
    private array $exchanged = [];

    /** @var array<string, bool> jeton ⇒ valide */
    private array $tokens = [];

    /** @param array<string, string> $clients client_id ⇒ redirect_uri enregistrée */
    public function __construct(private readonly Clock $clock, private readonly array $clients)
    {
    }

    public static function challenge(string $verifier): string
    {
        return rtrim(strtr(base64_encode(hash('sha256', $verifier, true)), '+/', '-_'), '=');
    }

    public function authorize(string $clientId, string $redirectUri, string $challenge, string $method, int $userId): string
    {
        if (!array_key_exists($clientId, $this->clients)) {
            throw new OAuthError('invalid_client');
        }
        if ($redirectUri !== $this->clients[$clientId]
            || $method !== 'S256'
            || preg_match('/^[A-Za-z0-9_-]{43}\z/', $challenge) !== 1) {
            throw new OAuthError('invalid_request');
        }

        $code = bin2hex(random_bytes(16));
        $this->pending[$code] = [
            'client' => $clientId,
            'redirect' => $redirectUri,
            'challenge' => $challenge,
            'user' => $userId,
            'at' => $this->clock->now(),
        ];
        return $code;
    }

    /** @return array{user: int, access_token: string} */
    public function exchange(string $clientId, string $code, string $redirectUri, string $verifier): array
    {
        // Un code déjà échangé qui revient : il a été volé, ou rejoué. On coupe le jeton émis.
        if (isset($this->exchanged[$code])) {
            $this->tokens[$this->exchanged[$code]] = false;
            throw new OAuthError('invalid_grant');
        }

        $grant = $this->pending[$code] ?? null;
        unset($this->pending[$code]);   // consommé dès la première tentative
        if ($grant === null) {
            throw new OAuthError('invalid_grant');
        }

        $valid = $grant['client'] === $clientId
            && $this->clock->now() - $grant['at'] < self::CODE_TTL
            && $grant['redirect'] === $redirectUri
            && preg_match('/^[A-Za-z0-9._~-]{43,128}\z/', $verifier) === 1
            && hash_equals($grant['challenge'], self::challenge($verifier));
        if (!$valid) {
            throw new OAuthError('invalid_grant');
        }

        $token = bin2hex(random_bytes(32));
        $this->tokens[$token] = true;
        $this->exchanged[$code] = $token;
        return ['user' => $grant['user'], 'access_token' => $token];
    }

    public function tokenValid(string $token): bool
    {
        return $this->tokens[$token] ?? false;
    }
}
