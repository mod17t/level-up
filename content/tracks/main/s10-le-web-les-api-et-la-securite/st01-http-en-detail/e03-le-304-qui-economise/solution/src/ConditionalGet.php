<?php

declare(strict_types=1);

final class ConditionalGet
{
    /**
     * @param array<string, string> $headers
     * @return array{status: int, headers: array<string, string>, body: string}
     */
    public static function respond(string $method, array $headers, string $body): array
    {
        $etag = self::etag($body);

        if (isset($headers['if-none-match']) && self::matches($headers['if-none-match'], $etag)) {
            return [
                'status' => 304,
                'headers' => ['ETag' => $etag, 'Cache-Control' => 'no-cache'],
                'body' => '',
            ];
        }

        return [
            'status' => 200,
            'headers' => ['ETag' => $etag, 'Cache-Control' => 'no-cache', 'Content-Length' => (string) strlen($body)],
            'body' => $method === 'HEAD' ? '' : $body,
        ];
    }

    private static function matches(string $ifNoneMatch, string $etag): bool
    {
        if (trim($ifNoneMatch) === '*') {
            return true;
        }
        foreach (explode(',', $ifNoneMatch) as $candidate) {
            if (self::weak(trim($candidate)) === self::weak($etag)) {
                return true;
            }
        }
        return false;
    }

    /** La comparaison faible ignore le préfixe W/. */
    private static function weak(string $tag): string
    {
        return str_starts_with($tag, 'W/') ? substr($tag, 2) : $tag;
    }

    private static function etag(string $body): string
    {
        return '"' . substr(hash('sha256', $body), 0, 16) . '"';
    }
}
