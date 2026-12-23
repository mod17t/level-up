<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class IdempotencyGuardRulesTest extends TestCase
{
    private static function clock(int $now): object
    {
        return new class ($now) implements Clock {
            public function __construct(public int $t) {}
            public function now(): int { return $this->t; }
        };
    }

    /** Une opération qui compte ses appels et numérote les commandes. */
    private static function counter(): object
    {
        return new class {
            public int $calls = 0;
            public function __invoke(array $body): array
            {
                $this->calls++;
                return ['status' => 201, 'headers' => [], 'body' => ['id' => $this->calls]];
            }
        };
    }

    #[TestDox('Les clés invalides sont refusées sans appeler l\'opération')]
    public function test_cles_invalides(): void
    {
        $guard = new IdempotencyGuard(self::clock(0));
        $op = self::counter();
        foreach (['', 'avec espace', "tab\tulation", 'clé', str_repeat('a', 256), "fin\n"] as $key) {
            $response = $guard->handle('c', $key, [], $op);
            $this->assertSame([
                'status' => 400,
                'headers' => ['Content-Type' => 'application/problem+json'],
                'body' => ['type' => 'about:blank', 'title' => "Clé d'idempotence invalide", 'status' => 400],
            ], $response, json_encode($key));
        }
        $this->assertSame(0, $op->calls);
        $guard->handle('c', str_repeat('~', 255), [], $op);
        $guard->handle('c', '!', [], $op);
        $this->assertSame(2, $op->calls);
    }

    #[TestDox('Même clé, corps différent : 422')]
    public function test_corps_different(): void
    {
        $guard = new IdempotencyGuard(self::clock(0));
        $op = self::counter();
        $guard->handle('c', 'k', ['quantity' => 2], $op);
        $response = $guard->handle('c', 'k', ['quantity' => 3], $op);
        $this->assertSame([
            'status' => 422,
            'headers' => ['Content-Type' => 'application/problem+json'],
            'body' => ['type' => 'about:blank', 'title' => "Clé d'idempotence déjà utilisée", 'status' => 422],
        ], $response);
        $this->assertSame(1, $op->calls);
        // La réponse d'origine reste disponible pour le bon corps.
        $this->assertSame(1, $guard->handle('c', 'k', ['quantity' => 2], $op)['body']['id']);
    }

    #[TestDox('L\'ordre des clés d\'un objet ne compte pas, celui d\'une liste si')]
    public function test_forme_canonique(): void
    {
        $guard = new IdempotencyGuard(self::clock(0));
        $op = self::counter();
        $guard->handle('c', 'k', ['event' => 42, 'buyer' => ['name' => 'Ada', 'email' => 'a@x'], 'seats' => ['C1', 'C2']], $op);
        $same = $guard->handle('c', 'k', ['buyer' => ['email' => 'a@x', 'name' => 'Ada'], 'seats' => ['C1', 'C2'], 'event' => 42], $op);
        $this->assertSame('true', $same['headers']['Idempotent-Replayed'] ?? null);
        $other = $guard->handle('c', 'k', ['event' => 42, 'buyer' => ['name' => 'Ada', 'email' => 'a@x'], 'seats' => ['C2', 'C1']], $op);
        $this->assertSame(422, $other['status']);
        $this->assertSame(1, $op->calls);
    }

    #[TestDox('Les types comptent : 2 et "2" sont différents')]
    public function test_types(): void
    {
        $guard = new IdempotencyGuard(self::clock(0));
        $op = self::counter();
        $guard->handle('c', 'k', ['quantity' => 2], $op);
        $this->assertSame(422, $guard->handle('c', 'k', ['quantity' => '2'], $op)['status']);
    }

    #[TestDox('Les clés sont propres à chaque client')]
    public function test_par_client(): void
    {
        $guard = new IdempotencyGuard(self::clock(0));
        $op = self::counter();
        $a = $guard->handle('revendeur-a', 'k', ['q' => 1], $op);
        $b = $guard->handle('revendeur-b', 'k', ['q' => 1], $op);
        $this->assertSame([1, 2], [$a['body']['id'], $b['body']['id']]);
        $this->assertArrayNotHasKey('Idempotent-Replayed', $b['headers']);
    }

    #[TestDox('Pas de collision entre client et clé')]
    public function test_collision(): void
    {
        $guard = new IdempotencyGuard(self::clock(0));
        $op = self::counter();
        $guard->handle('ab', 'c', [], $op);
        $guard->handle('a', 'bc', [], $op);
        $guard->handle('a:b', 'c', [], $op);
        $guard->handle('a', 'b:c', [], $op);
        $this->assertSame(4, $op->calls);
    }

    #[TestDox('Une réponse sert 24 heures, puis la clé est comme neuve')]
    public function test_expiration(): void
    {
        $clock = self::clock(10_000);
        $guard = new IdempotencyGuard($clock);
        $op = self::counter();
        $guard->handle('c', 'k', ['q' => 1], $op);
        $clock->t = 10_000 + 86_399;
        $this->assertSame(1, $guard->handle('c', 'k', ['q' => 1], $op)['body']['id']);
        $this->assertSame(1, $op->calls);
        $clock->t = 10_000 + 86_400;
        $fresh = $guard->handle('c', 'k', ['q' => 9], $op);
        $this->assertSame(2, $fresh['body']['id']);
        $this->assertArrayNotHasKey('Idempotent-Replayed', $fresh['headers']);
    }

    #[TestDox('Une exception se propage, et le client peut réessayer')]
    public function test_exception(): void
    {
        $guard = new IdempotencyGuard(self::clock(0));
        try {
            $guard->handle('c', 'k', ['q' => 1], fn () => throw new RuntimeException('base indisponible'));
            $this->fail('exception attendue');
        } catch (RuntimeException $e) {
            $this->assertSame('base indisponible', $e->getMessage());
        }
        $op = self::counter();
        $this->assertSame(201, $guard->handle('c', 'k', ['q' => 1], $op)['status']);
        $this->assertSame(1, $op->calls);
    }

    #[TestDox('Une erreur 5xx n\'est pas gardée, une erreur 4xx si')]
    public function test_statuts(): void
    {
        $guard = new IdempotencyGuard(self::clock(0));
        $calls = 0;
        $flaky = function () use (&$calls) {
            $calls++;
            return $calls === 1
                ? ['status' => 503, 'headers' => [], 'body' => null]
                : ['status' => 201, 'headers' => [], 'body' => ['id' => 7]];
        };
        $this->assertSame(503, $guard->handle('c', 'k', [], $flaky)['status']);
        $this->assertSame(201, $guard->handle('c', 'k', [], $flaky)['status']);
        $this->assertSame(201, $guard->handle('c', 'k', [], $flaky)['status']);
        $this->assertSame(2, $calls);

        $refusals = 0;
        $sold = function () use (&$refusals) {
            $refusals++;
            return ['status' => 409, 'headers' => [], 'body' => ['title' => 'Complet']];
        };
        $guard->handle('c', 'k2', [], $sold);
        $this->assertSame(409, $guard->handle('c', 'k2', [], $sold)['status']);
        $this->assertSame(1, $refusals);
    }

    #[TestDox('Le rejeu ne modifie pas la réponse gardée')]
    public function test_rejeu_stable(): void
    {
        $guard = new IdempotencyGuard(self::clock(0));
        $op = self::counter();
        $guard->handle('c', 'k', [], $op);
        $guard->handle('c', 'k', [], $op);
        $third = $guard->handle('c', 'k', [], $op);
        $this->assertSame(['Idempotent-Replayed' => 'true'], $third['headers']);
    }
}
