<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class DashboardEdgeCasesTest extends TestCase
{
    #[TestDox('Une seule minute, au début, au milieu et à la fin')]
    public function test_une_minute(): void
    {
        $d = new Dashboard([3, 0, 5, 2, 4]);
        $this->assertSame(3, $d->between(0, 0));
        $this->assertSame(5, $d->between(2, 2));
        $this->assertSame(4, $d->between(4, 4));
    }

    #[TestDox('Bornes hors de la journée')]
    public function test_hors_journee(): void
    {
        $d = new Dashboard([3, 0, 5, 2, 4]);
        $this->assertSame(14, $d->between(-100, 100));
        $this->assertSame(6, $d->between(3, 1440));
        $this->assertSame(0, $d->between(5, 9));
        $this->assertSame(0, $d->between(-9, -1));
    }

    #[TestDox('Journée vide')]
    public function test_journee_vide(): void
    {
        $d = new Dashboard([]);
        $this->assertSame(0, $d->between(0, 10));
        $this->expectException(InvalidArgumentException::class);
        $d->busiestWindow(1);
    }

    #[TestDox('Fenêtre impossible')]
    public function test_fenetre_impossible(): void
    {
        $d = new Dashboard([1, 2, 3]);
        foreach ([0, -1, 4] as $length) {
            try {
                $d->busiestWindow($length);
                $this->fail("Une fenêtre de $length minutes devrait être refusée.");
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }

    #[TestDox('À égalité, la fenêtre la plus tôt ; une journée sans événement commence à 0')]
    public function test_egalite(): void
    {
        $this->assertSame(1, (new Dashboard([0, 4, 0, 0, 4, 0]))->busiestWindow(1));
        $this->assertSame(0, (new Dashboard([0, 0, 0]))->busiestWindow(2));
        $this->assertSame(3, (new Dashboard([1, 1, 1, 9, 0]))->busiestWindow(1));
    }

    #[TestDox('Comparaison avec un comptage direct, sur des journées tirées au hasard')]
    public function test_aleatoire(): void
    {
        mt_srand(51);
        for ($round = 0; $round < 100; $round++) {
            $events = [];
            for ($i = 0, $n = mt_rand(1, 30); $i < $n; $i++) {
                $events[] = mt_rand(0, 9);
            }
            $d = new Dashboard($events);
            $from = mt_rand(-3, $n + 2);
            $to = mt_rand(-3, $n + 2);
            $expected = 0;
            for ($m = max($from, 0); $m <= min($to, $n - 1); $m++) {
                $expected += $events[$m];
            }
            $this->assertSame($expected, $d->between($from, $to), json_encode([$events, $from, $to]));
            $length = mt_rand(1, $n);
            $best = 0;
            $bestSum = -1;
            for ($s = 0; $s + $length <= $n; $s++) {
                $sum = array_sum(array_slice($events, $s, $length));
                if ($sum > $bestSum) {
                    [$best, $bestSum] = [$s, $sum];
                }
            }
            $this->assertSame($best, $d->busiestWindow($length), json_encode([$events, $length]));
        }
    }

    #[TestDox('100 000 minutes, 100 000 questions et des fenêtres longues, en une ou deux secondes')]
    public function test_volume(): void
    {
        mt_srand(52);
        $events = [];
        for ($i = 0; $i < 100_000; $i++) {
            $events[] = mt_rand(0, 50);
        }
        $start = hrtime(true);
        $d = new Dashboard($events);
        $sum = 0;
        for ($q = 0; $q < 100_000; $q++) {
            $sum += $d->between(($q * 7919) % 100_000, 99_999 - ($q * 104729) % 50_000);
        }
        $d->busiestWindow(50_000);
        $d->busiestWindow(1_000);
        $ms = (hrtime(true) - $start) / 1e6;
        $this->assertGreaterThan(0, $sum);
        $this->assertLessThan(2500, $ms, sprintf('%d ms : chaque question ne devrait coûter que deux lectures.', $ms));
    }
}
