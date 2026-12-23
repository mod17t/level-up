<?php

declare(strict_types=1);

final class FineReport
{
    /**
     * Amendes non payées des conducteurs actifs d'une agence.
     *
     * @return list<array{driver: string, unpaid: int, total: int}>
     */
    public static function unpaidByDriver(PDO $db, string $agency, int $minTotal, string $sort): array
    {
        return [];
    }
}
