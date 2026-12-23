<?php

declare(strict_types=1);

/** Tas dont la racine est la moins bonne des candidates : le moins d'événements, puis le nom le plus loin. */
final class WorstFirstHeap extends SplHeap
{
    /** @param array{int, string} $a @param array{int, string} $b */
    protected function compare(mixed $a, mixed $b): int
    {
        return ($b[0] <=> $a[0]) ?: strcmp($a[1], $b[1]);
    }
}

final class TopCameras
{
    /**
     * @param iterable<string, int> $counts
     * @return list<string>
     */
    public static function top(iterable $counts, int $k): array
    {
        if ($k < 0) {
            throw new InvalidArgumentException("k négatif : $k");
        }
        if ($k === 0) {
            return [];
        }
        $heap = new WorstFirstHeap();
        foreach ($counts as $name => $count) {
            $candidate = [$count, (string) $name];
            if ($heap->count() < $k) {
                $heap->insert($candidate);
            } elseif (self::better($candidate, $heap->top())) {
                $heap->extract();
                $heap->insert($candidate);
            }
        }
        $worstFirst = [];
        while (!$heap->isEmpty()) {
            $worstFirst[] = $heap->extract()[1];
        }
        return array_reverse($worstFirst);
    }

    /** @param array{int, string} $a @param array{int, string} $b */
    private static function better(array $a, array $b): bool
    {
        return $a[0] > $b[0] || ($a[0] === $b[0] && strcmp($a[1], $b[1]) < 0);
    }
}
