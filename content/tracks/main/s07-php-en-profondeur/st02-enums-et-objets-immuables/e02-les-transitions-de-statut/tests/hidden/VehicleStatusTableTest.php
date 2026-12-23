<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class VehicleStatusTableTest extends TestCase
{
    /** @return array<string, array{VehicleStatus, VehicleStatus, bool}> */
    private static function table(): array
    {
        $rows = [];
        $allowed = ['active>repair', 'active>retired', 'repair>active', 'repair>retired'];
        foreach (VehicleStatus::cases() as $from) {
            foreach (VehicleStatus::cases() as $to) {
                $rows["{$from->value} vers {$to->value}"] = [$from, $to, in_array("{$from->value}>{$to->value}", $allowed, true)];
            }
        }
        return $rows;
    }

    #[TestDox('Toute la table des transitions est respectée')]
    public function test_table(): void
    {
        $misjudged = 0;
        foreach (self::table() as [$from, $to, $expected]) {
            if ($from->canTransitionTo($to) !== $expected) {
                $misjudged++;
            }
        }
        $this->assertSame(0, $misjudged, 'Des transitions sont mal jugées : reprends le tableau de l\'énoncé case par case.');
    }

    #[TestDox('Les trois codes, en minuscules ou entourés d\'espaces')]
    public function test_codes_souples(): void
    {
        $this->assertSame(VehicleStatus::Active, VehicleStatus::fromLegacy('a'));
        $this->assertSame(VehicleStatus::InRepair, VehicleStatus::fromLegacy(' r '));
        $this->assertSame(VehicleStatus::Retired, VehicleStatus::fromLegacy("X\n"));
    }

    #[TestDox('Un code inconnu est refusé')]
    public function test_code_inconnu(): void
    {
        $accepted = [];
        foreach (['vide' => '', 'inconnu' => 'Z', 'valeur moderne' => 'active', 'deux lettres' => 'AR'] as $case => $code) {
            try {
                VehicleStatus::fromLegacy($code);
                $accepted[] = $case;
            } catch (InvalidArgumentException) {
            }
        }
        $this->assertSame([], $accepted, 'Ces codes auraient dû lever une InvalidArgumentException.');
    }

    #[TestDox('Les libellés n\'ont pas changé')]
    public function test_libelles(): void
    {
        $this->assertSame(['En service', 'En réparation', 'Retiré'], array_map(fn (VehicleStatus $s) => $s->label(), VehicleStatus::cases()));
    }
}
