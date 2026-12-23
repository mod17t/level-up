<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class IdempotencyGuardTest extends TestCase
{
    public static function clockAt(int $now): Clock
    {
        return new class ($now) implements Clock {
            public function __construct(public int $t) {}
            public function now(): int { return $this->t; }
        };
    }

    #[TestDox('La même requête rejouée ne crée qu\'une commande')]
    public function test_rejeu(): void
    {
        $guard = new IdempotencyGuard(self::clockAt(1000));
        $created = 0;
        $create = function (array $body) use (&$created) {
            $created++;
            return ['status' => 201, 'headers' => ['Location' => "/orders/$created"], 'body' => ['id' => $created]];
        };
        $first = $guard->handle('revendeur-1', 'k-42', ['event' => 42, 'quantity' => 2], $create);
        $second = $guard->handle('revendeur-1', 'k-42', ['event' => 42, 'quantity' => 2], $create);
        $this->assertSame(1, $created);
        $this->assertSame(['status' => 201, 'headers' => ['Location' => '/orders/1'], 'body' => ['id' => 1]], $first);
        $this->assertSame(['status' => 201, 'headers' => ['Location' => '/orders/1', 'Idempotent-Replayed' => 'true'], 'body' => ['id' => 1]], $second);
    }

    #[TestDox('Sans clé : 400, et rien n\'est créé')]
    public function test_sans_cle(): void
    {
        $guard = new IdempotencyGuard(self::clockAt(1000));
        $response = $guard->handle('revendeur-1', null, [], fn () => throw new LogicException('ne doit pas être appelée'));
        $this->assertSame(400, $response['status']);
        $this->assertSame("Clé d'idempotence invalide", $response['body']['title']);
    }
}
