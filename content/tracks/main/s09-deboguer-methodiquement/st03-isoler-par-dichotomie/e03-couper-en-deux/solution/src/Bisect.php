<?php

declare(strict_types=1);

final class Bisect
{
    public static function firstFailing(int $n, callable $fails): ?int
    {
        // Invariant : tout commit < $low passe, tout commit >= $high échoue ($n + 1 = « aucun »).
        $low = 1;
        $high = $n + 1;
        while ($low < $high) {
            $middle = intdiv($low + $high, 2);
            if ($fails($middle)) {
                $high = $middle;
            } else {
                $low = $middle + 1;
            }
        }
        return $high <= $n ? $high : null;
    }

    /**
     * @param list<mixed> $items
     * @return list<mixed>
     */
    public static function minimize(array $items, callable $fails): array
    {
        $items = array_values($items);

        // Retirer des morceaux de plus en plus petits, jusqu'à un élément à la fois.
        $size = max(1, intdiv(count($items), 2));
        while (true) {
            $removed = false;
            $start = 0;
            while ($start < count($items)) {
                $candidate = array_merge(array_slice($items, 0, $start), array_slice($items, $start + $size));
                if ($fails($candidate)) {
                    $items = $candidate;   // ce morceau ne servait pas à l'échec
                    $removed = true;
                } else {
                    $start += $size;
                }
            }
            if ($size > 1) {
                $size = intdiv($size, 2);
            } elseif (!$removed) {
                // Un passage complet, élément par élément, sans rien retirer : la liste est minimale.
                return $items;
            }
        }
    }
}
