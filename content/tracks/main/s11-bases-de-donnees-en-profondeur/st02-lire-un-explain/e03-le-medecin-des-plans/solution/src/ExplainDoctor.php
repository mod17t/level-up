<?php

final class ExplainDoctor
{
    /**
     * @param list<array<string, mixed>> $rows
     * @return list<string>
     */
    public static function diagnose(array $rows): array
    {
        $findings = [];
        foreach ($rows as $row) {
            $table = (string) ($row['table'] ?? '');
            $extra = array_map('trim', explode(';', (string) ($row['Extra'] ?? '')));

            if (($row['type'] ?? null) === 'ALL' && (int) ($row['rows'] ?? 0) >= 1000) {
                $findings[] = "parcours-complet:$table";
            }
            if (!self::isEmpty($row['possible_keys'] ?? null) && self::isEmpty($row['key'] ?? null)) {
                $findings[] = "index-non-utilise:$table";
            }
            if (($row['select_type'] ?? null) === 'DEPENDENT SUBQUERY') {
                $findings[] = "sous-requete-dependante:$table";
            }
            if (in_array('Using filesort', $extra, true)) {
                $findings[] = "tri-externe:$table";
            }
            if (in_array('Using temporary', $extra, true)) {
                $findings[] = "table-temporaire:$table";
            }
        }
        return $findings;
    }

    private static function isEmpty(mixed $value): bool
    {
        return $value === null || $value === '';
    }
}
