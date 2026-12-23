<?php

final class BuildCache
{
    /**
     * @param list<string> $instructions
     * @param array<string, string> $context
     * @return list<string>
     */
    public static function keys(array $instructions, array $context): array
    {
        return array_map(fn (string $i) => hash('sha256', $i), $instructions);
    }

    /**
     * @param list<string> $instructions
     * @param array<string, string> $context
     * @param list<string> $cache
     * @return list<string>
     */
    public static function plan(array $instructions, array $context, array $cache): array
    {
        return array_fill(0, count($instructions), 'build');
    }
}
