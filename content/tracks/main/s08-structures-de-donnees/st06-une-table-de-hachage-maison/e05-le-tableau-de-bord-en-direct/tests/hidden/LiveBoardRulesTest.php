<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class LiveBoardRulesTest extends TestCase
{
    #[TestDox('Bornes de la fenêtre : t - 299 dedans, t - 300 dehors')]
    public function test_bornes(): void
    {
        $board = new LiveBoard(300);
        $board->record('a', 0);
        $board->record('b', 1);
        $board->record('c', 300);
        $this->assertSame(0, $board->countFor('a'));
        $this->assertSame(1, $board->countFor('b'));
    }

    #[TestDox('Une caméra sortie de la fenêtre disparaît du classement')]
    public function test_disparait(): void
    {
        $board = new LiveBoard(10);
        $board->record('vieille', 0);
        $board->record('neuve', 50);
        $this->assertSame(['neuve'], $board->top(5));
    }

    #[TestDox('Égalités départagées par ordre alphabétique')]
    public function test_egalites(): void
    {
        $board = new LiveBoard(60);
        foreach (['zeta', 'alpha', 'mu', 'beta', 'mu'] as $c) {
            $board->record($c, 5);
        }
        $this->assertSame(['mu', 'alpha', 'beta'], $board->top(3));
        $this->assertSame(['mu', 'alpha', 'beta', 'zeta'], $board->top(10));
        $this->assertSame([], $board->top(0));
    }

    #[TestDox('Paramètres invalides refusés')]
    public function test_invalides(): void
    {
        $board = new LiveBoard(60);
        $board->record('a', 10);
        foreach ([fn () => new LiveBoard(0), fn () => $board->record('a', 9), fn () => $board->top(-1)] as $call) {
            try {
                $call();
                $this->fail('Appel invalide accepté');
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
        $this->assertSame(1, $board->countFor('a'));
    }

    #[TestDox('Noms numériques : ce sont des noms')]
    public function test_noms_numeriques(): void
    {
        $board = new LiveBoard(60);
        $board->record('42', 1);
        $board->record('7', 1);
        $board->record('42', 2);
        $this->assertSame(['42', '7'], $board->top(2));
    }

    #[TestDox('Un trou de plusieurs heures vide le classement')]
    public function test_trou(): void
    {
        $board = new LiveBoard(300);
        for ($i = 0; $i < 5000; $i++) {
            $board->record('cam-' . ($i % 50), intdiv($i, 10));
        }
        $board->record('seule', 100_000);
        $this->assertSame(['seule'], $board->top(10));
        $this->assertSame(0, $board->countFor('cam-1'));
    }

    #[TestDox('200 000 événements dans la fenêtre, 2 000 caméras, 300 classements : moins de 3 secondes')]
    public function test_volume(): void
    {
        $board = new LiveBoard(1_000_000);
        $start = microtime(true);
        for ($i = 0; $i < 200_000; $i++) {
            $board->record('cam-' . (($i * 7) % 2000), intdiv($i, 100));
            if ($i % 1000 === 0) {
                $board->top(10);
            }
        }
        $top = $board->top(3);
        $this->assertLessThan(3.0, microtime(true) - $start);
        $this->assertSame(100, $board->countFor('cam-0'));
        $this->assertSame(['cam-0', 'cam-1', 'cam-10'], $top);
    }

    #[TestDox('Une grande fenêtre qui glisse, avec un classement affiché souvent : record et top restent rapides')]
    public function test_grande_fenetre_qui_glisse(): void
    {
        $board = new LiveBoard(100_000);
        $start = microtime(true);
        for ($i = 0; $i < 300_000; $i++) {
            $board->record('cam-' . ($i % 100), intdiv($i, 2));
            if ($i % 150 === 0) {
                $board->top(10);
            }
        }
        $this->assertLessThan(1.0, microtime(true) - $start);
        $this->assertSame(2000, $board->countFor('cam-0'));
        $this->assertSame(['cam-0', 'cam-1', 'cam-10'], $board->top(3));
    }

    #[TestDox('Une fenêtre courte sur un long flux garde un petit nombre d\'événements')]
    public function test_fenetre_courte_long_flux(): void
    {
        $board = new LiveBoard(5);
        $start = microtime(true);
        for ($i = 0; $i < 200_000; $i++) {
            $board->record('cam-' . ($i % 3), $i);
        }
        $this->assertLessThan(2.0, microtime(true) - $start);
        $this->assertSame(['cam-0', 'cam-1', 'cam-2'], $board->top(3));
        $this->assertSame(5, $board->countFor('cam-0') + $board->countFor('cam-1') + $board->countFor('cam-2'));
    }
}
