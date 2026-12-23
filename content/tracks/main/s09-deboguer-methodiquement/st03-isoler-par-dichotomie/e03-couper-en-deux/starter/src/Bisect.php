<?php

declare(strict_types=1);

final class Bisect
{
    public static function firstFailing(int $n, callable $fails): ?int
    {
        for ($k = 1; $k <= $n; $k++) {
            if ($fails($k)) {
                return $k;
            }
        }
        return null;
    }

    /**
     * @param list<mixed> $items
     * @return list<mixed>
     */
    public static function minimize(array $items, callable $fails): array
    {
        return $items;
    }
}
