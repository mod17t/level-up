<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RulesEdgeCasesTest extends TestCase
{
    #[TestDox('Aucune règle, ou une seule')]
    public function test_aucune_ou_une_regle(): void
    {
        $this->assertSame([], Rules::overlapping([]), 'Sans règle, aucun conflit.');
        $this->assertSame([], Rules::overlapping([['id' => 'X', 'start' => 0, 'end' => 1440]]), 'Une règle seule ne chevauche rien.');
    }

    #[TestDox('Une règle couvre toute la journée')]
    public function test_regle_toute_la_journee(): void
    {
        $this->assertSame(['D', 'M', 'N', 'S'], Rules::overlapping([
            ['id' => 'M', 'start' => 480, 'end' => 540],
            ['id' => 'D', 'start' => 0, 'end' => 1440],
            ['id' => 'S', 'start' => 1000, 'end' => 1100],
            ['id' => 'N', 'start' => 1200, 'end' => 1300],
        ]), 'Une règle longue chevauche des règles éloignées dans l\'ordre de tri.');
    }

    #[TestDox('Deux règles identiques')]
    public function test_regles_identiques(): void
    {
        $this->assertSame(['P', 'Q'], Rules::overlapping([
            ['id' => 'Q', 'start' => 300, 'end' => 360],
            ['id' => 'P', 'start' => 300, 'end' => 360],
        ]), 'Deux règles identiques se chevauchent.');
    }

    #[TestDox('Des règles qui se touchent en chaîne')]
    public function test_regles_qui_se_touchent(): void
    {
        $rules = [];
        for ($h = 0; $h < 24; $h++) {
            $rules[] = ['id' => sprintf('H%02d', $h), 'start' => 60 * $h, 'end' => 60 * ($h + 1)];
        }
        $this->assertSame([], Rules::overlapping($rules), 'Des règles qui se suivent sans se chevaucher ne sont pas des conflits.');
    }

    #[TestDox('50 000 règles en moins de deux secondes')]
    public function test_cinquante_mille_regles(): void
    {
        $rules = [];
        for ($i = 0; $i < 50_000; $i++) {
            // Plages de 10 minutes qui se touchent ; une sur mille déborde sur la suivante.
            $start = ($i * 7) % 50_000 * 10;
            $rules[] = ['id' => sprintf('R%05d', $i), 'start' => $start, 'end' => $start + ($i % 1000 === 0 ? 15 : 10)];
        }
        $t = hrtime(true);
        $result = Rules::overlapping($rules);
        $ms = (hrtime(true) - $t) / 1e6;
        $this->assertCount(100, $result, 'Le nombre de règles en conflit est faux.');
        $this->assertLessThan(2000, $ms, sprintf('50 000 règles vérifiées en %d ms : trop lent pour l\'installateur.', $ms));
    }
}
