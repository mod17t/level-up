<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class JwtAttackTest extends TestCase
{
    private const KEY = 'cle-de-test-scene';
    private const NOW = 1_900_000_000;

    private static function b64(string $s): string
    {
        return rtrim(strtr(base64_encode($s), '+/', '-_'), '=');
    }

    /** Un jeton fabriqué à la main : en-tête et déclarations bruts, signé avec la clé donnée. */
    private static function forge(string $header, string $payload, ?string $key = self::KEY): string
    {
        $h = self::b64($header);
        $p = self::b64($payload);
        $s = $key === null ? '' : self::b64(hash_hmac('sha256', "$h.$p", $key, true));
        return "$h.$p.$s";
    }

    private static function reason(string $token, string $audience = 'scene-api', int $now = self::NOW): string
    {
        try {
            Jwt::verify($token, self::KEY, $now, $audience);
            return 'accepté';
        } catch (InvalidToken $e) {
            return $e->reason();
        }
    }

    private const H = '{"alg":"HS256","typ":"JWT"}';
    private const P = '{"sub":"client-42","aud":"scene-api","exp":1900000100}';

    #[TestDox('Aller-retour : sign puis verify')]
    public function test_aller_retour(): void
    {
        $claims = ['sub' => 'revendeur/7', 'name' => 'Théâtre du Rond', 'aud' => ['scene-api', 'scene-admin'], 'exp' => self::NOW + 300, 'nbf' => self::NOW - 10];
        $token = Jwt::sign($claims, self::KEY);
        $this->assertStringNotContainsString('=', $token);
        $this->assertSame($claims, Jwt::verify($token, self::KEY, self::NOW, 'scene-admin'));
        [, $payload] = explode('.', $token);
        $this->assertSame(json_encode($claims, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), base64_decode(strtr($payload, '-_', '+/')));
    }

    #[TestDox('Les jetons mal formés : format')]
    public function test_format(): void
    {
        $good = self::forge(self::H, self::P);
        [$h, $p, $s] = explode('.', $good);
        $cases = [
            '', 'abc', "$h.$p", "$h.$p.$s.x", "$h..$s", ".$p.$s",
            "$h.$p.$s=",                                       // remplissage
            str_replace('-', '+', $good) === $good ? "$h.$p+.$s" : str_replace('-', '+', $good),
            "$h.$p/.$s",
            "$h.$p.$s ",
            self::forge('[1,2]', self::P),                     // en-tête qui n'est pas un objet
            self::forge(self::H, '"client-42"'),               // déclarations qui ne sont pas un objet
            self::forge(self::H, '[]'),
            self::forge(self::H, '{"sub":'),                   // JSON invalide
            self::forge('alg=HS256', self::P),
        ];
        $wrong = [];
        foreach ($cases as $i => $token) {
            if (self::reason($token) !== 'format') {
                $wrong[] = "$i : " . self::reason($token);
            }
        }
        $this->assertSame([], $wrong);
    }

    #[TestDox('L\'algorithme est imposé : none (signature vide ou non), HS512, hs256, typ étrange ou absent sont refusés')]
    public function test_algorithme(): void
    {
        $this->assertSame('format', self::reason(self::forge('{"alg":"none"}', self::P, null)));
        $this->assertSame('algorithme', self::reason(self::forge('{"alg":"none","typ":"JWT"}', self::P)));
        $this->assertSame('algorithme', self::reason(self::forge('{"alg":"HS512","typ":"JWT"}', self::P)));
        $this->assertSame('algorithme', self::reason(self::forge('{"alg":"hs256","typ":"JWT"}', self::P)));
        $this->assertSame('algorithme', self::reason(self::forge('{"typ":"JWT"}', self::P)));
        $this->assertSame('algorithme', self::reason(self::forge('{"alg":"HS256","typ":"JWS+X"}', self::P)));
        $this->assertSame('accepté', self::reason(self::forge('{"alg":"HS256"}', self::P)));
    }

    #[TestDox('La signature : mauvaise clé, déclarations modifiées, signature tronquée')]
    public function test_signature(): void
    {
        $this->assertSame('signature', self::reason(self::forge(self::H, self::P, 'une-autre-cle')));
        $good = self::forge(self::H, self::P);
        [$h, , $s] = explode('.', $good);
        $tampered = $h . '.' . self::b64('{"sub":"admin","aud":"scene-api","exp":1900000100}') . '.' . $s;
        $this->assertSame('signature', self::reason($tampered));
        $this->assertSame('signature', self::reason(substr($good, 0, -4)));
    }

    #[TestDox('La signature est vérifiée avant les dates : un jeton forgé et expiré dit « signature »')]
    public function test_ordre(): void
    {
        $this->assertSame('signature', self::reason(self::forge(self::H, '{"aud":"scene-api","exp":1}', 'autre')));
        $this->assertSame('algorithme', self::reason(self::forge('{"alg":"none"}', '{"exp":1}', 'autre')));
    }

    #[TestDox('L\'expiration, avec 30 secondes de tolérance')]
    public function test_expiration(): void
    {
        $token = self::forge(self::H, '{"aud":"scene-api","exp":1900000100}');
        $this->assertSame('accepté', self::reason($token, now: 1_900_000_129));
        $this->assertSame('expire', self::reason($token, now: 1_900_000_130));
        $this->assertSame('expire', self::reason(self::forge(self::H, '{"aud":"scene-api"}')));
        $this->assertSame('expire', self::reason(self::forge(self::H, '{"aud":"scene-api","exp":"1900000100"}')));
        $this->assertSame('expire', self::reason(self::forge(self::H, '{"aud":"scene-api","exp":1900000100.5}')));
    }

    #[TestDox('nbf, avec 30 secondes de tolérance')]
    public function test_nbf(): void
    {
        $token = self::forge(self::H, '{"aud":"scene-api","exp":1900009999,"nbf":1900000030}');
        $this->assertSame('accepté', self::reason($token, now: 1_900_000_000));
        $this->assertSame('pas-encore-valide', self::reason($token, now: 1_899_999_999));
        $this->assertSame('pas-encore-valide', self::reason(self::forge(self::H, '{"aud":"scene-api","exp":1900009999,"nbf":"0"}')));
    }

    #[TestDox('L\'audience : une valeur, une liste, ou rien')]
    public function test_audience(): void
    {
        $this->assertSame('audience', self::reason(self::forge(self::H, '{"aud":"scene-admin","exp":1900000100}')));
        $this->assertSame('audience', self::reason(self::forge(self::H, '{"exp":1900000100}')));
        $this->assertSame('accepté', self::reason(self::forge(self::H, '{"aud":["scene-admin","scene-api"],"exp":1900000100}')));
        $this->assertSame('audience', self::reason(self::forge(self::H, '{"aud":["scene-admin"],"exp":1900000100}')));
        $this->assertSame('audience', self::reason(self::forge(self::H, '{"aud":{"x":"scene-api"},"exp":1900000100}')));
    }

    #[TestDox('Des déclarations vides restent un objet')]
    public function test_objet_vide(): void
    {
        $this->assertSame('expire', self::reason(self::forge(self::H, '{}')));
    }
}
