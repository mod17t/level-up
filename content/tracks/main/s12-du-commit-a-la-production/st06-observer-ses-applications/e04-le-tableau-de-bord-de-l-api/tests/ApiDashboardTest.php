<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ApiDashboardTest extends TestCase
{
    public static function line(string $ts, string $route, int $status, int|float $duration): string
    {
        return json_encode(['ts' => $ts, 'route' => $route, 'status' => $status, 'duration_ms' => $duration, 'request_id' => bin2hex(random_bytes(4))]);
    }

    #[TestDox('Les routes : volume, erreurs serveur, percentiles')]
    public function test_routes(): void
    {
        $lines = [];
        for ($i = 1; $i <= 20; $i++) {
            $lines[] = self::line('2027-03-14T10:00:' . sprintf('%02d', $i) . 'Z', 'GET /vehicles', $i === 7 ? 503 : 200, $i * 10);
        }
        $lines[] = self::line('2027-03-14T10:01:00Z', 'GET /vehicles/{id}', 404, 15);
        $routes = ApiDashboard::fromLines($lines)->routes();
        $this->assertSame(['GET /vehicles', 'GET /vehicles/{id}'], array_keys($routes));
        $this->assertSame(['count' => 20, 'errors' => 1, 'error_rate' => 5.0, 'p50' => 100, 'p95' => 190, 'p99' => 200], $routes['GET /vehicles']);
        $this->assertSame(['count' => 1, 'errors' => 0, 'error_rate' => 0.0, 'p50' => 15, 'p95' => 15, 'p99' => 15], $routes['GET /vehicles/{id}']);
    }

    #[TestDox('Les lignes illisibles sont comptées, les lignes vides ignorées')]
    public function test_lignes_illisibles(): void
    {
        $dashboard = ApiDashboard::fromLines([
            self::line('2027-03-14T10:00:00Z', 'GET /', 200, 5),
            'PHP Warning: Undefined array key "plate"',
            '',
            '{"ts":"2027-03-14T10:00:00Z","route":"GET /","status":"200","duration_ms":5}',
        ]);
        $this->assertSame(2, $dashboard->malformed());
        $this->assertSame(1, $dashboard->routes()['GET /']['count']);
    }

    #[TestDox('Une période d\'alerte')]
    public function test_alerte(): void
    {
        $lines = [];
        foreach (['10:00', '10:01', '10:02', '10:03'] as $minute) {
            for ($i = 0; $i < 10; $i++) {
                $failing = $minute === '10:02' && $i < 4;
                $lines[] = self::line("2027-03-14T{$minute}:" . sprintf('%02d', $i) . 'Z', 'POST /trips', $failing ? 500 : 201, 30);
            }
        }
        $this->assertSame(
            [['from' => '2027-03-14T10:02', 'to' => '2027-03-14T10:03', 'rate' => 13.3]],
            ApiDashboard::fromLines($lines)->alerts(),
        );
    }
}
