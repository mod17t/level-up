<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RepartitionFrontieresTest extends TestCase
{
    #[TestDox('Poules exactement pleines')]
    public function test_pleines(): void
    {
        $this->assertSame(3, Repartition::poules(12, 4), 'Cas où les équipes remplissent exactement toutes les poules : aucune poule de plus n’est nécessaire.');
        $this->assertSame(4, Repartition::derniere(12, 4), 'Quand tout tombe juste, la dernière poule est pleine.');
    }

    #[TestDox('Moins d’équipes que la taille d’une poule')]
    public function test_une_poule(): void
    {
        $this->assertSame(1, Repartition::poules(3, 8), 'Cas où il y a moins d’équipes que de places dans une poule.');
        $this->assertSame(3, Repartition::derniere(3, 8), 'Cas d’une poule unique et incomplète : la dernière poule est aussi la première.');
        $this->assertSame(1, Repartition::poules(1, 1), 'Cas d’une seule équipe, avec des poules d’une seule place.');
    }

    #[TestDox('Aucune équipe')]
    public function test_aucune(): void
    {
        $this->assertSame(0, Repartition::poules(0, 5), 'Sans équipe, aucune poule.');
        $this->assertSame(0, Repartition::derniere(0, 5), 'Sans équipe, la dernière poule est vide.');
    }

    #[TestDox('Grands nombres')]
    public function test_grands(): void
    {
        $this->assertSame(1_000_000_001, Repartition::poules(1_000_000_000_001, 1000), 'Un reste d’une seule équipe demande une poule de plus.');
        $this->assertSame(1, Repartition::derniere(1_000_000_000_001, 1000), 'La dernière poule ne contient que l’équipe en trop.');
    }

    #[TestDox('Dernier terrain et terrain unique')]
    public function test_terrains(): void
    {
        $this->assertSame(5, Repartition::terrain(10, 5), 'Le match 10 sur 5 terrains tombe sur le dernier terrain, pas sur un terrain 0.');
        $this->assertSame(1, Repartition::terrain(11, 5), 'Après le dernier terrain, on revient au premier.');
        $this->assertSame(1, Repartition::terrain(7, 1), 'Avec un seul terrain, tous les matchs y ont lieu.');
        $this->assertSame(4, Repartition::terrain(4, 10), 'Avec plus de terrains que de matchs, chaque match a le sien.');
    }

    #[TestDox('Valeurs impossibles refusées')]
    public function test_refus(): void
    {
        foreach ([fn () => Repartition::poules(5, 0), fn () => Repartition::poules(-1, 4), fn () => Repartition::derniere(5, 0), fn () => Repartition::derniere(-1, 4), fn () => Repartition::terrain(0, 3), fn () => Repartition::terrain(4, 0)] as $appel) {
            try {
                $appel();
                $this->fail('Une taille, un nombre de terrains ou un numéro de match impossible doit lever une InvalidArgumentException.');
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }
}
