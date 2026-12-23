<?php

declare(strict_types=1);

final class AlertsEndpoint
{
    private const DEFAULT_LIMIT = 20;
    private const MAX_LIMIT = 100;
    private const LEVELS = ['warning', 'critical'];
    private const CURSOR_PREFIX = 'après:';

    /**
     * @param array<string, string> $query
     * @param list<array{id: int, level: string, message: string}> $alerts
     * @return array{status: int, body: array}
     */
    public static function handle(array $query, array $alerts): array
    {
        $limit = self::limit($query['limit'] ?? null);
        if ($limit === null) {
            return self::invalid('limit');
        }
        $before = self::cursor($query['cursor'] ?? null);
        if ($before === false) {
            return self::invalid('cursor');
        }
        $level = $query['level'] ?? null;
        if ($level !== null && !in_array($level, self::LEVELS, true)) {
            return self::invalid('level');
        }

        $matching = array_filter(
            $alerts,
            fn (array $a) => ($before === null || $a['id'] < $before) && ($level === null || $a['level'] === $level),
        );
        usort($matching, fn (array $a, array $b) => $b['id'] <=> $a['id']);
        $page = array_slice($matching, 0, $limit);
        $hasMore = count($matching) > $limit;

        return ['status' => 200, 'body' => [
            'data' => $page,
            'next' => $hasMore ? base64_encode(self::CURSOR_PREFIX . $page[count($page) - 1]['id']) : null,
        ]];
    }

    private static function limit(?string $raw): ?int
    {
        if ($raw === null) {
            return self::DEFAULT_LIMIT;
        }
        if (!ctype_digit($raw)) {
            return null;
        }
        $limit = (int) $raw;

        return $limit >= 1 && $limit <= self::MAX_LIMIT ? $limit : null;
    }

    /** null : pas de curseur ; false : curseur invalide ; sinon l'id à ne pas atteindre. */
    private static function cursor(?string $raw): int|false|null
    {
        if ($raw === null) {
            return null;
        }
        $decoded = base64_decode($raw, true);
        if ($decoded === false || !str_starts_with($decoded, self::CURSOR_PREFIX)) {
            return false;
        }
        $id = substr($decoded, strlen(self::CURSOR_PREFIX));

        return ctype_digit($id) && (int) $id > 0 ? (int) $id : false;
    }

    private static function invalid(string $parameter): array
    {
        return ['status' => 400, 'body' => ['error' => 'invalid_parameter', 'parameter' => $parameter]];
    }
}
