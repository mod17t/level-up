<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class HealthEndpointStatesTest extends TestCase
{
    private static function ticking(): object
    {
        return new class implements Clock {
            public float $time = 50.0;
            public function now(): float { return $this->time; }
        };
    }

    private static function probe(string $name, bool $required, object $clock, float $duration = 0.01, ?string $error = null, array &$calls = []): HealthCheck
    {
        return new class ($name, $required, $clock, $duration, $error, $calls) implements HealthCheck {
            public function __construct(private string $n, private bool $r, private object $c, private float $d, private ?string $e, private array &$calls) {}
            public function name(): string { return $this->n; }
            public function required(): bool { return $this->r; }
            public function check(): void
            {
                $this->calls[] = $this->n;
                $this->c->time += $this->d;
                if ($this->e !== null) { throw new LogicException($this->e); }
            }
        };
    }

    #[TestDox('Un facultatif en panne ou lent : 200 et dégradé')]
    public function test_degrade(): void
    {
        $clock = self::ticking();
        $endpoint = new HealthEndpoint([
            self::probe('mail', false, $clock, 0.01, 'smtp down'),
            self::probe('db', true, $clock),
            self::probe('search', false, $clock, 0.9),
        ], $clock);
        $this->assertSame(['status' => 200, 'body' => '{"status":"degraded","checks":{"db":"ok","mail":"échec","search":"lent"}}'], $endpoint->ready());
    }

    #[TestDox('Un indispensable lent : 503')]
    public function test_indispensable_lent(): void
    {
        $clock = self::ticking();
        $endpoint = new HealthEndpoint([self::probe('db', true, $clock, 0.51)], $clock);
        $this->assertSame(['status' => 503, 'body' => '{"status":"down","checks":{"db":"lent"}}'], $endpoint->ready());
    }

    #[TestDox('Exactement 0,5 seconde : encore ok')]
    public function test_limite(): void
    {
        $clock = self::ticking();
        $endpoint = new HealthEndpoint([self::probe('db', true, $clock, 0.5)], $clock);
        $this->assertSame(200, $endpoint->ready()['status']);
    }

    #[TestDox('Une exception n\'empêche pas les vérifications suivantes')]
    public function test_toutes_lancees(): void
    {
        $clock = self::ticking();
        $calls = [];
        $endpoint = new HealthEndpoint([
            self::probe('db', true, $clock, 0.01, 'boom', $calls),
            self::probe('cache', false, $clock, 0.01, null, $calls),
            self::probe('queue', true, $clock, 0.01, null, $calls),
        ], $clock);
        $result = $endpoint->ready();
        $this->assertSame(['db', 'cache', 'queue'], $calls);
        $this->assertSame('{"status":"down","checks":{"cache":"ok","db":"échec","queue":"ok"}}', $result['body']);
    }

    #[TestDox('Aucun message interne, même une Error PHP')]
    public function test_aucun_message(): void
    {
        $clock = self::ticking();
        $failing = new class implements HealthCheck {
            public function name(): string { return 'disk'; }
            public function required(): bool { return false; }
            public function check(): void { throw new Error('/var/lib/flotto/secret.key illisible'); }
        };
        $result = (new HealthEndpoint([$failing], $clock))->ready();
        $this->assertSame(['status' => 200, 'body' => '{"status":"degraded","checks":{"disk":"échec"}}'], $result);
    }

    #[TestDox('Aucune vérification : ok ; live ne lance rien')]
    public function test_vide_et_live(): void
    {
        $clock = self::ticking();
        $this->assertSame(['status' => 200, 'body' => '{"status":"ok","checks":{}}'], (new HealthEndpoint([], $clock))->ready());
        $calls = [];
        $endpoint = new HealthEndpoint([self::probe('db', true, $clock, 0.01, 'boom', $calls)], $clock);
        $this->assertSame(200, $endpoint->live()['status']);
        $this->assertSame([], $calls);
    }
}
