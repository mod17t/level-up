<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class BisectEdgeTest extends TestCase
{
    #[TestDox('Aucun commit : null, sans appel')]
    public function test_zero(): void
    {
        $this->assertNull(Bisect::firstFailing(0, function (int $k) { throw new LogicException('appel inutile'); }));
    }

    #[TestDox('Un seul commit, bon ou mauvais')]
    public function test_un(): void
    {
        $this->assertSame(1, Bisect::firstFailing(1, fn (int $k) => true));
        $this->assertNull(Bisect::firstFailing(1, fn (int $k) => false));
    }

    #[TestDox('Le premier et le dernier commit')]
    public function test_bords(): void
    {
        $this->assertSame(1, Bisect::firstFailing(1000, fn (int $k) => true));
        $this->assertSame(1000, Bisect::firstFailing(1000, fn (int $k) => $k === 1000));
    }

    #[TestDox('Budget respecté pour toutes les tailles et positions jusqu\'à 130')]
    public function test_budget_exhaustif(): void
    {
        $errors = [];
        for ($n = 1; $n <= 130; $n++) {
            $budget = (int) ceil(log($n + 1, 2));
            for ($bad = 1; $bad <= $n + 1; $bad++) {
                $calls = 0;
                $seen = [];
                $found = Bisect::firstFailing($n, function (int $k) use (&$calls, &$seen, $bad, $n) {
                    $calls++;
                    if ($k < 1 || $k > $n) {
                        $seen[] = $k;
                    }
                    return $k >= $bad;
                });
                $expected = $bad <= $n ? $bad : null;
                if ($found !== $expected || $calls > $budget || $seen !== []) {
                    $errors[] = "n=$n, premier mauvais=$bad : trouvé " . var_export($found, true) . " en $calls appels";
                }
            }
        }
        $this->assertSame([], array_slice($errors, 0, 3));
    }

    #[TestDox('Un million de commits : 20 appels au plus')]
    public function test_million(): void
    {
        $calls = 0;
        $found = Bisect::firstFailing(1_000_000, function (int $k) use (&$calls) {
            $calls++;
            return $k >= 777_777;
        });
        $this->assertSame(777_777, $found);
        $this->assertLessThanOrEqual(20, $calls);
    }

    private static function assertMinimal(array $result, callable $fails, array $original): void
    {
        self::assertTrue(array_is_list($result), 'la liste renvoyée doit être indexée à partir de 0');
        self::assertTrue($fails($result), 'la liste renvoyée doit toujours faire échouer');
        // Sous-liste dans l'ordre d'origine.
        $i = 0;
        foreach ($original as $item) {
            if ($i < count($result) && $result[$i] === $item) {
                $i++;
            }
        }
        self::assertSame(count($result), $i, 'la liste renvoyée doit garder l\'ordre d\'origine');
        foreach (array_keys($result) as $k) {
            $without = $result;
            array_splice($without, $k, 1);
            self::assertFalse($fails($without), "l'élément {$result[$k]} peut encore être retiré");
        }
    }

    #[TestDox('Un seul élément fautif parmi 1 000')]
    public function test_un_fautif(): void
    {
        $lines = range(1, 1000);
        $fails = fn (array $l) => in_array(613, $l, true);
        $result = Bisect::minimize($lines, $fails);
        $this->assertSame([613], $result);
    }

    #[TestDox('Un ordre qui compte : la ligne 30 avant la ligne 8 ne suffit pas')]
    public function test_ordre(): void
    {
        $lines = [5, 30, 12, 8, 30, 41];
        // Échoue si un 8 est suivi plus loin d'un 30.
        $fails = function (array $l): bool {
            $pos8 = array_search(8, $l, true);
            if ($pos8 === false) {
                return false;
            }
            return in_array(30, array_slice($l, $pos8 + 1), true);
        };
        $result = Bisect::minimize($lines, $fails);
        self::assertMinimal($result, $fails, $lines);
        $this->assertSame([8, 30], $result);
    }

    #[TestDox('Un échec qui demande au moins trois lignes d\'un même type')]
    public function test_seuil(): void
    {
        $lines = ['ok', 'forfait', 'ok', 'forfait', 'ok', 'ok', 'forfait', 'forfait', 'ok'];
        $fails = fn (array $l) => count(array_keys($l, 'forfait', true)) >= 3;
        $result = Bisect::minimize($lines, $fails);
        self::assertMinimal($result, $fails, $lines);
        $this->assertSame(['forfait', 'forfait', 'forfait'], $result);
    }

    #[TestDox('Un critère non monotone : la liste reste minimale')]
    public function test_non_monotone(): void
    {
        $lines = range(1, 12);
        // Échoue si la somme est un multiple de 7 et la liste non vide.
        $fails = fn (array $l) => $l !== [] && array_sum($l) % 7 === 0;
        $result = Bisect::minimize($lines, $fails);
        self::assertMinimal($result, $fails, $lines);
    }

    #[TestDox('Un critère non monotone sur trois éléments : la liste renvoyée est minimale')]
    public function test_non_monotone_court(): void
    {
        $fails = fn (array $l) => in_array($l, [[1, 2, 3], [1, 3], [3]], true);
        $result = Bisect::minimize([1, 2, 3], $fails);
        self::assertMinimal($result, $fails, [1, 2, 3]);
        $this->assertSame([3], $result);
    }

    #[TestDox('La liste vide qui fait échouer')]
    public function test_vide(): void
    {
        $fails = fn (array $l) => true;
        $this->assertSame([], Bisect::minimize([3, 1, 2], $fails));
    }

    #[TestDox('Les clés de départ sont ignorées')]
    public function test_cles(): void
    {
        $fails = fn (array $l) => in_array('b', $l, true);
        $this->assertSame(['b'], Bisect::minimize([10 => 'a', 20 => 'b', 30 => 'c'], $fails));
    }

    #[TestDox('Réduire 2 000 lignes reste rapide')]
    public function test_volume(): void
    {
        $lines = range(1, 2000);
        $calls = 0;
        $fails = function (array $l) use (&$calls) {
            $calls++;
            return in_array(1500, $l, true) && in_array(250, $l, true);
        };
        $this->assertSame([250, 1500], Bisect::minimize($lines, $fails));
        $this->assertLessThan(5000, $calls);
    }
}
