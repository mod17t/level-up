<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class CroissanceExacteTest extends TestCase
{
    #[TestDox('Objectif déjà atteint')]
    public function test_deja(): void
    {
        $this->assertSame(0, Croissance::jours(5, 5), 'Un objectif égal au départ est atteint dès le premier jour.');
        $this->assertSame(0, Croissance::jours(500, 20), 'Un objectif plus petit que le départ est déjà atteint.');
    }

    #[TestDox('Juste au-dessus d’une puissance de 2')]
    public function test_frontiere(): void
    {
        $this->assertSame(10, Croissance::jours(1, 1024), 'Un objectif égal à une puissance de 2 exactement : le jour où on l’atteint pile compte.');
        $this->assertSame(11, Croissance::jours(1, 1025), 'Un objectif qui dépasse une puissance de 2 d’un seul inscrit.');
        $this->assertSame(51, Croissance::jours(1, 2 ** 50 + 1), 'Un objectif qui dépasse d’un seul inscrit une très grande puissance de 2.');
    }

    #[TestDox('Un objectif d’un milliard de milliards')]
    public function test_grand_objectif(): void
    {
        $this->assertSame(60, Croissance::jours(1, 1_000_000_000_000_000_000), 'Un objectif d’un milliard de milliards : le calcul doit rester exact avec de très grands entiers.');
        $this->assertSame(30, Croissance::jours(999_999_999, 999_999_999 * 1_000_000_000), 'Un départ et un objectif tous deux très grands : seul le rapport entre les deux compte.');
    }

    #[TestDox('Départ impossible refusé')]
    public function test_depart(): void
    {
        $this->expectException(InvalidArgumentException::class);
        Croissance::jours(0, 100);
    }

    #[TestDox('Petites grilles')]
    public function test_petites(): void
    {
        $this->assertSame(0, Croissance::cote(0), 'Sans joueur, pas de grille.');
        $this->assertSame(1, Croissance::cote(1), 'Un joueur tient sur une grille 1 × 1.');
        $this->assertSame(2, Croissance::cote(2), 'Deux joueurs demandent une grille 2 × 2.');
        $this->assertSame(10, Croissance::cote(100), 'Un carré parfait tombe juste.');
        $this->assertSame(11, Croissance::cote(101), 'Un joueur de plus qu’un carré parfait demande un côté de plus.');
    }

    #[TestDox('Très grandes grilles, au joueur près')]
    public function test_grandes(): void
    {
        $this->assertSame(999_999_999, Croissance::cote(999_999_999 * 999_999_999), 'Un très grand carré parfait garde un côté exact.');
        $this->assertSame(1_000_000_000, Croissance::cote(999_999_999 * 999_999_999 + 1), 'Un seul joueur de plus qu’un grand carré parfait demande un côté de plus, même quand sqrt ne voit pas la différence.');
        $this->assertSame(987_654_322, Croissance::cote(987_654_321 * 987_654_321 + 1), 'La racine doit être corrigée avec des entiers exacts.');
        $this->assertSame(1_000_000_000, Croissance::cote(1_000_000_000_000_000_000), '10¹⁸ est le carré exact d’un milliard.');
        $this->assertSame(123_456_789, Croissance::cote(123_456_789 * 123_456_789 - 1), 'Un joueur de moins qu’un carré parfait garde le même côté.');
    }

    #[TestDox('Nombre de joueurs négatif refusé')]
    public function test_negatif(): void
    {
        $this->expectException(InvalidArgumentException::class);
        Croissance::cote(-4);
    }
}
