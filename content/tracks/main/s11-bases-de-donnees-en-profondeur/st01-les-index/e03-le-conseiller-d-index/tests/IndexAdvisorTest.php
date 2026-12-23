<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class IndexAdvisorTest extends TestCase
{
    #[TestDox('La page des relevés avec le bon index : deux colonnes, déjà triée, couvrante')]
    public function test_page_releves(): void
    {
        $this->assertSame(
            ['prefix' => 2, 'sorted' => true, 'covering' => true],
            IndexAdvisor::analyze(
                ['vehicle_id', 'recorded_at', 'odometer'],
                ['equals' => ['vehicle_id'], 'range' => 'recorded_at', 'orderBy' => ['recorded_at'], 'select' => ['recorded_at', 'odometer']],
            ),
        );
    }

    #[TestDox('La plage en premier : une seule colonne sert')]
    public function test_plage_en_premier(): void
    {
        $result = IndexAdvisor::analyze(
            ['recorded_at', 'vehicle_id'],
            ['equals' => ['vehicle_id'], 'range' => 'recorded_at', 'orderBy' => ['recorded_at'], 'select' => ['odometer']],
        );
        $this->assertSame(1, $result['prefix']);
        $this->assertFalse($result['covering']);
    }

    #[TestDox('Aucune condition sur la première colonne : rien ne sert')]
    public function test_premiere_colonne_absente(): void
    {
        $this->assertSame(0, IndexAdvisor::analyze(['vehicle_id', 'recorded_at'], ['range' => 'recorded_at'])['prefix']);
    }
}
