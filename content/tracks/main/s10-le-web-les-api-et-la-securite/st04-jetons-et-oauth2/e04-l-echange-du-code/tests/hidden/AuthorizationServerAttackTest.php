<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class AuthorizationServerAttackTest extends TestCase
{
    private const VERIFIER = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk';
    private const CHALLENGE = 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM';

    private static function clock(int $t): object
    {
        return new class ($t) implements Clock {
            public function __construct(public int $t) {}
            public function now(): int { return $this->t; }
        };
    }

    private static function server(?object $clock = null): AuthorizationServer
    {
        return new AuthorizationServer($clock ?? self::clock(1000), [
            'scene-mobile' => 'scene://callback',
            'scene-web' => 'https://scene.example/callback',
        ]);
    }

    private static function error(callable $call): string
    {
        try {
            $call();
            return 'accepté';
        } catch (OAuthError $e) {
            return $e->error();
        }
    }

    #[TestDox('Le challenge : base64url sans remplissage, sur les octets bruts')]
    public function test_challenge(): void
    {
        $c = AuthorizationServer::challenge('a');
        $this->assertSame(43, strlen($c));
        $this->assertSame(rtrim(strtr(base64_encode(hash('sha256', 'a', true)), '+/', '-_'), '='), $c);
    }

    #[TestDox('L\'autorisation refuse client, redirect_uri, méthode et challenge invalides')]
    public function test_autorisation(): void
    {
        $s = self::server();
        $this->assertSame('invalid_client', self::error(fn () => $s->authorize('inconnu', 'scene://callback', self::CHALLENGE, 'S256', 1)));
        foreach (['scene://callback/', 'scene://callback?x=1', 'SCENE://callback', 'scene://callbackx', 'https://scene.example/callback'] as $uri) {
            $this->assertSame('invalid_request', self::error(fn () => $s->authorize('scene-mobile', $uri, self::CHALLENGE, 'S256', 1)), $uri);
        }
        $this->assertSame('invalid_request', self::error(fn () => $s->authorize('scene-mobile', 'scene://callback', self::CHALLENGE, 'plain', 1)));
        $this->assertSame('invalid_request', self::error(fn () => $s->authorize('scene-mobile', 'scene://callback', self::CHALLENGE, 's256', 1)));
        foreach ([substr(self::CHALLENGE, 1), self::CHALLENGE . 'A', str_replace('-', '+', self::CHALLENGE), self::CHALLENGE . '='] as $c) {
            $this->assertSame('invalid_request', self::error(fn () => $s->authorize('scene-mobile', 'scene://callback', $c, 'S256', 1)), $c);
        }
    }

    #[TestDox('Chaque code est différent')]
    public function test_codes(): void
    {
        $s = self::server();
        $codes = [];
        for ($i = 0; $i < 20; $i++) {
            $codes[] = $s->authorize('scene-mobile', 'scene://callback', self::CHALLENGE, 'S256', 1);
        }
        $this->assertCount(20, array_unique($codes));
        $this->assertGreaterThanOrEqual(16, strlen($codes[0]));
    }

    #[TestDox('Un code volé, présenté par un autre client : refusé')]
    public function test_autre_client(): void
    {
        $s = self::server();
        $code = $s->authorize('scene-mobile', 'scene://callback', self::CHALLENGE, 'S256', 42);
        $this->assertSame('invalid_grant', self::error(fn () => $s->exchange('scene-web', $code, 'scene://callback', self::VERIFIER)));
    }

    #[TestDox('Un code de 60 secondes est périmé')]
    public function test_expiration(): void
    {
        $clock = self::clock(1000);
        $s = self::server($clock);
        $code = $s->authorize('scene-mobile', 'scene://callback', self::CHALLENGE, 'S256', 42);
        $clock->t = 1059;
        $this->assertSame('accepté', self::error(fn () => $s->exchange('scene-mobile', $code, 'scene://callback', self::VERIFIER)));
        $code = $s->authorize('scene-mobile', 'scene://callback', self::CHALLENGE, 'S256', 42);
        $clock->t = 1059 + 60;
        $this->assertSame('invalid_grant', self::error(fn () => $s->exchange('scene-mobile', $code, 'scene://callback', self::VERIFIER)));
    }

    #[TestDox('La redirect_uri de l\'échange doit être celle de l\'autorisation')]
    public function test_redirect_echange(): void
    {
        $s = self::server();
        $code = $s->authorize('scene-mobile', 'scene://callback', self::CHALLENGE, 'S256', 42);
        $this->assertSame('invalid_grant', self::error(fn () => $s->exchange('scene-mobile', $code, 'scene://callback/', self::VERIFIER)));
    }

    #[TestDox('Le verifier : longueur et alphabet, puis correspondance')]
    public function test_verifier(): void
    {
        $s = self::server();
        $bad = [str_repeat('a', 42), str_repeat('a', 129), str_repeat('a', 42) . ' ', str_repeat('a', 42) . '+', str_repeat('é', 43)];
        foreach ($bad as $verifier) {
            $code = $s->authorize('scene-mobile', 'scene://callback', AuthorizationServer::challenge($verifier), 'S256', 1);
            $this->assertSame('invalid_grant', self::error(fn () => $s->exchange('scene-mobile', $code, 'scene://callback', $verifier)), $verifier);
        }
        $long = str_repeat('a.b_c~d-', 16);   // 128 caractères
        $code = $s->authorize('scene-mobile', 'scene://callback', AuthorizationServer::challenge($long), 'S256', 7);
        $this->assertSame(7, $s->exchange('scene-mobile', $code, 'scene://callback', $long)['user']);
    }

    #[TestDox('Le verifier ne peut pas être le challenge lui-même (méthode plain)')]
    public function test_pas_plain(): void
    {
        $s = self::server();
        $code = $s->authorize('scene-mobile', 'scene://callback', self::CHALLENGE, 'S256', 1);
        $this->assertSame('invalid_grant', self::error(fn () => $s->exchange('scene-mobile', $code, 'scene://callback', self::CHALLENGE)));
    }

    #[TestDox('Un code consommé par une tentative ratée ne sert plus')]
    public function test_consomme_apres_echec(): void
    {
        $s = self::server();
        $code = $s->authorize('scene-mobile', 'scene://callback', self::CHALLENGE, 'S256', 42);
        $this->assertSame('invalid_grant', self::error(fn () => $s->exchange('scene-mobile', $code, 'scene://callback', str_repeat('x', 43))));
        $this->assertSame('invalid_grant', self::error(fn () => $s->exchange('scene-mobile', $code, 'scene://callback', self::VERIFIER)));
    }

    #[TestDox('Un code réutilisé après succès : refusé, et le premier jeton est révoqué')]
    public function test_reutilisation(): void
    {
        $s = self::server();
        $code = $s->authorize('scene-mobile', 'scene://callback', self::CHALLENGE, 'S256', 42);
        $first = $s->exchange('scene-mobile', $code, 'scene://callback', self::VERIFIER);
        $other = $s->exchange('scene-mobile', $s->authorize('scene-mobile', 'scene://callback', self::CHALLENGE, 'S256', 43), 'scene://callback', self::VERIFIER);
        $this->assertTrue($s->tokenValid($first['access_token']));
        $this->assertSame('invalid_grant', self::error(fn () => $s->exchange('scene-mobile', $code, 'scene://callback', self::VERIFIER)));
        $this->assertFalse($s->tokenValid($first['access_token']));
        $this->assertTrue($s->tokenValid($other['access_token']), 'les autres jetons restent valides');
        $this->assertNotSame($first['access_token'], $other['access_token']);
    }

    #[TestDox('Un jeton inconnu n\'est pas valide')]
    public function test_jeton_inconnu(): void
    {
        $this->assertFalse(self::server()->tokenValid('n-importe-quoi'));
        $this->assertFalse(self::server()->tokenValid(''));
    }

    #[TestDox('Un code inconnu : invalid_grant')]
    public function test_code_inconnu(): void
    {
        $s = self::server();
        $this->assertSame('invalid_grant', self::error(fn () => $s->exchange('scene-mobile', 'abc', 'scene://callback', self::VERIFIER)));
    }
}
