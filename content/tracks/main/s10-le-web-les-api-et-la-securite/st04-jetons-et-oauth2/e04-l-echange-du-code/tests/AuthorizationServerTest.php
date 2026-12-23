<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class AuthorizationServerTest extends TestCase
{
    public const VERIFIER = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk';
    public const CHALLENGE = 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM';

    public static function server(): AuthorizationServer
    {
        $clock = new class implements Clock { public function now(): int { return 1000; } };
        return new AuthorizationServer($clock, ['scene-mobile' => 'scene://callback']);
    }

    #[TestDox('Le challenge PKCE du vecteur de la RFC 7636')]
    public function test_challenge(): void
    {
        $this->assertSame(self::CHALLENGE, AuthorizationServer::challenge(self::VERIFIER));
    }

    #[TestDox('Le flux complet donne un jeton valide')]
    public function test_flux(): void
    {
        $server = self::server();
        $code = $server->authorize('scene-mobile', 'scene://callback', self::CHALLENGE, 'S256', 42);
        $result = $server->exchange('scene-mobile', $code, 'scene://callback', self::VERIFIER);
        $this->assertSame(42, $result['user']);
        $this->assertTrue($server->tokenValid($result['access_token']));
    }

    #[TestDox('Sans le bon verifier, l\'échange est refusé')]
    public function test_mauvais_verifier(): void
    {
        $server = self::server();
        $code = $server->authorize('scene-mobile', 'scene://callback', self::CHALLENGE, 'S256', 42);
        $this->expectException(OAuthError::class);
        $server->exchange('scene-mobile', $code, 'scene://callback', str_repeat('a', 43));
    }
}
