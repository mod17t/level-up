<?php

declare(strict_types=1);

final class PrizePool
{
    /**
     * @param list<int> $weights
     * @return list<int>
     */
    public static function split(int $totalCents, array $weights): array
    {
        $sum = array_sum($weights);
        $parts = [];
        foreach ($weights as $weight) {
            $parts[] = (int) (round($totalCents / 100 * $weight / $sum, 2) * 100);
        }
        return $parts;
    }

    /**
     * @param list<string> $ranking
     * @param list<int> $weights
     * @return array<string, int>
     */
    public static function payout(array $ranking, int $totalCents, array $weights): array
    {
        $parts = self::split($totalCents, $weights);
        $paid = [];
        for ($i = 0; $i <= count($weights); $i++) {
            $paid[$ranking[$i]] = $parts[$i] ?? 0;
        }
        return $paid;
    }
}
