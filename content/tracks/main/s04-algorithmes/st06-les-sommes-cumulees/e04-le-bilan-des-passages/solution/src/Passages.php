<?php

declare(strict_types=1);

final class Passages
{
    /**
     * @param list<int> $net bilan des passages de chaque minute (entrées - sorties)
     * @return int nombre de plages de minutes consécutives dont le bilan total vaut exactement $k
     */
    public static function countRanges(array $net, int $k): int
    {
        // $seen[$p] : combien de préfixes déjà parcourus valent $p. Le préfixe vide (0) est compté d'avance.
        $seen = [0 => 1];
        $prefix = 0;
        $ranges = 0;
        foreach ($net as $value) {
            $prefix += $value;
            $ranges += $seen[$prefix - $k] ?? 0;
            $seen[$prefix] = ($seen[$prefix] ?? 0) + 1;
        }
        return $ranges;
    }
}
