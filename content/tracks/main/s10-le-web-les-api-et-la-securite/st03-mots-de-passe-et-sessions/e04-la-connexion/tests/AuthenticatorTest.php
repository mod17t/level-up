<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class AuthenticatorTest extends TestCase
{
    /** @return array{Authenticator, object} */
    public static function make(array $users): array
    {
        $repo = new class ($users) implements UserRepository {
            public array $updates = [];
            public function __construct(public array $users) {}
            public function findByEmail(string $email): ?array
            {
                foreach ($this->users as $u) {
                    if ($u['email'] === $email) {
                        return $u;
                    }
                }
                return null;
            }
            public function updateHash(int $id, string $hash): void { $this->updates[$id] = $hash; }
        };
        $clock = new class implements Clock { public function now(): int { return 1000; } };
        return [new Authenticator($repo, new BcryptHasher(4), $clock), $repo];
    }

    #[TestDox('Le bon mot de passe ouvre la session, le mauvais non')]
    public function test_connexion(): void
    {
        [$auth] = self::make([['id' => 3, 'email' => 'sam@exemple', 'hash' => password_hash('Scene-sam', PASSWORD_BCRYPT, ['cost' => 4])]]);
        $this->assertSame(3, $auth->login('sam@exemple', 'Scene-sam'));
        $this->assertNull($auth->login('sam@exemple', 'scene-sam'));
        $this->assertNull($auth->login('personne@exemple', 'Scene-sam'));
    }

    #[TestDox('Un ancien MD5 est accepté puis remplacé par bcrypt')]
    public function test_migration(): void
    {
        [$auth, $repo] = self::make([['id' => 1, 'email' => 'ada@exemple', 'hash' => md5('password')]]);
        $this->assertSame(1, $auth->login('ada@exemple', 'password'));
        $this->assertTrue(password_verify('password', $repo->updates[1]));
    }
}
