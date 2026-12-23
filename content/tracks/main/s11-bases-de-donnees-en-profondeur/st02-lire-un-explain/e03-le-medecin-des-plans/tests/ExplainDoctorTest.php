<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ExplainDoctorTest extends TestCase
{
    /** @return array<string, mixed> */
    public static function row(string $table, string $type, ?string $possible, ?string $key, int|string $rows, ?string $extra, string $selectType = 'SIMPLE'): array
    {
        return ['id' => 1, 'select_type' => $selectType, 'table' => $table, 'type' => $type,
            'possible_keys' => $possible, 'key' => $key, 'rows' => $rows, 'Extra' => $extra];
    }

    #[TestDox('Le rapport de quarante secondes')]
    public function test_rapport(): void
    {
        $plan = [
            self::row('t', 'ALL', 'idx_started_at', null, 412000, 'Using where; Using filesort', 'PRIMARY'),
            self::row('f', 'ref', 'idx_vehicle_date', 'idx_vehicle_date', 300, 'Using where', 'DEPENDENT SUBQUERY'),
        ];
        $this->assertSame(
            ['parcours-complet:t', 'index-non-utilise:t', 'tri-externe:t', 'sous-requete-dependante:f'],
            ExplainDoctor::diagnose($plan),
        );
    }

    #[TestDox('Un plan sain : aucun signal')]
    public function test_sain(): void
    {
        $plan = [
            self::row('t', 'range', 'idx_started_at', 'idx_started_at', 900, 'Using index condition'),
            self::row('v', 'eq_ref', 'PRIMARY', 'PRIMARY', 1, null),
        ];
        $this->assertSame([], ExplainDoctor::diagnose($plan));
    }
}
