<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class HealthEndpointTest extends TestCase
{
    /** Une horloge qui avance du temps indiqué à chaque vérification. */
    public static function clock(): object
    {
        return new class implements Clock {
            public float $time = 1000.0;
            public function now(): float { return $this->time; }
        };
    }

    public static function check(string $name, bool $required, object $clock, float $duration = 0.01, ?string $error = null): HealthCheck
    {
        return new class ($name, $required, $clock, $duration, $error) implements HealthCheck {
            public function __construct(private string $n, private bool $r, private object $c, private float $d, private ?string $e) {}
            public function name(): string { return $this->n; }
            public function required(): bool { return $this->r; }
            public function check(): void
            {
                $this->c->time += $this->d;
                if ($this->e !== null) { throw new RuntimeException($this->e); }
            }
        };
    }

    #[TestDox('Tout va bien : 200 et ok')]
    public function test_ok(): void
    {
        $clock = self::clock();
        $endpoint = new HealthEndpoint([self::check('db', true, $clock), self::check('cache', false, $clock)], $clock);
        $this->assertSame(['status' => 200, 'body' => '{"status":"ok","checks":{"cache":"ok","db":"ok"}}'], $endpoint->ready());
    }

    #[TestDox('La base en panne : 503, sans le message')]
    public function test_base_en_panne(): void
    {
        $clock = self::clock();
        $endpoint = new HealthEndpoint([
            self::check('db', true, $clock, 0.01, 'SQLSTATE[HY000] [2002] db-prod-3.interne refused'),
            self::check('mail', false, $clock),
        ], $clock);
        $this->assertSame(['status' => 503, 'body' => '{"status":"down","checks":{"db":"échec","mail":"ok"}}'], $endpoint->ready());
    }
}
