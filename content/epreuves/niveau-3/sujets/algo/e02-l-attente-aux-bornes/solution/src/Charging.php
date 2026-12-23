<?php

declare(strict_types=1);

final class Charging
{
    /** @param list<array{int, int}> $vehicles */
    public static function totalWait(array $vehicles, int $stations): int
    {
        // Ordre d'arrivée ; usort est stable : à arrivée égale, l'ordre de la liste est gardé.
        usort($vehicles, fn (array $a, array $b): int => $a[0] <=> $b[0]);
        // Un tas des heures de libération des bornes déjà utilisées ; au plus $stations éléments.
        $busy = new SplMinHeap();
        $wait = 0;
        foreach ($vehicles as [$arrival, $duration]) {
            $start = $busy->count() < $stations ? $arrival : max($arrival, $busy->extract());
            $wait += $start - $arrival;
            $busy->insert($start + $duration);
        }
        return $wait;
    }
}
