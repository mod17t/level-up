<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class FlakyDetectorHistoryTest extends TestCase
{
    /** @param list<array{string, string}> $pairs commit, résultat */
    private static function history(string $test, array $pairs): array
    {
        return array_map(fn (array $p) => ['commit' => $p[0], 'test' => $test, 'result' => $p[1]], $pairs);
    }

    #[TestDox('Clignotant même quand l\'alternance est lointaine')]
    public function test_clignotant_lointain(): void
    {
        $runs = self::history('T', [['a', 'pass'], ['b', 'fail'], ['c', 'fail'], ['a', 'fail'], ['d', 'pass']]);
        $this->assertSame(['T' => 'clignotant'], FlakyDetector::verdicts($runs));
    }

    #[TestDox('Clignotant l\'emporte sur cassé et réparé')]
    public function test_priorite(): void
    {
        $runs = array_merge(
            self::history('Casse', [['a', 'pass'], ['b', 'fail'], ['b', 'pass'], ['c', 'fail']]),
            self::history('Repare', [['a', 'fail'], ['a', 'pass'], ['b', 'pass']]),
        );
        $this->assertSame(['Casse' => 'clignotant', 'Repare' => 'clignotant'], FlakyDetector::verdicts($runs));
    }

    #[TestDox('Cassé : le début de la dernière série d\'échecs')]
    public function test_casse(): void
    {
        $runs = self::history('T', [['a', 'fail'], ['b', 'pass'], ['c', 'fail'], ['d', 'fail'], ['e', 'fail']]);
        $this->assertSame(['T' => 'cassé:c'], FlakyDetector::verdicts($runs));
        $this->assertSame(['T' => 'cassé:a'], FlakyDetector::verdicts(self::history('T', [['a', 'fail'], ['b', 'fail']])));
        $this->assertSame(['T' => 'cassé:z'], FlakyDetector::verdicts(self::history('T', [['z', 'fail']])));
        $this->assertSame(['T' => 'cassé:b'], FlakyDetector::verdicts(self::history('T', [['a', 'pass'], ['b', 'fail'], ['b', 'fail']])));
    }

    #[TestDox('Réparé, stable, et plusieurs exécutions sur le même commit')]
    public function test_repare_stable(): void
    {
        $runs = array_merge(
            self::history('R', [['a', 'pass'], ['b', 'fail'], ['c', 'pass']]),
            self::history('S', [['a', 'pass'], ['a', 'pass'], ['b', 'pass']]),
        );
        $this->assertSame(['R' => 'réparé', 'S' => 'stable'], FlakyDetector::verdicts($runs));
    }

    #[TestDox('Les tests sont triés, l\'historique vide donne un tableau vide')]
    public function test_tri_et_vide(): void
    {
        $this->assertSame([], FlakyDetector::verdicts([]));
        $runs = array_merge(self::history('zTest', [['a', 'pass']]), self::history('aTest', [['a', 'pass']]), self::history('mTest', [['a', 'pass']]));
        $this->assertSame(['aTest', 'mTest', 'zTest'], array_keys(FlakyDetector::verdicts($runs)));
    }

    #[TestDox('Un résultat inconnu est refusé')]
    public function test_resultat_inconnu(): void
    {
        $this->expectException(InvalidArgumentException::class);
        FlakyDetector::verdicts(self::history('T', [['a', 'pass'], ['b', 'skipped']]));
    }
}
