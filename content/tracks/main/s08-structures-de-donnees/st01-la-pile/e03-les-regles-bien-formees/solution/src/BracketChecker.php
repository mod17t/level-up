<?php

declare(strict_types=1);

final class BracketChecker
{
    private const PAIRS = [')' => '(', ']' => '[', '}' => '{'];

    public static function firstError(string $rule): ?int
    {
        /** @var list<array{string, int}> $open symbole ouvrant et sa position */
        $open = [];
        $quoteAt = null;
        $length = strlen($rule);

        for ($i = 0; $i < $length; $i++) {
            $char = $rule[$i];
            if ($quoteAt !== null) {
                if ($char === "'") {
                    $quoteAt = null;
                }
                continue;
            }
            if ($char === "'") {
                $quoteAt = $i;
            } elseif ($char === '(' || $char === '[' || $char === '{') {
                $open[] = [$char, $i];
            } elseif (isset(self::PAIRS[$char])) {
                $top = array_pop($open);
                if ($top === null || $top[0] !== self::PAIRS[$char]) {
                    return $i;
                }
            }
        }

        if ($open !== []) {
            return $open[0][1];
        }
        return $quoteAt;
    }
}
