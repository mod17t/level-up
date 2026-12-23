<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class AuthenticatorAuditTest extends TestCase
{
    private static function repo(array $users): object
    {
        return new class ($users) implements UserRepository {
            public array $updates = [];
            public array $lookups = [];
            public function __construct(public array $users) {}
            public function findByEmail(string $email): ?array
            {
                $this->lookups[] = $email;
                foreach ($this->users as $u) {
                    if ($u['email'] === $email) {
                        return $u;
                    }
                }
                return null;
            }
            public function updateHash(int $id, string $hash): void { $this->updates[$id] = $hash; }
        };
    }

    /** Un hacheur espion : « h:<mot de passe> », et un réglage pour needsRehash. */
    private static function spy(bool $rehash = false): object
    {
        return new class ($rehash) implements Hasher {
            public int $verifies = 0;
            public int $hashes = 0;
            public function __construct(private bool $rehash) {}
            public function hash(string $password): string { $this->hashes++; return "h:$password"; }
            public function verify(string $password, string $hash): bool { $this->verifies++; return $hash === "h:$password"; }
            public function needsRehash(string $hash): bool { return $this->rehash; }
        };
    }

    private static function clock(int $t): object
    {
        return new class ($t) implements Clock {
            public function __construct(public int $t) {}
            public function now(): int { return $this->t; }
        };
    }

    #[TestDox('L\'adresse est nettoyée')]
    public function test_adresse(): void
    {
        $repo = self::repo([['id' => 3, 'email' => 'sam@exemple', 'hash' => 'h:pw']]);
        $auth = new Authenticator($repo, self::spy(), self::clock(0));
        $this->assertSame(3, $auth->login("  Sam@Exemple \t", 'pw'));
        $this->assertSame(['sam@exemple'], $repo->lookups);
    }

    #[TestDox('Un compte inconnu coûte une vérification, comme un compte existant')]
    public function test_compte_inconnu(): void
    {
        $hasher = self::spy();
        $auth = new Authenticator(self::repo([]), $hasher, self::clock(0));
        $this->assertNull($auth->login('inconnu@exemple', 'pw'));
        $this->assertSame(1, $hasher->verifies);
    }

    #[TestDox('MD5 : comparaison stricte, sans conversion en nombre')]
    public function test_md5_strict(): void
    {
        // md5('240610708') et md5('QNKCDZO') sont égaux pour ==, pas pour hash_equals.
        $repo = self::repo([['id' => 1, 'email' => 'ada@exemple', 'hash' => md5('240610708')]]);
        $auth = new Authenticator($repo, self::spy(), self::clock(0));
        $this->assertNull($auth->login('ada@exemple', 'QNKCDZO'));
        $this->assertSame([], $repo->updates);
    }

    #[TestDox('MD5 : migré à la connexion réussie, avec le Hasher')]
    public function test_md5_migration(): void
    {
        $hasher = self::spy();
        $repo = self::repo([['id' => 1, 'email' => 'ada@exemple', 'hash' => md5('password')]]);
        $auth = new Authenticator($repo, $hasher, self::clock(0));
        $this->assertSame(1, $auth->login('ada@exemple', 'password'));
        $this->assertSame([1 => 'h:password'], $repo->updates);
    }

    #[TestDox('Un hachage en majuscules n\'est pas un MD5 de l\'ancienne version')]
    public function test_md5_majuscules(): void
    {
        $repo = self::repo([['id' => 1, 'email' => 'ada@exemple', 'hash' => strtoupper(md5('password'))]]);
        $auth = new Authenticator($repo, self::spy(), self::clock(0));
        $this->assertNull($auth->login('ada@exemple', 'password'));
    }

    #[TestDox('Un échec ne migre rien, un succès sans besoin ne réécrit rien')]
    public function test_pas_de_reecriture(): void
    {
        $repo = self::repo([['id' => 2, 'email' => 'lin@exemple', 'hash' => 'h:pw'], ['id' => 1, 'email' => 'ada@exemple', 'hash' => md5('password')]]);
        $auth = new Authenticator($repo, self::spy(false), self::clock(0));
        $this->assertSame(2, $auth->login('lin@exemple', 'pw'));
        $this->assertNull($auth->login('ada@exemple', 'mauvais'));
        $this->assertSame([], $repo->updates);
    }

    #[TestDox('Un hachage au coût dépassé est refait à la connexion')]
    public function test_rehash(): void
    {
        $repo = self::repo([['id' => 2, 'email' => 'lin@exemple', 'hash' => 'h:pw']]);
        $auth = new Authenticator($repo, self::spy(true), self::clock(0));
        $this->assertSame(2, $auth->login('lin@exemple', 'pw'));
        $this->assertSame([2 => 'h:pw'], $repo->updates);
    }

    #[TestDox('Cinq échecs : la sixième tentative est refusée sans vérification, même juste')]
    public function test_limite(): void
    {
        $hasher = self::spy();
        $clock = self::clock(10_000);
        $auth = new Authenticator(self::repo([['id' => 2, 'email' => 'lin@exemple', 'hash' => 'h:pw']]), $hasher, $clock);
        for ($i = 0; $i < 5; $i++) {
            $this->assertNull($auth->login('lin@exemple', "essai$i"));
            $clock->t += 60;
        }
        $this->assertSame(5, $hasher->verifies);
        $this->assertNull($auth->login('LIN@exemple', 'pw'));
        $this->assertSame(5, $hasher->verifies);
    }

    #[TestDox('Les échecs de plus de 900 secondes ne comptent plus')]
    public function test_fenetre(): void
    {
        $hasher = self::spy();
        $clock = self::clock(10_000);
        $auth = new Authenticator(self::repo([['id' => 2, 'email' => 'lin@exemple', 'hash' => 'h:pw']]), $hasher, $clock);
        for ($i = 0; $i < 5; $i++) {
            $auth->login('lin@exemple', 'faux');
        }
        $clock->t = 10_000 + 899;
        $this->assertNull($auth->login('lin@exemple', 'pw'));
        $clock->t = 10_000 + 900;
        $this->assertSame(2, $auth->login('lin@exemple', 'pw'));
    }

    #[TestDox('Une fenêtre glissante : seuls les échecs récents comptent')]
    public function test_glissante(): void
    {
        $clock = self::clock(0);
        $auth = new Authenticator(self::repo([['id' => 2, 'email' => 'lin@exemple', 'hash' => 'h:pw']]), self::spy(), $clock);
        foreach ([0, 100, 200, 300, 400] as $t) {   // cinq échecs
            $clock->t = $t;
            $auth->login('lin@exemple', 'faux');
        }
        $clock->t = 950;   // l'échec de t=0 est sorti, ceux de 100 à 400 restent : 4 échecs
        $this->assertNull($auth->login('lin@exemple', 'faux'));   // 5e échec récent
        $clock->t = 960;
        $this->assertNull($auth->login('lin@exemple', 'pw'));     // bloqué
        $clock->t = 1100;  // 100 est sorti : 4 échecs récents
        $this->assertSame(2, $auth->login('lin@exemple', 'pw'));
    }

    #[TestDox('Un succès efface les échecs')]
    public function test_reinitialisation(): void
    {
        $clock = self::clock(0);
        $auth = new Authenticator(self::repo([['id' => 2, 'email' => 'lin@exemple', 'hash' => 'h:pw']]), self::spy(), $clock);
        for ($i = 0; $i < 4; $i++) {
            $auth->login('lin@exemple', 'faux');
        }
        $this->assertSame(2, $auth->login('lin@exemple', 'pw'));
        for ($i = 0; $i < 4; $i++) {
            $auth->login('lin@exemple', 'faux');
        }
        $this->assertSame(2, $auth->login('lin@exemple', 'pw'));
    }

    #[TestDox('Un compte inconnu est limité de la même façon')]
    public function test_limite_inconnu(): void
    {
        $hasher = self::spy();
        $auth = new Authenticator(self::repo([]), $hasher, self::clock(0));
        for ($i = 0; $i < 7; $i++) {
            $auth->login('fantome@exemple', 'x');
        }
        $this->assertSame(5, $hasher->verifies);
    }

    #[TestDox('La limite est propre à chaque adresse')]
    public function test_par_adresse(): void
    {
        $repo = self::repo([['id' => 2, 'email' => 'lin@exemple', 'hash' => 'h:pw'], ['id' => 3, 'email' => 'sam@exemple', 'hash' => 'h:pw3']]);
        $auth = new Authenticator($repo, self::spy(), self::clock(0));
        for ($i = 0; $i < 5; $i++) {
            $auth->login('lin@exemple', 'faux');
        }
        $this->assertSame(3, $auth->login('sam@exemple', 'pw3'));
    }
}
