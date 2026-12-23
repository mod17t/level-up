<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class FineReportRulesTest extends TestCase
{
    private static function names(array $rows): array
    {
        return array_column($rows, 'driver');
    }

    #[TestDox('Un conducteur dont toutes les amendes sont payées reste dans le relevé')]
    public function test_tout_paye(): void
    {
        $db = fineDb([['Anna', 'Lille', 1], ['Yann', 'Lille', 1]], [['Anna', 3000, '2025-01-10'], ['Anna', 1500, '2025-02-11'], ['Yann', 700, null]]);
        $this->assertSame(
            [['driver' => 'Yann', 'unpaid' => 1, 'total' => 700], ['driver' => 'Anna', 'unpaid' => 0, 'total' => 0]],
            FineReport::unpaidByDriver($db, 'Lille', 0, 'total'),
            'Un conducteur qui a tout payé doit apparaître avec 0 amende et 0 centime : où se trouve le filtre sur paid_at ?',
        );
    }

    #[TestDox('Un conducteur sans aucune amende compte zéro amende')]
    public function test_sans_amende(): void
    {
        $rows = FineReport::unpaidByDriver(fineDb([['Lou', 'Brest', 1]], []), 'Brest', 0, 'name');
        $this->assertSame([['driver' => 'Lou', 'unpaid' => 0, 'total' => 0]], $rows, 'Sans amende, le nombre et le total valent 0, pas 1 ni NULL.');
    }

    #[TestDox('Inactifs, autres agences et amendes sans conducteur sont écartés')]
    public function test_perimetre(): void
    {
        $db = fineDb(
            [['Zoé', 'Metz', 1], ['Paul', 'Metz', 0], ['Omar', 'Nancy', 1]],
            [['Zoé', 1000, null], ['Paul', 50000, null], ['Omar', 90000, null], [null, 70000, null]],
        );
        $this->assertSame([['driver' => 'Zoé', 'unpaid' => 1, 'total' => 1000]], FineReport::unpaidByDriver($db, 'Metz', 0, 'total'), 'Seuls les conducteurs actifs de l’agence demandée comptent, avec leurs propres amendes.');
    }

    #[TestDox('Le montant minimal est inclus et porte sur le total')]
    public function test_minimum(): void
    {
        $db = fineDb(
            [['Ali', 'Pau', 1], ['Bea', 'Pau', 1], ['Cyr', 'Pau', 1]],
            [['Ali', 2000, null], ['Ali', 3000, null], ['Bea', 4999, null], ['Cyr', 9000, '2025-05-05']],
        );
        $this->assertSame(['Ali'], self::names(FineReport::unpaidByDriver($db, 'Pau', 5000, 'total')), 'Le seuil porte sur le total de chaque conducteur, et un total égal au seuil est gardé.');
        $this->assertSame(['Ali', 'Bea'], self::names(FineReport::unpaidByDriver($db, 'Pau', 1, 'total')), 'Un conducteur qui ne doit rien n’atteint pas un seuil strictement positif.');
    }

    #[TestDox('Tri par montant, égalités départagées par nom')]
    public function test_tri_total(): void
    {
        $db = fineDb(
            [['Noé', 'Caen', 1], ['Ada', 'Caen', 1], ['Max', 'Caen', 1], ['Eva', 'Caen', 1]],
            [['Noé', 3000, null], ['Ada', 3000, null], ['Max', 9000, null]],
        );
        $this->assertSame(['Max', 'Ada', 'Noé', 'Eva'], self::names(FineReport::unpaidByDriver($db, 'Caen', 0, 'total')), 'Du plus endetté au moins endetté ; à total égal, ordre alphabétique.');
    }

    #[TestDox('Tri par nom')]
    public function test_tri_nom(): void
    {
        $this->assertSame(['Bruno', 'Inès'], self::names(FineReport::unpaidByDriver(lyonDb(), 'Lyon', 0, 'name')), 'Le tri par nom suit l’ordre alphabétique, quel que soit le montant.');
    }

    #[TestDox("Une agence avec une apostrophe est cherchée telle quelle")]
    public function test_apostrophe(): void
    {
        $db = fineDb([["Jo", "L'Isle", 1], ['Al', 'Lisle', 1]], [['Jo', 1200, null]]);
        $this->assertSame([['driver' => 'Jo', 'unpaid' => 1, 'total' => 1200]], FineReport::unpaidByDriver($db, "L'Isle", 0, 'total'), 'Un nom d’agence qui contient une apostrophe doit fonctionner sans erreur SQL.');
    }

    #[TestDox('Des entiers PHP, même pour de gros montants')]
    public function test_types(): void
    {
        $rows = FineReport::unpaidByDriver(fineDb([['Ugo', 'Dax', 1]], [['Ugo', 2_000_000_000, null], ['Ugo', 2_000_000_000, null]]), 'Dax', 0, 'total');
        $this->assertSame([['driver' => 'Ugo', 'unpaid' => 2, 'total' => 4_000_000_000]], $rows, 'Le nombre et le total doivent être des entiers PHP, pas des chaînes.');
    }

    #[TestDox('Tri inconnu et seuil négatif refusés')]
    public function test_refus(): void
    {
        foreach ([fn () => FineReport::unpaidByDriver(lyonDb(), 'Lyon', -1, 'total'), fn () => FineReport::unpaidByDriver(lyonDb(), 'Lyon', 0, 'd.name; DROP TABLE fines'), fn () => FineReport::unpaidByDriver(lyonDb(), 'Lyon', 0, 'TOTAL')] as $appel) {
            try {
                $appel();
                $this->fail('Un seuil négatif ou un tri hors de la liste prévue doit lever une InvalidArgumentException.');
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }
}
