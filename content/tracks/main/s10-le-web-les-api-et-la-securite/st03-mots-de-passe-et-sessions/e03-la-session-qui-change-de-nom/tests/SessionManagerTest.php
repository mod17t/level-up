<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class SessionManagerTest extends TestCase
{
    public static function clock(int $t): object
    {
        return new class ($t) implements Clock {
            public function __construct(public int $t) {}
            public function now(): int { return $this->t; }
        };
    }

    #[TestDox('La connexion change l\'identifiant et garde le panier')]
    public function test_connexion(): void
    {
        $sessions = new SessionManager(self::clock(0));
        $anonymous = $sessions->start();
        $sessions->put($anonymous, 'cart', ['C12', 'C13']);
        $logged = $sessions->login($anonymous, 42);
        $this->assertNotSame($anonymous, $logged);
        $this->assertSame(42, $sessions->userOf($logged));
        $this->assertSame(['cart' => ['C12', 'C13']], $sessions->data($logged));
        $this->assertNull($sessions->userOf($anonymous));
    }

    #[TestDox('Le cookie est protégé')]
    public function test_cookie(): void
    {
        $sessions = new SessionManager(self::clock(0));
        $this->assertSame('sid=abc; Path=/; HttpOnly; Secure; SameSite=Lax', $sessions->cookie('abc'));
    }
}
