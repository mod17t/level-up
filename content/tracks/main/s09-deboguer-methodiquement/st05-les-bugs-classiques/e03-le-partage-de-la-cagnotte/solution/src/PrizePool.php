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
        if ($totalCents < 0 || $weights === []) {
            throw new InvalidArgumentException('Cagnotte négative ou aucune place à payer.');
        }
        foreach ($weights as $weight) {
            if (!is_int($weight) || $weight <= 0) {
                throw new InvalidArgumentException('Chaque poids doit être un entier strictement positif.');
            }
        }

        $weights = array_values($weights);
        $sum = array_sum($weights);
        $parts = [];
        $remainders = [];
        foreach ($weights as $i => $weight) {
            // Tout en entiers : aucune erreur d'arrondi possible.
            $parts[$i] = intdiv($totalCents * $weight, $sum);
            $remainders[$i] = ($totalCents * $weight) % $sum;
        }

        // Les centimes restants vont aux plus grands restes, à égalité à la mieux classée.
        $order = array_keys($remainders);
        usort($order, fn (int $a, int $b): int => [$remainders[$b], $a] <=> [$remainders[$a], $b]);
        $left = $totalCents - array_sum($parts);
        for ($k = 0; $k < $left; $k++) {
            $parts[$order[$k]]++;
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
        $ranking = array_values($ranking);
        $places = min(count($ranking), count($weights));
        if ($places === 0) {
            return [];
        }

        $parts = self::split($totalCents, array_slice(array_values($weights), 0, $places));
        $paid = [];
        for ($i = 0; $i < $places; $i++) {
            $paid[$ranking[$i]] = $parts[$i];
        }
        return $paid;
    }
}
