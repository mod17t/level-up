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
        $files = self::visible($context);
        $keys = [];
        $parent = '';
        foreach ($instructions as $instruction) {
            $words = preg_split('/\s+/', trim($instruction));
            $words[0] = strtoupper($words[0]);
            $digest = '';
            if ($words[0] === 'COPY' && !self::fromStage($words)) {
                $digest = self::digest(self::copied($words, $files));
            }
            $parent = hash('sha256', $parent . "\n" . implode(' ', $words) . "\n" . $digest);
            $keys[] = $parent;
        }
        return $keys;
    }

    /**
     * @param list<string> $instructions
     * @param array<string, string> $context
     * @param list<string> $cache
     * @return list<string>
     */
    public static function plan(array $instructions, array $context, array $cache): array
    {
        $plan = [];
        $building = false;
        foreach (self::keys($instructions, $context) as $key) {
            $building = $building || !in_array($key, $cache, true);
            $plan[] = $building ? 'build' : 'cache';
        }
        return $plan;
    }

    /**
     * @param array<string, string> $context
     * @return array<string, string>
     */
    private static function visible(array $context): array
    {
        $patterns = [];
        foreach (explode("\n", $context['.dockerignore'] ?? '') as $line) {
            $line = trim($line);
            if ($line !== '' && $line[0] !== '#') {
                $patterns[] = $line;
            }
        }
        $kept = [];
        foreach ($context as $path => $content) {
            foreach ($patterns as $pattern) {
                if ($path === $pattern || str_starts_with($path, $pattern . '/') || fnmatch($pattern, $path)) {
                    continue 2;
                }
            }
            $kept[$path] = $content;
        }
        return $kept;
    }

    /** @param list<string> $words */
    private static function fromStage(array $words): bool
    {
        foreach ($words as $word) {
            if (str_starts_with($word, '--from=')) {
                return true;
            }
        }
        return false;
    }

    /**
     * @param list<string> $words
     * @param array<string, string> $files
     * @return array<string, string>
     */
    private static function copied(array $words, array $files): array
    {
        $sources = array_filter(array_slice($words, 1, -1), fn (string $w) => !str_starts_with($w, '--'));
        $copied = [];
        foreach ($sources as $source) {
            $found = false;
            $directory = rtrim($source, '/') . '/';
            foreach ($files as $path => $content) {
                if ($source === '.' || $path === $source || str_starts_with($path, $directory)) {
                    $copied[$path] = $content;
                    $found = true;
                }
            }
            if (!$found) {
                throw new BuildError("COPY : $source introuvable");
            }
        }
        ksort($copied);
        return $copied;
    }

    /** @param array<string, string> $files */
    private static function digest(array $files): string
    {
        $lines = '';
        foreach ($files as $path => $content) {
            $lines .= $path . "\0" . hash('sha256', $content) . "\n";
        }
        return hash('sha256', $lines);
    }
}
