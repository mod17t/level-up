<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class AlertsEndpointEdgeCasesTest extends TestCase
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

    private static function invalid(string $parameter): array
    {
        return ['status' => 400, 'body' => ['error' => 'invalid_parameter', 'parameter' => $parameter]];
    }

    #[TestDox('20 alertes par défaut, au plus 100')]
    public function test_limites(): void
    {
        $this->assertCount(20, AlertsEndpoint::handle([], self::alerts(50))['body']['data']);
        $this->assertCount(100, AlertsEndpoint::handle(['limit' => '100'], self::alerts(150))['body']['data']);
        $this->assertSame(self::invalid('limit'), AlertsEndpoint::handle(['limit' => '101'], self::alerts(5)));
    }

    #[TestDox('Les limites mal écrites')]
    public function test_limites_invalides(): void
    {
        foreach (['10.5', 'abc', '', '-3', ' 5', '1e2'] as $limit) {
            $this->assertSame(self::invalid('limit'), AlertsEndpoint::handle(['limit' => $limit], self::alerts(5)), "limit « $limit »");
        }
    }

    #[TestDox('Les curseurs invalides')]
    public function test_curseurs_invalides(): void
    {
        foreach (['pas-du-base64!', base64_encode('avant:3'), base64_encode('après:'), base64_encode('après:-2'), base64_encode('après:0'), base64_encode('après:3x')] as $cursor) {
            $this->assertSame(self::invalid('cursor'), AlertsEndpoint::handle(['cursor' => $cursor], self::alerts(5)), "cursor « $cursor »");
        }
    }

    #[TestDox('Le premier paramètre invalide, dans l’ordre limit, cursor, level')]
    public function test_ordre_des_erreurs(): void
    {
        $this->assertSame(self::invalid('limit'), AlertsEndpoint::handle(['level' => 'info', 'cursor' => 'x', 'limit' => '0'], self::alerts(5)));
        $this->assertSame(self::invalid('cursor'), AlertsEndpoint::handle(['level' => 'info', 'cursor' => 'x'], self::alerts(5)));
        $this->assertSame(self::invalid('level'), AlertsEndpoint::handle(['level' => 'info', 'page' => '3'], self::alerts(5)));
    }

    #[TestDox('Le filtre par niveau, page après page')]
    public function test_niveau(): void
    {
        $alerts = self::alerts(20);
        $first = AlertsEndpoint::handle(['level' => 'critical', 'limit' => '4'], $alerts);
        $this->assertSame([18, 15, 12, 9], array_column($first['body']['data'], 'id'));
        $second = AlertsEndpoint::handle(['level' => 'critical', 'limit' => '4', 'cursor' => $first['body']['next']], $alerts);
        $this->assertSame([6, 3], array_column($second['body']['data'], 'id'));
        $this->assertNull($second['body']['next']);
    }

    #[TestDox('Une page pile pleine à la fin : pas de page suivante vide')]
    public function test_pile_pleine(): void
    {
        $result = AlertsEndpoint::handle(['limit' => '5'], self::alerts(5));
        $this->assertCount(5, $result['body']['data']);
        $this->assertNull($result['body']['next']);
    }

    #[TestDox('Stable quand de nouvelles alertes arrivent entre deux pages')]
    public function test_stable(): void
    {
        $first = AlertsEndpoint::handle(['limit' => '3'], self::alerts(10));
        $second = AlertsEndpoint::handle(['limit' => '3', 'cursor' => $first['body']['next']], self::alerts(14));
        $this->assertSame([7, 6, 5], array_column($second['body']['data'], 'id'), 'Les alertes arrivées entre-temps ne décalent pas la page suivante.');
    }

    #[TestDox('Des alertes dans le désordre, des id non consécutifs')]
    public function test_desordre(): void
    {
        $alerts = [
            ['id' => 40, 'level' => 'warning', 'message' => 'a'],
            ['id' => 7, 'level' => 'critical', 'message' => 'b'],
            ['id' => 300, 'level' => 'warning', 'message' => 'c'],
            ['id' => 41, 'level' => 'warning', 'message' => 'd'],
        ];
        $first = AlertsEndpoint::handle(['limit' => '2'], $alerts);
        $this->assertSame([300, 41], array_column($first['body']['data'], 'id'));
        $this->assertSame(['id' => 300, 'level' => 'warning', 'message' => 'c'], $first['body']['data'][0], 'Les alertes sont renvoyées entières.');
        $second = AlertsEndpoint::handle(['limit' => '2', 'cursor' => $first['body']['next']], $alerts);
        $this->assertSame([40, 7], array_column($second['body']['data'], 'id'));
        $this->assertSame(range(0, 1), array_keys($second['body']['data']), 'data est une liste (clés 0, 1…), sérialisée en tableau JSON.');
    }

    #[TestDox('Aucune alerte')]
    public function test_vide(): void
    {
        $this->assertSame(['status' => 200, 'body' => ['data' => [], 'next' => null]], AlertsEndpoint::handle([], []));
    }
}
