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

        // À compléter : répondre 304 quand le client a déjà cette version.

        return [
            'status' => 200,
            'headers' => ['ETag' => $etag, 'Cache-Control' => 'no-cache', 'Content-Length' => (string) strlen($body)],
            'body' => $body,   // À compléter : le cas HEAD.
        ];
    }

    private static function etag(string $body): string
    {
        return '"' . substr(hash('sha256', $body), 0, 16) . '"';
    }
}
