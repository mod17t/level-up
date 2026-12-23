<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class JsonLoggerTest extends TestCase
{
    public static function clock(string $at): Clock
    {
        return new class ($at) implements Clock {
            public function __construct(private string $at) {}
            public function now(): DateTimeImmutable { return new DateTimeImmutable($this->at); }
        };
    }

    /** @param callable(JsonLogger): void $act */
    public static function capture(callable $act, string $at = '2027-03-14T10:00:02Z', string $min = 'info'): string
    {
        $stream = fopen('php://memory', 'w+');
        $act(new JsonLogger(self::clock($at), $stream, $min));
        rewind($stream);
        return stream_get_contents($stream);
    }

    #[TestDox('Une ligne avec le contexte de la requête')]
    public function test_ligne(): void
    {
        $out = self::capture(function (JsonLogger $logger): void {
            $logger->withContext(['request_id' => '9f2c'])->error('paiement refusé', ['route' => 'POST /payments', 'status' => 502]);
        });
        $this->assertSame(
            '{"ts":"2027-03-14T10:00:02Z","level":"error","msg":"paiement refusé","request_id":"9f2c","route":"POST /payments","status":502}' . "\n",
            $out,
        );
    }

    #[TestDox('L\'heure est écrite en UTC')]
    public function test_utc(): void
    {
        $out = self::capture(fn (JsonLogger $l) => $l->info('démarrage'), '2027-03-14T11:00:02+01:00');
        $this->assertStringStartsWith('{"ts":"2027-03-14T10:00:02Z"', $out);
    }

    #[TestDox('Un mot de passe n\'est jamais écrit')]
    public function test_masquage(): void
    {
        $out = self::capture(fn (JsonLogger $l) => $l->info('connexion', ['email' => 'c.roux@example.com', 'password' => 'Tuba-Bleu-7']));
        $this->assertStringNotContainsString('Tuba-Bleu-7', $out);
        $this->assertStringContainsString('"password":"[masqué]"', $out);
    }
}
