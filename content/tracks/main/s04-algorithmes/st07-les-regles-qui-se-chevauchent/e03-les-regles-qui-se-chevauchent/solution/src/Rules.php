<?php

declare(strict_types=1);

final class Rules
{
    /**
     * @param list<array{id: string, start: int, end: int}> $rules plages [start, end) en minutes depuis minuit
     * @return list<string> identifiants des règles qui en chevauchent au moins une autre, triés
     */
    public static function overlapping(array $rules): array
    {
        usort($rules, fn (array $a, array $b): int => $a['start'] <=> $b['start']);

        $conflicts = [];
        $group = [];          // règles du groupe en cours : chacune touche le groupe par chevauchement
        $groupEnd = PHP_INT_MIN;
        foreach ($rules as $rule) {
            if ($rule['start'] >= $groupEnd) {
                // Plus rien de déjà vu ne court encore : le groupe précédent est clos.
                if (count($group) > 1) {
                    array_push($conflicts, ...$group);
                }
                $group = [];
            }
            $group[] = $rule['id'];
            $groupEnd = max($groupEnd, $rule['end']);
        }
        if (count($group) > 1) {
            array_push($conflicts, ...$group);
        }

        sort($conflicts, SORT_STRING);
        return $conflicts;
    }
}
