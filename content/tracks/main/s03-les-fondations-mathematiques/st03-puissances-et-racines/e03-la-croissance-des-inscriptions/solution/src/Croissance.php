<?php

declare(strict_types=1);

final class Croissance
{
    /** Jours nécessaires pour que $depart, doublé chaque jour, atteigne $objectif. */
    public static function jours(int $depart, int $objectif): int
    {
        if ($depart < 1) {
            throw new InvalidArgumentException('Il faut au moins une inscription au départ.');
        }
        $inscrits = $depart;
        $jours = 0;
        while ($inscrits < $objectif) {
            $inscrits *= 2;
            $jours++;
        }
        return $jours;
    }

    /** Plus petit entier c tel que c × c ≥ $joueurs. */
    public static function cote(int $joueurs): int
    {
        if ($joueurs < 0) {
            throw new InvalidArgumentException('Le nombre de joueurs ne peut pas être négatif.');
        }
        // Une première estimation, peut-être fausse d'une unité, corrigée avec des entiers exacts.
        $c = (int) sqrt($joueurs);
        while ($c * $c < $joueurs) {
            $c++;
        }
        while ($c > 0 && ($c - 1) * ($c - 1) >= $joueurs) {
            $c--;
        }
        return $c;
    }
}
