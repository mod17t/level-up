<?php

declare(strict_types=1);

final class RequestParser
{
    /** @return array{method: string, path: string, query: array<string, string>, version: string, headers: array<string, string>, body: string} */
    public static function parse(string $raw): array
    {
        [$head, $body] = explode("\r\n\r\n", $raw, 2);
        $lines = explode("\r\n", $head);
        [$method, $target, $version] = explode(' ', array_shift($lines));

        $headers = [];
        foreach ($lines as $line) {
            [$name, $value] = explode(':', $line, 2);
            $headers[strtolower(trim($name))] = trim($value);
        }

        parse_str((string) parse_url($target, PHP_URL_QUERY), $query);

        return [
            'method' => $method,
            'path' => (string) parse_url($target, PHP_URL_PATH),
            'query' => $query,
            'version' => $version,
            'headers' => $headers,
            'body' => $body,
        ];
    }
}
