<?php

declare(strict_types=1);

final class Chiffres
{
    /** Nombre de chiffres de $n en base 10. */
    public static function decimaux(int $n): int
    {
        return self::dansLaBase($n, 10);
    }

    /** Nombre de chiffres de $n en base 2. */
    public static function bits(int $n): int
    {
        return self::dansLaBase($n, 2);
    }

    private static function dansLaBase(int $n, int $base): int
    {
        if ($n < 0) {
            throw new InvalidArgumentException('Seuls les entiers positifs ou nuls sont affichés.');
        }
        // Chaque division entière retire un chiffre ; le dernier chiffre reste.
        $chiffres = 1;
        while ($n >= $base) {
            $n = intdiv($n, $base);
            $chiffres++;
        }
        return $chiffres;
    }
}
