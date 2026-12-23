<?php

declare(strict_types=1);

final class Revision
{
    public static function prochaine(int $km, int $intervalle): int
    {
        if ($km < 0 || $intervalle < 1) {
            throw new InvalidArgumentException('Kilométrage négatif ou intervalle nul.');
        }
        // Le multiple strictement supérieur : le quotient entier, plus un.
        return (intdiv($km, $intervalle) + 1) * $intervalle;
    }

    public static function joursAvant(int $km, int $kmParJour, int $intervalle): int
    {
        if ($kmParJour < 1) {
            throw new InvalidArgumentException('Le kilométrage quotidien est au moins 1.');
        }
        $reste = self::prochaine($km, $intervalle) - $km;
        // Le plus petit d tel que d × kmParJour ≥ reste : la division arrondie vers le haut.
        return intdiv($reste + $kmParJour - 1, $kmParJour);
    }
}
