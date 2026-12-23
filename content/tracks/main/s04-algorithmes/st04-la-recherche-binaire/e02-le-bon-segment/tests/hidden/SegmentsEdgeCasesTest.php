<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class SegmentsEdgeCasesTest extends TestCase
{
    #[TestDox('Avant le premier segment, ou aucun segment : -1')]
    public function test_avant_et_vide(): void
    {
        $this->assertSame(-1, Segments::find([300, 900], 120));
        $this->assertSame(-1, Segments::find([], 500));
    }

    #[TestDox('Un seul segment')]
    public function test_un_seul(): void
    {
        $this->assertSame(0, Segments::find([300], 300));
        $this->assertSame(0, Segments::find([300], 86399));
        $this->assertSame(-1, Segments::find([300], 299));
    }

    #[TestDox('Juste avant et juste au début de chaque segment')]
    public function test_bornes(): void
    {
        $starts = [10, 20, 30, 40, 50];
        foreach ($starts as $i => $s) {
            $this->assertSame($i, Segments::find($starts, $s), 'Un segment qui commence pile à l’instant cherché doit être retenu.');
            $this->assertSame($i - 1, Segments::find($starts, $s - 1), 'Juste avant le début d’un segment, c’est le segment précédent qui compte.');
        }
    }

    #[TestDox('100 000 recherches dans 100 000 segments en moins d\'une seconde')]
    public function test_volume(): void
    {
        $starts = [];
        for ($i = 0; $i < 100_000; $i++) {
            $starts[] = $i * 3;
        }
        $start = hrtime(true);
        $sum = 0;
        for ($q = 0; $q < 100_000; $q++) {
            $sum += Segments::find($starts, ($q * 7919) % 300_000);
        }
        $ms = (hrtime(true) - $start) / 1e6;
        $expected = 0;
        for ($q = 0; $q < 100_000; $q++) {
            $expected += intdiv(($q * 7919) % 300_000, 3);
        }
        $this->assertSame($expected, $sum, 'Au moins une recherche renvoie un mauvais segment.');
        $this->assertLessThan(1000, $ms, sprintf('%d ms : une recherche doit coûter O(log n), pas O(n).', $ms));
    }
}
