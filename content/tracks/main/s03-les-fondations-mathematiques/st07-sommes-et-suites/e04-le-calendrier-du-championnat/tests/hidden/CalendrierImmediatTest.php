<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class CalendrierImmediatTest extends TestCase
{
    #[TestDox('Petits tournois')]
    public function test_petits(): void
    {
        $this->assertSame([0, 0, 1, 3, 6], array_map(fn (int $n) => Calendrier::matchsChampionnat($n, false), [0, 1, 2, 3, 4]), 'Zéro ou une équipe : aucun match ; deux équipes : un match.');
        $this->assertSame([0, 0, 2], array_map(fn (int $n) => Calendrier::matchsChampionnat($n, true), [0, 1, 2]), 'En aller-retour, deux équipes jouent deux matchs, une seule n’en joue aucun.');
        $this->assertSame([0, 0, 1, 2], array_map(fn (int $n) => Calendrier::matchsElimination($n), [0, 1, 2, 3]), 'Une seule équipe n’a aucun adversaire à éliminer.');
    }

    #[TestDox('Élimination avec exemptions')]
    public function test_exemptions(): void
    {
        $this->assertSame(49, Calendrier::matchsElimination(50), 'Les exemptions ne changent rien : chaque match élimine une équipe.');
        $this->assertSame(999_999, Calendrier::matchsElimination(1_000_000), 'Un million d’équipes, une seule ne perd jamais.');
    }

    #[TestDox('Primes : aucune victoire, hausse nulle, une victoire')]
    public function test_primes_simples(): void
    {
        $this->assertSame(0, Calendrier::primesCumulees(500, 300, 0), 'Sans victoire, aucune prime.');
        $this->assertSame(500, Calendrier::primesCumulees(500, 300, 1), 'Une victoire rapporte la première prime.');
        $this->assertSame(3500, Calendrier::primesCumulees(500, 0, 7), 'Sans hausse, toutes les primes sont égales.');
        $this->assertSame(55, Calendrier::primesCumulees(1, 1, 10), '1 + 2 + … + 10.');
        $this->assertSame(2000, Calendrier::primesCumulees(800, 300, 5) - Calendrier::primesCumulees(800, 300, 4), 'La cinquième prime vaut 800 + 4 × 300.');
    }

    #[TestDox('Deux milliards d’équipes, sans attendre')]
    public function test_enormes(): void
    {
        $this->assertSame(1_999_999_999_000_000_000, Calendrier::matchsChampionnat(2_000_000_000, false), 'Deux milliards d’équipes : la réponse doit venir d’une formule, pas d’une boucle.');
        $this->assertSame(3_999_999_998_000_000_000, Calendrier::matchsChampionnat(2_000_000_000, true), 'L’aller-retour double le championnat simple.');
        $this->assertSame(1_999_999_999, Calendrier::matchsElimination(2_000_000_000), 'Une élimination de deux milliards d’équipes.');
        $this->assertSame(2_000_000_001_000_000_000, Calendrier::primesCumulees(1, 1, 2_000_000_000), 'Deux milliards de primes de 1, 2, 3… centimes : la réponse doit venir d’une formule.');
    }

    #[TestDox('Nombres négatifs refusés')]
    public function test_refus(): void
    {
        foreach ([fn () => Calendrier::matchsChampionnat(-2, false), fn () => Calendrier::matchsElimination(-1), fn () => Calendrier::primesCumulees(500, 300, -3)] as $appel) {
            try {
                $appel();
                $this->fail('Un nombre d’équipes ou de victoires négatif doit lever une InvalidArgumentException.');
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }
}
