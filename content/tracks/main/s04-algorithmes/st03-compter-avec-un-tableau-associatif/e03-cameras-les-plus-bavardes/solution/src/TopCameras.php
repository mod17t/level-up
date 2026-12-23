<?php

declare(strict_types=1);

final class TopCameras
{
    /**
     * @param list<array{camera: string, at: string}> $events
     * @return array<string, int> identifiant de caméra => nombre d'événements
     */
    public static function find(array $events, int $limit = 3): array
    {
        $counts = [];
        foreach ($events as $event) {
            $counts[$event['camera']] = ($counts[$event['camera']] ?? 0) + 1;
        }

        uksort($counts, static fn (string $a, string $b): int => [$counts[$b], $a] <=> [$counts[$a], $b]);

        return array_slice($counts, 0, $limit, true);
    }
}
