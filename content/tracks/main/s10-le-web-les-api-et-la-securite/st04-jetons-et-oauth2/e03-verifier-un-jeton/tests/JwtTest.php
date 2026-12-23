<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class JwtTest extends TestCase
{
    private const TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjbGllbnQtNDIiLCJhdWQiOiJzY2VuZS1hcGkiLCJleHAiOjIwMDAwMDAwMDB9.i4hkMuAuzAnPGsQ_S154Lp1cQbVM3IX_fos1h1HEbrQ';

    #[TestDox('La signature produit exactement le jeton attendu')]
    public function test_signer(): void
    {
        $this->assertSame(self::TOKEN, Jwt::sign(['sub' => 'client-42', 'aud' => 'scene-api', 'exp' => 2000000000], 'cle-de-test-scene'));
    }

    #[TestDox('Un jeton valide rend ses déclarations')]
    public function test_valide(): void
    {
        $this->assertSame(
            ['sub' => 'client-42', 'aud' => 'scene-api', 'exp' => 2000000000],
            Jwt::verify(self::TOKEN, 'cle-de-test-scene', 1900000000, 'scene-api'),
        );
    }

    #[TestDox('Un jeton « alg: none » sans signature est refusé')]
    public function test_none(): void
    {
        [, $payload] = explode('.', self::TOKEN);
        $forged = rtrim(strtr(base64_encode('{"alg":"none","typ":"JWT"}'), '+/', '-_'), '=') . ".$payload.";
        try {
            Jwt::verify($forged, 'cle-de-test-scene', 1900000000, 'scene-api');
            $this->fail('jeton accepté');
        } catch (InvalidToken $e) {
            $this->assertContains($e->reason(), ['format', 'algorithme']);
        }
    }
}
