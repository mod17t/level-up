<?php

declare(strict_types=1);

final class Elimination
{
    /** Nombre de tours : le plus petit k tel que 2^k ≥ $equipes. */
    public static function tours(int $equipes): int
    {
        self::exiger($equipes >= 1, 'Un tournoi compte au moins une équipe.');
        $tours = 0;
        $places = 1;
        while ($places < $equipes) {
            $places *= 2;
            $tours++;
        }
        return $tours;
    }

    /** Équipes exemptées du premier tour : les places vides du tableau. */
    public static function exempts(int $equipes): int
    {
        return 0;
    }

    /** Équipes en lice au début du tour $tour (de 1 au nombre de tours). */
    public static function enLice(int $equipes, int $tour): int
    {
        return 0;
    }

    private static function exiger(bool $condition, string $message): void
    {
        if (!$condition) {
            throw new InvalidArgumentException($message);
        }
    }
}
