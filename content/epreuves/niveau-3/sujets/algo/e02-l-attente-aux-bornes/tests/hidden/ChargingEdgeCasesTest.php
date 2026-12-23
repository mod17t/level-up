<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ChargingEdgeCasesTest extends TestCase
{
    private static function slow(array $vehicles, int $stations): int
    {
        usort($vehicles, fn (array $a, array $b): int => $a[0] <=> $b[0]);
        $free = array_fill(0, $stations, 0);
        $wait = 0;
        foreach ($vehicles as [$arrival, $duration]) {
            $best = 0;
            foreach ($free as $i => $at) {
                if ($at < $free[$best]) {
                    $best = $i;
                }
            }
            $start = max($arrival, $free[$best]);
            $wait += $start - $arrival;
            $free[$best] = $start + $duration;
        }
        return $wait;
    }

    #[TestDox('Aucun véhicule, ou assez de bornes pour tous')]
    public function test_sans_attente(): void
    {
        $this->assertSame(0, Charging::totalWait([], 3), 'Sans véhicule, aucune attente.');
        $this->assertSame(0, Charging::totalWait([[0, 50], [1, 50], [2, 50]], 3), 'Avec une borne par véhicule, personne n\'attend.');
    }

    #[TestDox('Une borne libérée à la minute d\'arrivée')]
    public function test_meme_minute(): void
    {
        $this->assertSame(0, Charging::totalWait([[0, 10], [10, 5]], 1), 'Une borne libérée à la minute d\'arrivée sert sans attente.');
    }

    #[TestDox('Des véhicules dans le désordre')]
    public function test_desordre(): void
    {
        $this->assertSame(5, Charging::totalWait([[10, 20], [0, 30], [5, 10]], 2), 'Les véhicules sont servis dans l\'ordre d\'arrivée, pas dans l\'ordre de la liste.');
        $this->assertSame(31, Charging::totalWait([[20, 5], [0, 25], [3, 4]], 1), 'Les véhicules sont servis dans l\'ordre d\'arrivée, pas dans l\'ordre de la liste.');
    }

    #[TestDox('Des arrivées à la même minute : l\'ordre de la liste')]
    public function test_egalite(): void
    {
        $this->assertSame(10, Charging::totalWait([[0, 10], [0, 1]], 1), 'À arrivée égale, le premier de la liste passe d\'abord.');
        $this->assertSame(1, Charging::totalWait([[0, 1], [0, 10]], 1), 'À arrivée égale, le premier de la liste passe d\'abord.');
    }

    #[TestDox('La première borne qui se libère')]
    public function test_premiere_liberee(): void
    {
        $this->assertSame(2, Charging::totalWait([[0, 100], [0, 3], [1, 50]], 2), 'Le véhicule qui attend prend la première borne qui se libère.');
    }

    #[TestDox('Comparaison avec une simulation borne par borne')]
    public function test_comparaison(): void
    {
        mt_srand(3);
        for ($k = 0; $k < 200; $k++) {
            $vehicles = [];
            for ($i = 0, $n = mt_rand(0, 10); $i < $n; $i++) {
                $vehicles[] = [mt_rand(0, 20), mt_rand(1, 15)];
            }
            $stations = mt_rand(1, 4);
            $this->assertSame(self::slow($vehicles, $stations), Charging::totalWait($vehicles, $stations), sprintf('%d borne(s), véhicules %s', $stations, json_encode($vehicles)));
        }
    }

    #[TestDox('100 000 véhicules et 50 000 bornes')]
    public function test_volume(): void
    {
        $vehicles = [];
        for ($i = 99_999; $i >= 0; $i--) {
            $vehicles[] = [intdiv($i, 4), 20_000];
        }
        $t = hrtime(true);
        $result = Charging::totalWait($vehicles, 50_000);
        $ms = (hrtime(true) - $t) / 1e6;
        $this->assertSame(375_000_000, $result, 'Le résultat est faux.');
        $this->assertLessThan(2000, $ms, sprintf('100 000 véhicules en %d ms : trop lent.', $ms));
    }
}
