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
        return [];
    }
}
