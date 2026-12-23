<?php

declare(strict_types=1);

final class Reconnexion
{
    public static function attente(int $premiere, int $plafond, int $echec): int
    {
        self::verifier($premiere, $plafond);
        if ($echec < 1) {
            throw new InvalidArgumentException('Les échecs sont numérotés à partir de 1.');
        }
        // On double au plus une vingtaine de fois avant d'atteindre le plafond : inutile de calculer 2^(echec - 1).
        $attente = $premiere;
        for ($i = 1; $i < $echec && $attente < $plafond; $i++) {
            $attente *= 2;
        }
        return min($attente, $plafond);
    }

    public static function attenteTotale(int $premiere, int $plafond, int $echecs): int
    {
        self::verifier($premiere, $plafond);
        if ($echecs < 0) {
            throw new InvalidArgumentException('Un nombre d\'échecs ne peut pas être négatif.');
        }
        // Les attentes qui doublent (une somme de puissances de 2, au plus une vingtaine de termes)…
        $total = 0;
        $attente = $premiere;
        $doublees = 0;
        while ($doublees < $echecs && $attente < $plafond) {
            $total += $attente;
            $attente *= 2;
            $doublees++;
        }
        // … puis toutes les autres valent le plafond : une multiplication, pas une boucle.
        return $total + ($echecs - $doublees) * $plafond;
    }

    private static function verifier(int $premiere, int $plafond): void
    {
        if ($premiere < 1 || $plafond < $premiere) {
            throw new InvalidArgumentException('Première attente d\'au moins 1 seconde, et plafond au moins égal.');
        }
    }
}
