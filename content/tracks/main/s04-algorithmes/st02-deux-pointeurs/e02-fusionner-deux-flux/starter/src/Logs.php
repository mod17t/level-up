<?php

declare(strict_types=1);

final class Logs
{
    /**
     * @param list<array{at: int, what: string}> $main   journal principal, trié par at
     * @param list<array{at: int, what: string}> $backup journal de secours, trié par at
     * @return list<array{at: int, what: string}>
     */
    public static function merge(array $main, array $backup): array
    {
        $i = 0;
        $j = 0;
        $out = [];
        while ($i < count($main) && $j < count($backup)) {
            // À compléter : faire sortir l'événement le plus ancien des deux, et avancer son pointeur.
            break; // À retirer : sans pointeur qui avance, la boucle ne s'arrêterait jamais.
        }
        // À compléter : ce qui reste.
        return $out;
    }
}
