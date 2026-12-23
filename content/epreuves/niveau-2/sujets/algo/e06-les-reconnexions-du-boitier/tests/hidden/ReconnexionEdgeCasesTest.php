<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ReconnexionEdgeCasesTest extends TestCase
{
    #[TestDox('Le premier échec et aucun échec')]
    public function test_debut(): void
    {
        $this->assertSame(5, Reconnexion::attente(5, 100, 1), 'Après le premier échec, on attend la première attente.');
        $this->assertSame(0, Reconnexion::attenteTotale(5, 100, 0), 'Sans échec, aucune attente.');
        $this->assertSame(5, Reconnexion::attenteTotale(5, 100, 1), 'Un seul échec, une seule attente.');
    }

    #[TestDox('Une attente qui tombe pile sur le plafond')]
    public function test_pile(): void
    {
        $this->assertSame(64, Reconnexion::attente(1, 64, 7), 'Une attente égale au plafond est permise.');
        $this->assertSame(64, Reconnexion::attente(1, 64, 8), 'Le plafond n\'est jamais dépassé.');
        $this->assertSame(127 + 64 * 3, Reconnexion::attenteTotale(1, 64, 10), 'Le total des attentes, plafond compris.');
    }

    #[TestDox('Un plafond qui n\'est pas une puissance de 2')]
    public function test_plafond_quelconque(): void
    {
        $this->assertSame(10, Reconnexion::attente(3, 10, 3), 'Une attente qui dépasserait le plafond vaut le plafond.');
        $this->assertSame(39, Reconnexion::attenteTotale(3, 10, 5), 'Le total des attentes, plafond compris.');
        $this->assertSame(21, Reconnexion::attenteTotale(7, 7, 3), 'Un plafond égal à la première attente.');
    }

    #[TestDox('Un boîtier oublié très longtemps')]
    public function test_volume(): void
    {
        $t = hrtime(true);
        $this->assertSame(3600, Reconnexion::attente(1, 3600, 1_000_000_000_000), 'Après de très nombreux échecs, l\'attente reste au plafond.');
        $this->assertSame(4095 + (1_000_000_000_000 - 12) * 3600, Reconnexion::attenteTotale(1, 3600, 1_000_000_000_000), 'Le total doit être exact.');
        $this->assertSame(1_048_575 + (2_000_000_000_000 - 20) * 1_000_000, Reconnexion::attenteTotale(1, 1_000_000, 2_000_000_000_000), 'Le total doit être exact.');
        $ms = (hrtime(true) - $t) / 1e6;
        $this->assertLessThan(500, $ms, sprintf('%d ms : la réponse doit être immédiate.', $ms));
    }

    #[TestDox('Les valeurs impossibles')]
    public function test_invalides(): void
    {
        foreach ([fn () => Reconnexion::attente(0, 10, 1), fn () => Reconnexion::attente(10, 5, 1), fn () => Reconnexion::attente(2, 60, 0), fn () => Reconnexion::attenteTotale(2, 60, -1), fn () => Reconnexion::attenteTotale(0, 60, 3)] as $i => $appel) {
            try {
                $appel();
                $this->fail("Le cas impossible n° {$i} doit lever une InvalidArgumentException.");
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }
}
