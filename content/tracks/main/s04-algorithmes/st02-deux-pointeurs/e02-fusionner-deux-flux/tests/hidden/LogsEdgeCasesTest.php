<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class LogsEdgeCasesTest extends TestCase
{
    #[TestDox('Un journal vide')]
    public function test_un_journal_vide(): void
    {
        $main = [['at' => 5, 'what' => 'x'], ['at' => 6, 'what' => 'y']];
        $this->assertSame($main, Logs::merge($main, []), 'Avec un journal de secours vide, on retrouve le principal.');
        $this->assertSame($main, Logs::merge([], $main), 'Avec un journal principal vide, on retrouve celui de secours.');
    }

    #[TestDox('À heure égale, le principal passe d\'abord')]
    public function test_heure_egale(): void
    {
        $merged = Logs::merge([['at' => 7, 'what' => 'main']], [['at' => 7, 'what' => 'backup']]);
        $this->assertSame(['main', 'backup'], array_column($merged, 'what'), 'À heure égale, l\'événement du principal doit sortir en premier.');
    }

    #[TestDox('Le principal finit plus tard')]
    public function test_le_principal_finit_plus_tard(): void
    {
        $merged = Logs::merge([['at' => 1, 'what' => 'a'], ['at' => 9, 'what' => 'b']], [['at' => 2, 'what' => 'c']]);
        $this->assertSame([1, 2, 9], array_column($merged, 'at'), 'Des événements du journal principal ont été perdus.');
    }

    #[TestDox('Deux journaux de 30 000 événements en moins d\'une seconde')]
    public function test_gros_volume(): void
    {
        $a = $b = [];
        for ($i = 0; $i < 30_000; $i++) {
            $a[] = ['at' => 2 * $i, 'what' => 'a'];
            $b[] = ['at' => 2 * $i + 1, 'what' => 'b'];
        }
        $start = hrtime(true);
        $merged = Logs::merge($a, $b);
        $ms = (hrtime(true) - $start) / 1e6;
        $this->assertCount(60_000, $merged, 'Des événements ont été perdus ou ajoutés.');
        $this->assertSame(59_999, $merged[59_999]['at'], 'Le journal fusionné n\'est pas trié.');
        $this->assertLessThan(1000, $ms, sprintf('Fusion en %d ms : trop lent pour une journée chargée.', $ms));
    }
}
