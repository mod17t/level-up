<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class DuplicatesEdgeCasesTest extends TestCase
{
    #[TestDox('Aucun événement')]
    public function test_aucun_evenement(): void
    {
        $this->assertSame([], Duplicates::find([]), 'Sans événement, le résultat doit être un tableau vide.');
    }

    #[TestDox('Des identifiants numériques restent des chaînes')]
    public function test_identifiants_numeriques(): void
    {
        $this->assertSame(['10', '9'], Duplicates::find(['9', '10', '9', '10', '11']), 'Les identifiants doivent être renvoyés comme des chaînes, triés comme des chaînes.');
    }

    #[TestDox('200 000 événements en moins d\'une seconde')]
    public function test_deux_cent_mille_evenements(): void
    {
        $ids = [];
        for ($i = 0; $i < 200_000; $i++) {
            $ids[] = 'EV-' . ($i * 7919 % 150_000);
        }
        $start = hrtime(true);
        $result = Duplicates::find($ids);
        $ms = (hrtime(true) - $start) / 1e6;
        $this->assertCount(50_000, $result, 'Le nombre de doublons trouvés est faux.');
        $this->assertLessThan(1000, $ms, sprintf('200 000 événements traités en %d ms : la solution n\'est pas assez efficace pour ce site.', $ms));
    }
}
