<?php

declare(strict_types=1);

final class Pair
{
    /**
     * @param list<int> $amounts montants en centimes
     * @return array{0: int, 1: int}|null
     */
    public static function find(array $amounts, int $total): ?array
    {
        $firstSeen = []; // montant => première position où il apparaît
        foreach ($amounts as $j => $amount) {
            $need = $total - $amount;
            if (isset($firstSeen[$need])) {
                return [$firstSeen[$need], $j];
            }
            $firstSeen[$amount] ??= $j;
        }
        return null;
    }
}
