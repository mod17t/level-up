<?php

declare(strict_types=1);

final class Bisect
{
    /** @param callable(int): bool $isBroken */
    public static function firstBroken(int $count, callable $isBroken): int
    {
        for ($v = 0; $v < $count; $v++) {
            if ($isBroken($v)) {
                return $v;
            }
        }
        return -1;
    }
}
