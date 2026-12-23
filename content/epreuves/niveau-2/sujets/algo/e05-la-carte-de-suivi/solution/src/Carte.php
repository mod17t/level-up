<?php

declare(strict_types=1);

final class Carte
{
    public static function tuiles(int $zoom): int
    {
        if ($zoom < 0 || $zoom > 31) {
            throw new InvalidArgumentException('Les niveaux de zoom vont de 0 à 31.');
        }
        // 2^zoom tuiles dans la largeur, autant dans la hauteur : 2^zoom × 2^zoom = 4^zoom.
        return 4 ** $zoom;
    }

    public static function zoomMinimal(int $largeur, int $precision): int
    {
        if ($largeur < 1 || $precision < 1) {
            throw new InvalidArgumentException('La largeur et la précision sont au moins de 1 mètre.');
        }
        // Le côté d'une tuile est ≤ précision dès que 2^zoom ≥ largeur / précision : on compte les doublements, en
        // entiers, jusqu'à atteindre la division arrondie vers le haut.
        $parts = intdiv($largeur + $precision - 1, $precision);
        $zoom = 0;
        while ((1 << $zoom) < $parts) {
            $zoom++;
        }
        return $zoom;
    }
}
