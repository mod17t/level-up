<?php

declare(strict_types=1);

final class VehicleSearch
{
    /** @return list<string> */
    public static function byPlatePrefix(PDO $db, string $prefix): array
    {
        $sql = "SELECT plate FROM vehicles WHERE plate LIKE '" . $prefix . "%' AND status = 'active' ORDER BY plate";

        return $db->query($sql)->fetchAll(PDO::FETCH_COLUMN);
    }
}
