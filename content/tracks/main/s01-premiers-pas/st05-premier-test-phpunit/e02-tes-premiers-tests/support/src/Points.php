<?php

declare(strict_types=1);

final class Points
{
    /** 3 points pour une victoire, 1 pour un nul (y compris 0-0), 0 pour une défaite. */
    public static function forMatch(int $scored, int $conceded): int
    {
        if ($scored > $conceded) {
            return 3;
        }
        if ($scored === $conceded) {
            return 1;
        }
        return 0;
    }

    /**
     * Total d'une équipe sur tous ses matchs.
     *
     * @param list<array{0: int, 1: int}> $scores couples [buts marqués, buts encaissés]
     */
    public static function total(array $scores): int
    {
        $total = 0;
        foreach ($scores as [$scored, $conceded]) {
            $total += self::forMatch($scored, $conceded);
        }
        return $total;
    }
}
