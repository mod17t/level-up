<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class VehicleSearchEdgeCasesTest extends TestCase
{
    #[TestDox('Une apostrophe dans la saisie ne casse pas la requête')]
    public function test_apostrophe(): void
    {
        $db = fleet([["O'B-1", 'active'], ['OB-2', 'active']]);
        $this->assertSame(["O'B-1"], VehicleSearch::byPlatePrefix($db, "O'B"), 'Une saisie qui contient une apostrophe doit être cherchée telle quelle, sans erreur SQL.');
    }

    #[TestDox('« % » est cherché tel quel, pas comme un joker')]
    public function test_pourcent(): void
    {
        $this->assertSame([], VehicleSearch::byPlatePrefix(sampleFleet(), '%'), 'Le caractère % tapé par l\'utilisateur ne doit pas tout faire correspondre.');
    }

    #[TestDox('« _ » est cherché tel quel, pas comme un joker')]
    public function test_souligne(): void
    {
        $this->assertSame([], VehicleSearch::byPlatePrefix(sampleFleet(), 'A_'), 'Le caractère _ tapé par l\'utilisateur ne doit pas remplacer une lettre.');
        $db = fleet([['A_-1', 'active'], ['AB-1', 'active']]);
        $this->assertSame(['A_-1'], VehicleSearch::byPlatePrefix($db, 'A_'), 'Une immatriculation qui contient vraiment un « _ » doit être trouvée, et elle seule.');
    }

    #[TestDox('Une saisie vide ne renvoie rien')]
    public function test_vide(): void
    {
        $this->assertSame([], VehicleSearch::byPlatePrefix(sampleFleet(), ''), 'Une saisie vide ne doit lister aucun véhicule.');
    }

    #[TestDox('Les véhicules vendus ou à l\'atelier ne sortent jamais')]
    public function test_statut(): void
    {
        $this->assertSame(['AB-123-CD', 'AB-145-EF'], VehicleSearch::byPlatePrefix(sampleFleet(), 'AB'), 'Seuls les véhicules en service sortent, dans l’ordre croissant.');
        $this->assertSame([], VehicleSearch::byPlatePrefix(sampleFleet(), 'GH'), 'Un véhicule à l’atelier ne doit pas sortir de la recherche.');
    }

    #[TestDox('Le caractère d\'échappement lui-même est cherché tel quel')]
    public function test_echappement(): void
    {
        $db = fleet([['!X-1', 'active'], ['X-2', 'active']]);
        $this->assertSame(['!X-1'], VehicleSearch::byPlatePrefix($db, '!X'), 'Le caractère choisi pour échapper doit lui-même être cherché tel quel.');
    }
}
