<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class Psr4MapRulesTest extends TestCase
{
    #[TestDox('Le préfixe le plus long gagne, quel que soit l\'ordre de déclaration')]
    public function test_plus_long(): void
    {
        $a = new Psr4Map(['Flotto\\' => 'src', 'Flotto\\Tests\\' => 'tests']);
        $b = new Psr4Map(['Flotto\\Tests\\' => 'tests', 'Flotto\\' => 'src']);
        foreach ([$a, $b] as $map) {
            $this->assertSame('tests/Fleet/VehicleTest.php', $map->pathFor('Flotto\\Tests\\Fleet\\VehicleTest'));
            $this->assertSame('src/Report.php', $map->pathFor('Flotto\\Report'));
        }
    }

    #[TestDox('Un nom pleinement qualifié (\\ en tête) désigne la même classe')]
    public function test_antislash(): void
    {
        $map = new Psr4Map(['Flotto\\' => 'src/']);
        $this->assertSame('src/Fleet/Vehicle.php', $map->pathFor('\\Flotto\\Fleet\\Vehicle'));
    }

    #[TestDox('Un préfixe ne correspond qu\'à un espace de noms entier')]
    public function test_espace_entier(): void
    {
        $map = new Psr4Map(['Flotto' => 'src']);
        $this->assertNull($map->pathFor('FlottoLegacy\\Report'));
        $this->assertSame('src/Report.php', $map->pathFor('Flotto\\Report'));
    }

    #[TestDox('Le préfixe seul ne désigne aucune classe')]
    public function test_prefixe_seul(): void
    {
        $map = new Psr4Map(['Flotto\\' => 'src']);
        $this->assertNull($map->pathFor('Flotto\\'));
    }

    #[TestDox('Sous-dossiers profonds et dossiers de vendor')]
    public function test_profond(): void
    {
        $map = new Psr4Map(['Acme\\Telemetry\\' => 'vendor/acme/telemetry/src']);
        $this->assertSame('vendor/acme/telemetry/src/Parser/Csv/Line.php', $map->pathFor('Acme\\Telemetry\\Parser\\Csv\\Line'));
    }

    #[TestDox('Une table vide ne trouve rien')]
    public function test_vide(): void
    {
        $this->assertNull((new Psr4Map([]))->pathFor('Flotto\\Report'));
    }
}
