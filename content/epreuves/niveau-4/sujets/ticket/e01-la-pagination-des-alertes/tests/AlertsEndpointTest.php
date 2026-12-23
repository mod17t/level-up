<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class AlertsEndpointTest extends TestCase
{
    /** @return list<array{id: int, level: string, message: string}> */
    private static function alerts(int $count): array
    {
        $alerts = [];
        for ($id = 1; $id <= $count; $id++) {
            $alerts[] = ['id' => $id, 'level' => $id % 3 === 0 ? 'critical' : 'warning', 'message' => "Alerte $id"];
        }

        return $alerts;
    }

    #[TestDox('La première page, puis la suivante')]
    public function test_deux_pages(): void
    {
        $first = AlertsEndpoint::handle(['limit' => '2'], self::alerts(3));
        $this->assertSame(200, $first['status']);
        $this->assertSame([3, 2], array_column($first['body']['data'], 'id'));
        $this->assertSame(base64_encode('après:2'), $first['body']['next']);

        $second = AlertsEndpoint::handle(['limit' => '2', 'cursor' => $first['body']['next']], self::alerts(3));
        $this->assertSame([1], array_column($second['body']['data'], 'id'));
        $this->assertNull($second['body']['next']);
    }

    #[TestDox('Un paramètre invalide')]
    public function test_invalide(): void
    {
        $this->assertSame(['status' => 400, 'body' => ['error' => 'invalid_parameter', 'parameter' => 'limit']], AlertsEndpoint::handle(['limit' => '0'], self::alerts(3)));
    }
}
