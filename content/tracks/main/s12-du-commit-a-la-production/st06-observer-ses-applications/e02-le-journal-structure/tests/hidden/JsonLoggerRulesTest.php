<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class JsonLoggerRulesTest extends TestCase
{
    /** @param callable(JsonLogger): void $act */
    private static function written(callable $act, string $min = 'info'): string
    {
        $clock = new class implements Clock {
            public function now(): DateTimeImmutable { return new DateTimeImmutable('2027-03-14T10:00:02Z'); }
        };
        $stream = fopen('php://memory', 'w+');
        $act(new JsonLogger($clock, $stream, $min));
        rewind($stream);
        return stream_get_contents($stream);
    }

    #[TestDox('Masquage à toute profondeur, sans tenir compte de la casse')]
    public function test_masquage_profond(): void
    {
        $out = self::written(fn (JsonLogger $l) => $l->info('appel sortant', [
            'headers' => ['Authorization' => 'Bearer eyJ-Hautbois', 'Accept' => 'application/json'],
            'body' => ['user' => ['api_token' => 'Basson-11', 'name' => 'Sacha'], 'items' => [['Secret' => 'Cor-12']]],
            'new_password' => 'Flute-3',
            'tokens_count' => 4,
            'password_hint' => 'instrument',
        ]));
        foreach (['Hautbois', 'Basson-11', 'Cor-12', 'Flute-3'] as $secret) {
            $this->assertStringNotContainsString($secret, $out);
        }
        $this->assertStringContainsString('"Accept":"application/json"', $out);
        $this->assertStringContainsString('"name":"Sacha"', $out);
        $this->assertStringContainsString('"tokens_count":4', $out);
        $this->assertStringContainsString('"password_hint":"instrument"', $out);
        $this->assertStringContainsString('"items":[{"Secret":"[masqué]"}]', $out);
    }

    #[TestDox('Les champs réservés ne sont pas remplacés')]
    public function test_reserves(): void
    {
        $out = self::written(fn (JsonLogger $l) => $l->withContext(['level' => 'x'])->info('import', ['msg' => 'autre', 'ts' => 'hier']));
        $this->assertSame('{"ts":"2027-03-14T10:00:02Z","level":"info","msg":"import","level_":"x","msg_":"autre","ts_":"hier"}' . "\n", $out);
    }

    #[TestDox('Le contexte de l\'appel l\'emporte, withContext ne modifie pas l\'original')]
    public function test_contexte(): void
    {
        $out = self::written(function (JsonLogger $l): void {
            $request = $l->withContext(['request_id' => 'a1', 'route' => 'GET /']);
            $request->info('un', ['route' => 'GET /vehicles']);
            $l->info('deux');
            $request->withContext(['user' => 7])->info('trois');
        });
        $lines = explode("\n", trim($out));
        $this->assertSame('{"ts":"2027-03-14T10:00:02Z","level":"info","msg":"un","request_id":"a1","route":"GET /vehicles"}', $lines[0]);
        $this->assertSame('{"ts":"2027-03-14T10:00:02Z","level":"info","msg":"deux"}', $lines[1]);
        $this->assertSame('{"ts":"2027-03-14T10:00:02Z","level":"info","msg":"trois","user":7,"request_id":"a1","route":"GET /"}', $lines[2]);
    }

    #[TestDox('Les exceptions deviennent classe et message')]
    public function test_exception(): void
    {
        $out = self::written(fn (JsonLogger $l) => $l->error('import interrompu', ['exception' => new DomainException('ligne 12 / fichier « mars »')]));
        $this->assertStringContainsString('"exception":{"class":"DomainException","message":"ligne 12 / fichier « mars »"}', $out);
    }

    #[TestDox('Niveaux : seuil, et niveau inconnu')]
    public function test_niveaux(): void
    {
        $out = self::written(function (JsonLogger $l): void {
            $l->log('debug', 'détail');
            $l->log('info', 'info');
            $l->log('warning', 'attention');
        }, 'warning');
        $this->assertSame('{"ts":"2027-03-14T10:00:02Z","level":"warning","msg":"attention"}' . "\n", $out);
        $this->assertSame(1, substr_count(self::written(fn (JsonLogger $l) => $l->log('debug', 'x'), 'debug'), "\n"));

        $this->expectException(InvalidArgumentException::class);
        self::written(fn (JsonLogger $l) => $l->log('critical', 'x'));
    }
}
