<?php

declare(strict_types=1);

final class Brackets
{
    private const PAIRS = [')' => '(', ']' => '[', '}' => '{'];

    public static function isValid(string $expr): bool
    {
        $stack = [];
        foreach (str_split($expr) as $c) {
            if ($c === '(' || $c === '[' || $c === '{') {
                $stack[] = $c;
            } elseif (isset(self::PAIRS[$c])) {
                if (array_pop($stack) !== self::PAIRS[$c]) {
                    return false;
                }
            }
        }
        return $stack === [];
    }
}
