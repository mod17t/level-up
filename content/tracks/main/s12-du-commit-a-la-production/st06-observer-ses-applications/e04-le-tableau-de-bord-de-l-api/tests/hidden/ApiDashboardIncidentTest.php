<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ApiDashboardIncidentTest extends TestCase
{
    private static function entry(string $ts, string $route, int $status, int|float $duration): string
    {
        return json_encode(['ts' => $ts, 'route' => $route, 'status' => $status, 'duration_ms' => $duration]);
    }

    /** @return list<string> n requêtes dans la minute, dont e erreurs */
    private static function minute(string $hhmm, int $n, int $e, string $route = 'GET /trips'): array
    {
        $lines = [];
        for ($i = 0; $i < $n; $i++) {
            $lines[] = self::entry("2027-03-14T{$hhmm}:" . sprintf('%02d', $i % 60) . 'Z', $route, $i < $e ? 502 : 200, 20);
        }
        return $lines;
    }

    #[TestDox('Les formes invalides')]
    public function test_invalides(): void
    {
        $bad = [
            '{"ts":"2027-03-14T10:00:00+01:00","route":"GET /","status":200,"duration_ms":5}',
            '{"ts":"2027-02-30T10:00:00Z","route":"GET /","status":200,"duration_ms":5}',
            '{"ts":"2027-03-14 10:00:00","route":"GET /","status":200,"duration_ms":5}',
            '{"ts":"2027-03-14T10:00:00Z","route":"","status":200,"duration_ms":5}',
            '{"ts":"2027-03-14T10:00:00Z","route":"GET /","status":600,"duration_ms":5}',
            '{"ts":"2027-03-14T10:00:00Z","route":"GET /","status":99,"duration_ms":5}',
            '{"ts":"2027-03-14T10:00:00Z","route":"GET /","status":200.0,"duration_ms":5}',
            '{"ts":"2027-03-14T10:00:00Z","route":"GET /","status":200,"duration_ms":-1}',
            '{"ts":"2027-03-14T10:00:00Z","route":"GET /","status":200,"duration_ms":true}',
            '{"ts":"2027-03-14T10:00:00Z","route":"GET /","status":200,"duration_ms":"5"}',
            '{"ts":"2027-03-14T10:00:00Z","route":"GET /","status":200}',
            '{"ts":"2027-03-14T10:00:00Z","route":["GET /"],"status":200,"duration_ms":5}',
            '"une chaîne JSON"',
            '[1,2,3]',
            '{"ts":"2027-03-14T10:00:00Z","route":"GET /","status":200,"duration_ms":5',
        ];
        $good = [
            '{"ts":"2027-03-14T10:00:00Z","route":"GET /","status":200,"duration_ms":0}',
            '{"ts":"2027-03-14T10:00:01Z","route":"GET /","status":599,"duration_ms":12.5,"extra":{"a":1}}',
            '   ',
        ];
        $dashboard = ApiDashboard::fromLines(array_merge($bad, $good));
        $this->assertSame(count($bad), $dashboard->malformed());
        $this->assertSame(['count' => 2, 'errors' => 1, 'error_rate' => 50.0, 'p50' => 0, 'p95' => 12.5, 'p99' => 12.5], $dashboard->routes()['GET /']);
    }

    #[TestDox('Percentiles au rang le plus proche, lignes dans le désordre')]
    public function test_percentiles(): void
    {
        $lines = [];
        $durations = [];
        for ($i = 1; $i <= 100; $i++) { $durations[] = $i <= 95 ? 50 : 4000; }
        shuffle($durations);
        foreach ($durations as $k => $d) { $lines[] = self::entry('2027-03-14T10:00:' . sprintf('%02d', $k % 60) . 'Z', 'GET /slow', 200, $d); }
        $stats = ApiDashboard::fromLines($lines)->routes()['GET /slow'];
        $this->assertSame([50, 50, 4000], [$stats['p50'], $stats['p95'], $stats['p99']]);

        $lines = [];
        foreach ([7, 3, 9, 1, 5, 11, 13] as $k => $d) { $lines[] = self::entry('2027-03-14T10:00:0' . $k . 'Z', 'GET /seven', 200, $d); }
        $stats = ApiDashboard::fromLines($lines)->routes()['GET /seven'];
        $this->assertSame([7, 13, 13], [$stats['p50'], $stats['p95'], $stats['p99']]);
    }

    #[TestDox('slowest : ordre, égalités, limite')]
    public function test_slowest(): void
    {
        $lines = array_merge(
            [self::entry('2027-03-14T10:00:00Z', 'GET /b', 200, 300)],
            [self::entry('2027-03-14T10:00:00Z', 'GET /a', 200, 300)],
            [self::entry('2027-03-14T10:00:00Z', 'GET /c', 200, 900)],
            [self::entry('2027-03-14T10:00:00Z', 'GET /d', 200, 10)],
        );
        $dashboard = ApiDashboard::fromLines($lines);
        $this->assertSame(['GET /c', 'GET /a', 'GET /b'], $dashboard->slowest(3));
        $this->assertSame(['GET /c', 'GET /a', 'GET /b', 'GET /d'], $dashboard->slowest(10));
        $this->expectException(InvalidArgumentException::class);
        $dashboard->slowest(0);
    }

    #[TestDox('Alertes : volume minimal et seuil strict')]
    public function test_seuils(): void
    {
        $night = ApiDashboard::fromLines(array_merge(self::minute('03:00', 2, 1), self::minute('03:04', 17, 0)));
        $this->assertSame([], $night->alerts());

        $exact = ApiDashboard::fromLines(self::minute('10:00', 20, 1));
        $this->assertSame([], $exact->alerts());
        $this->assertSame([['from' => '2027-03-14T10:00', 'to' => '2027-03-14T10:00', 'rate' => 5.0]], $exact->alerts(4.9));
        $this->assertSame([], $exact->alerts(4.9, 5, 21));
    }

    #[TestDox('Alertes : la fenêtre traverse les minutes vides et prolonge la période')]
    public function test_fenetre(): void
    {
        $lines = array_merge(self::minute('09:58', 30, 0), self::minute('10:00', 30, 6), self::minute('10:07', 30, 0));
        shuffle($lines);
        $this->assertSame(
            [['from' => '2027-03-14T10:00', 'to' => '2027-03-14T10:04', 'rate' => 20.0]],
            ApiDashboard::fromLines($lines)->alerts(),
        );
        $this->assertSame(
            [['from' => '2027-03-14T10:00', 'to' => '2027-03-14T10:01', 'rate' => 20.0]],
            ApiDashboard::fromLines($lines)->alerts(5.0, 2),
        );
    }

    #[TestDox('Alertes : deux périodes, le taux le plus haut, toutes routes confondues, passage de minuit')]
    public function test_periodes(): void
    {
        $lines = array_merge(
            self::minute('23:57', 20, 2, 'GET /a'),
            self::minute('23:58', 20, 8, 'GET /b'),
            self::minute('23:59', 40, 0, 'GET /a'),
        );
        foreach (['00:00', '00:01', '00:02', '00:03', '00:04', '00:05', '00:06'] as $m) {
            $lines = array_merge($lines, array_map(fn ($l) => str_replace('2027-03-14T' . $m, '2027-03-15T' . $m, $l), self::minute($m, 20, $m === '00:06' ? 7 : 0, 'GET /a')));
        }
        $this->assertSame([
            ['from' => '2027-03-14T23:57', 'to' => '2027-03-15T00:02', 'rate' => 25.0],
            ['from' => '2027-03-15T00:06', 'to' => '2027-03-15T00:06', 'rate' => 7.0],
        ], ApiDashboard::fromLines($lines)->alerts(5.0));
    }

    #[TestDox('Aucune ligne valide')]
    public function test_vide(): void
    {
        $dashboard = ApiDashboard::fromLines(['', 'pas du json']);
        $this->assertSame([[], [], 1], [$dashboard->routes(), $dashboard->alerts(), $dashboard->malformed()]);
    }
}
