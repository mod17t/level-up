<?php

declare(strict_types=1);

final class VehicleSearch
{
    /** @return list<string> */
    public static function byPlatePrefix(PDO $db, string $prefix): array
    {
        if ($prefix === '') {
            return [];
        }
        // « ! » échappe les jokers : la saisie est cherchée telle quelle.
        $pattern = str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $prefix) . '%';
        $stmt = $db->prepare(
            "SELECT plate FROM vehicles WHERE status = 'active' AND plate LIKE :pattern ESCAPE '!' ORDER BY plate"
        );
        $stmt->execute(['pattern' => $pattern]);

        return $stmt->fetchAll(PDO::FETCH_COLUMN);
    }
}
