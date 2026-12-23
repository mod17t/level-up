<?php

declare(strict_types=1);

final class Thresholds
{
    /**
     * @param list<int> $readings
     * @param list<int> $thresholds
     * @return list<array{int, int}>
     */
    public static function preview(array $readings, array $thresholds): array
    {
        sort($readings);
        $n = count($readings);
        // $suffix[i] : la somme des relevés triés à partir de la position i.
        $suffix = array_fill(0, $n + 1, 0);
        for ($i = $n - 1; $i >= 0; $i--) {
            $suffix[$i] = $suffix[$i + 1] + $readings[$i];
        }
        $result = [];
        foreach ($thresholds as $threshold) {
            // La première position dont le relevé est ≥ au seuil (n s'il n'y en a aucune).
            $lo = 0;
            $hi = $n;
            while ($lo < $hi) {
                $mid = intdiv($lo + $hi, 2);
                if ($readings[$mid] >= $threshold) {
                    $hi = $mid;
                } else {
                    $lo = $mid + 1;
                }
            }
            $result[] = [$n - $lo, $suffix[$lo]];
        }
        return $result;
    }
}
