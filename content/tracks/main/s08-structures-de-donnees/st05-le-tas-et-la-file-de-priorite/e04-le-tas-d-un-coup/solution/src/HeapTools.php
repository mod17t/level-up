<?php

declare(strict_types=1);

final class HeapTools
{
    /**
     * Range les valeurs en tas min, en O(n) : chaque nœud interne descend, du dernier à la racine.
     *
     * @param list<int> $values
     * @return list<int>
     */
    public static function heapify(array $values): array
    {
        $values = array_values($values);
        $n = count($values);
        for ($i = intdiv($n, 2) - 1; $i >= 0; $i--) {
            self::siftDown($values, $i, $n);
        }
        return $values;
    }

    /**
     * Trie par ordre croissant avec un tas : O(n) pour le construire, puis n retraits du minimum en O(log n).
     *
     * @param list<int> $values
     * @return list<int>
     */
    public static function heapSort(array $values): array
    {
        $heap = self::heapify($values);
        $n = count($heap);
        $sorted = [];
        while ($n > 0) {
            $sorted[] = $heap[0];
            $n--;
            $heap[0] = $heap[$n];
            self::siftDown($heap, 0, $n);
        }
        return $sorted;
    }

    /** Fait descendre la case $i dans les $n premières cases de $a, en échangeant avec le plus petit enfant. */
    private static function siftDown(array &$a, int $i, int $n): void
    {
        while (true) {
            $smallest = $i;
            $left = 2 * $i + 1;
            $right = $left + 1;
            if ($left < $n && $a[$left] < $a[$smallest]) {
                $smallest = $left;
            }
            if ($right < $n && $a[$right] < $a[$smallest]) {
                $smallest = $right;
            }
            if ($smallest === $i) {
                return;
            }
            [$a[$smallest], $a[$i]] = [$a[$i], $a[$smallest]];
            $i = $smallest;
        }
    }
}
