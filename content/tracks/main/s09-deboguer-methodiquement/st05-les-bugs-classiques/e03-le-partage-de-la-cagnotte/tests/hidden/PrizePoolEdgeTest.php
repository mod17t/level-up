<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class PrizePoolEdgeTest extends TestCase
{
    #[TestDox('Rapport 1 : 100 € en trois parts égales, le centime restant à la première')]
    public function test_trois_parts(): void
    {
        $this->assertSame([3334, 3333, 3333], PrizePool::split(10000, [1, 1, 1]));
    }

    #[TestDox('Les centimes restants vont aux plus grands restes')]
    public function test_plus_forts_restes(): void
    {
        // Parts exactes : 46,67 / 33,33 / 20 centimes.
        $this->assertSame([47, 33, 20], PrizePool::split(100, [7, 5, 3]));
        // 1000 × (1, 2, 4) / 7 = 142,86 / 285,71 / 571,43.
        $this->assertSame([143, 286, 571], PrizePool::split(1000, [1, 2, 4]));
    }

    #[TestDox('La somme des parts vaut toujours le total')]
    public function test_somme(): void
    {
        $errors = [];
        $weightSets = [[1, 1, 1], [50, 30, 20], [7, 5, 3], [3, 3, 2, 1, 1], [1], [13, 11, 7, 5, 3, 2], [1, 999]];
        foreach ($weightSets as $weights) {
            for ($total = 0; $total <= 2003; $total += 7) {
                $parts = PrizePool::split($total, $weights);
                if (array_sum($parts) !== $total || count($parts) !== count($weights) || min($parts) < 0) {
                    $errors[] = "$total pour " . implode('/', $weights);
                }
            }
        }
        $this->assertSame([], array_slice($errors, 0, 3));
    }

    #[TestDox('Les centimes restants vont aux plus grands restes, pas aux premières places')]
    public function test_plus_grand_reste(): void
    {
        // Parts exactes : 14,29 / 28,57 / 57,14 centimes ; le centime restant va au plus grand reste (0,57).
        $this->assertSame([14, 29, 57], PrizePool::split(100, [1, 2, 4]), 'Le centime restant va à la part dont le reste est le plus grand.');
    }

    #[TestDox('Chaque part est sa part exacte arrondie par défaut, ou un centime de plus')]
    public function test_encadrement(): void
    {
        $weights = [13, 11, 7, 5, 3, 2];
        $parts = PrizePool::split(123457, $weights);
        $sum = array_sum($weights);
        foreach ($weights as $i => $w) {
            $floor = intdiv(123457 * $w, $sum);
            $this->assertContains($parts[$i], [$floor, $floor + 1]);
        }
    }

    #[TestDox('Des grosses cagnottes sans perte')]
    public function test_grosse(): void
    {
        $parts = PrizePool::split(1_000_000_001, [1, 1, 1]);
        $this->assertSame([333_333_334, 333_333_334, 333_333_333], $parts);
    }

    #[TestDox('Une cagnotte vide')]
    public function test_vide(): void
    {
        $this->assertSame([0, 0], PrizePool::split(0, [2, 1]));
    }

    #[TestDox('Les entrées invalides sont refusées')]
    public function test_invalides(): void
    {
        foreach ([[-1, [1]], [100, []], [100, [1, 0]], [100, [2, -1]]] as [$total, $weights]) {
            try {
                PrizePool::split($total, $weights);
                $this->fail('exception attendue pour ' . json_encode([$total, $weights]));
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }

    #[TestDox('Rapport 2 : l\'équipe classée 4e n\'apparaît pas')]
    public function test_pas_de_quatrieme(): void
    {
        $paid = PrizePool::payout(['Ours', 'Loups', 'Lions', 'Cerfs', 'Aigles'], 10000, [1, 1, 1]);
        $this->assertSame(['Ours' => 3334, 'Loups' => 3333, 'Lions' => 3333], $paid);
    }

    #[TestDox('Rapport 2 : moins d\'équipes que de places, la cagnotte entière est partagée')]
    public function test_moins_d_equipes(): void
    {
        $this->assertSame(['Ours' => 6250, 'Loups' => 3750], PrizePool::payout(['Ours', 'Loups'], 10000, [50, 30, 20]));
        $this->assertSame(['Ours' => 10000], PrizePool::payout(['Ours'], 10000, [50, 30, 20]));
    }

    #[TestDox('Aucune équipe classée : personne n\'est payé')]
    public function test_aucune(): void
    {
        $this->assertSame([], PrizePool::payout([], 10000, [50, 30, 20]));
    }
}
