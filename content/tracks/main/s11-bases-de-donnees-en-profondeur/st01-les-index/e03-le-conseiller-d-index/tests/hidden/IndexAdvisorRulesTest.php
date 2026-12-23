<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class IndexAdvisorRulesTest extends TestCase
{
    #[TestDox('Le préfixe s\'arrête au premier trou')]
    public function test_trou(): void
    {
        $index = ['agency_id', 'status', 'plate'];
        $this->assertSame(1, IndexAdvisor::analyze($index, ['equals' => ['agency_id', 'plate']])['prefix']);
        $this->assertSame(3, IndexAdvisor::analyze($index, ['equals' => ['agency_id', 'status', 'plate']])['prefix']);
        $this->assertSame(3, IndexAdvisor::analyze($index, ['equals' => ['plate', 'status', 'agency_id']])['prefix']);
        $this->assertSame(3, IndexAdvisor::analyze($index, ['equals' => ['agency_id', 'status'], 'range' => 'plate'])['prefix']);
    }

    #[TestDox('Après une plage, plus rien ne sert à chercher')]
    public function test_apres_plage(): void
    {
        $index = ['agency_id', 'status', 'plate'];
        $this->assertSame(2, IndexAdvisor::analyze($index, ['equals' => ['agency_id', 'plate'], 'range' => 'status'])['prefix']);
        $this->assertSame(1, IndexAdvisor::analyze($index, ['equals' => ['agency_id'], 'range' => 'plate'])['prefix']);
        $this->assertSame(0, IndexAdvisor::analyze($index, ['range' => 'status'])['prefix']);
        $this->assertSame(1, IndexAdvisor::analyze($index, ['range' => 'agency_id'])['prefix']);
    }

    #[TestDox('Les colonnes fixées ne gênent pas le tri')]
    public function test_tri_et_egalites(): void
    {
        $index = ['agency_id', 'status', 'plate'];
        $cases = [
            [['agency_id', 'status'], null, ['plate'], true],
            [['agency_id'], null, ['status', 'plate'], true],
            [['agency_id'], null, ['plate'], false],
            [['agency_id', 'plate'], null, ['status'], true],
            [['agency_id'], null, ['status', 'agency_id', 'plate'], true],
            [['status'], null, ['agency_id', 'plate'], true],
            [[], null, ['agency_id', 'status'], true],
            [[], null, ['status'], false],
            [['agency_id'], 'status', ['plate'], false],
            [['agency_id'], 'status', ['status', 'plate'], true],
            [['agency_id'], null, ['plate', 'status'], false],
            [['agency_id', 'status', 'plate'], null, ['plate'], true],
            [[], null, [], true],
        ];
        $wrong = [];
        foreach ($cases as $i => [$equals, $range, $orderBy, $expected]) {
            $got = IndexAdvisor::analyze($index, ['equals' => $equals, 'range' => $range, 'orderBy' => $orderBy])['sorted'];
            if ($got !== $expected) {
                $wrong[] = "cas $i : ORDER BY " . implode(', ', $orderBy);
            }
        }
        $this->assertSame([], $wrong);
    }

    #[TestDox('Couvrant : la clé primaire est dans l\'index, le reste doit y être')]
    public function test_couvrant(): void
    {
        $index = ['driver_id', 'issued_at'];
        $cases = [
            [['equals' => ['driver_id'], 'select' => ['id', 'driver_id']], true],
            [['equals' => ['driver_id'], 'select' => ['id', 'issued_at']], true],
            [['equals' => ['driver_id'], 'select' => ['amount']], false],
            [['equals' => ['driver_id'], 'select' => ['*']], false],
            [['equals' => ['driver_id'], 'orderBy' => ['amount'], 'select' => ['id']], false],
            [['equals' => ['vehicle_id'], 'select' => ['id']], false],
            [['range' => 'paid_at', 'select' => ['id']], false],
            [['range' => 'issued_at'], true],
            [[], true],
        ];
        $wrong = [];
        foreach ($cases as $i => [$query, $expected]) {
            if (IndexAdvisor::analyze($index, $query)['covering'] !== $expected) {
                $wrong[] = "cas $i";
            }
        }
        $this->assertSame([], $wrong);
    }

    #[TestDox('Une colonne en double dans l\'index est refusée')]
    public function test_doublon(): void
    {
        $this->expectException(InvalidArgumentException::class);
        IndexAdvisor::analyze(['plate', 'status', 'plate'], []);
    }

    #[TestDox('L\'index sur la clé primaire elle-même')]
    public function test_cle_primaire(): void
    {
        $this->assertSame(
            ['prefix' => 1, 'sorted' => true, 'covering' => true],
            IndexAdvisor::analyze(['id'], ['equals' => ['id'], 'select' => ['id']]),
        );
    }
}
