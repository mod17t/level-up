<?php

declare(strict_types=1);

final class Autonomy
{
    /** @param non-empty-list<int> $legs */
    public static function minimum(array $legs, int $charges): int
    {
        return max($legs);
    }
}
