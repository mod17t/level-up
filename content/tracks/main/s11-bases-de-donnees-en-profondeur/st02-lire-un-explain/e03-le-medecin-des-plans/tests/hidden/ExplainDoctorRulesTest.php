<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ExplainDoctorRulesTest extends TestCase
{
    /** @return array<string, mixed> */
    private static function line(string $table, string $type, ?string $possible, ?string $key, int|string|null $rows, ?string $extra, string $selectType = 'SIMPLE'): array
    {
        return ['id' => 1, 'select_type' => $selectType, 'table' => $table, 'type' => $type,
            'possible_keys' => $possible, 'key' => $key, 'rows' => $rows, 'Extra' => $extra];
    }

    #[TestDox('Le seuil du parcours complet, rows en chaîne')]
    public function test_seuil(): void
    {
        $this->assertSame([], ExplainDoctor::diagnose([self::line('agencies', 'ALL', null, null, '999', null)]));
        $this->assertSame(['parcours-complet:trips'], ExplainDoctor::diagnose([self::line('trips', 'ALL', null, null, '1000', null)]));
        $this->assertSame([], ExplainDoctor::diagnose([self::line('trips', 'index', null, null, 50000, 'Using index')]));
        $this->assertSame([], ExplainDoctor::diagnose([self::line('trips', 'ALL', null, null, null, null)]));
    }

    #[TestDox('Index non utilisé : null et chaîne vide')]
    public function test_vides(): void
    {
        $this->assertSame(['index-non-utilise:v'], ExplainDoctor::diagnose([self::line('v', 'ALL', 'idx_plate', '', 10, null)]));
        $this->assertSame([], ExplainDoctor::diagnose([self::line('v', 'ALL', '', null, 10, null)]));
        $this->assertSame([], ExplainDoctor::diagnose([self::line('v', 'ref', 'idx_plate', 'idx_plate', 10, null)]));
    }

    #[TestDox('Les remarques d\'Extra sont des éléments entiers')]
    public function test_extra(): void
    {
        $this->assertSame(
            ['tri-externe:g', 'table-temporaire:g'],
            ExplainDoctor::diagnose([self::line('g', 'ref', 'idx_a', 'idx_a', 20, 'Using where;Using temporary ;  Using filesort')]),
        );
        $this->assertSame([], ExplainDoctor::diagnose([self::line('g', 'ref', 'idx_a', 'idx_a', 20, 'Using index condition; Using MRR')]));
        $this->assertSame([], ExplainDoctor::diagnose([self::line('g', 'ref', 'idx_a', 'idx_a', 20, 'Using index for group-by')]));
    }

    #[TestDox('Plusieurs lignes, plusieurs signaux, dans l\'ordre')]
    public function test_ordre(): void
    {
        $plan = [
            self::line('<derived2>', 'ALL', null, null, 5000, 'Using temporary; Using filesort', 'PRIMARY'),
            self::line('d', 'ALL', 'idx_agency', null, 1200, 'Using where; Using join buffer (hash join)'),
            self::line('x', 'ALL', 'PRIMARY', null, 2000, 'Using filesort', 'DEPENDENT SUBQUERY'),
        ];
        $this->assertSame([
            'parcours-complet:<derived2>', 'tri-externe:<derived2>', 'table-temporaire:<derived2>',
            'parcours-complet:d', 'index-non-utilise:d',
            'parcours-complet:x', 'index-non-utilise:x', 'sous-requete-dependante:x', 'tri-externe:x',
        ], ExplainDoctor::diagnose($plan));
    }

    #[TestDox('Un plan vide')]
    public function test_vide(): void
    {
        $this->assertSame([], ExplainDoctor::diagnose([]));
    }
}
