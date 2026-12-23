<?php

declare(strict_types=1);

final class AlertsEndpoint
{
    /**
     * @param array<string, string> $query
     * @param list<array{id: int, level: string, message: string}> $alerts
     * @return array{status: int, body: array}
     */
    public static function handle(array $query, array $alerts): array
    {
        return ['status' => 200, 'body' => ['data' => $alerts, 'next' => null]];
    }
}
