<?php

declare(strict_types=1);

final class RequestParser
{
    private const TOKEN = "/^[!#$%&'*+\\-.^_`|~0-9A-Za-z]+\\z/";

    /** @return array{method: string, path: string, query: array<string, string>, version: string, headers: array<string, string>, body: string} */
    public static function parse(string $raw): array
    {
        $end = strpos($raw, "\r\n\r\n");
        if ($end === false) {
            throw new BadRequest('Fin des en-têtes introuvable.');
        }
        $lines = explode("\r\n", substr($raw, 0, $end));
        $rest = substr($raw, $end + 4);

        [$method, $target, $version] = self::requestLine(array_shift($lines));
        $headers = self::headers($lines);

        if ($version === 'HTTP/1.1' && !isset($headers['host'])) {
            throw new BadRequest('En-tête Host manquant.');
        }
        if (isset($headers['transfer-encoding'])) {
            throw new BadRequest('Transfer-Encoding non pris en charge.');
        }

        $body = '';
        if (isset($headers['content-length'])) {
            if (preg_match('/^\d+\z/', $headers['content-length']) !== 1) {
                throw new BadRequest('Content-Length invalide.');
            }
            $length = (int) $headers['content-length'];
            if (strlen($rest) < $length) {
                throw new BadRequest('Corps incomplet.');
            }
            $body = substr($rest, 0, $length);
        }

        $question = strpos($target, '?');

        return [
            'method' => $method,
            'path' => $question === false ? $target : substr($target, 0, $question),
            'query' => $question === false ? [] : self::query(substr($target, $question + 1)),
            'version' => $version,
            'headers' => $headers,
            'body' => $body,
        ];
    }

    /** @return array{string, string, string} */
    private static function requestLine(string $line): array
    {
        $parts = explode(' ', $line);
        if (count($parts) !== 3) {
            throw new BadRequest('Ligne de requête mal formée.');
        }
        [$method, $target, $version] = $parts;
        if (preg_match('/^[A-Z]+\z/', $method) !== 1
            || !str_starts_with($target, '/')
            || !in_array($version, ['HTTP/1.1', 'HTTP/1.0'], true)) {
            throw new BadRequest('Ligne de requête mal formée.');
        }
        return [$method, $target, $version];
    }

    /**
     * @param list<string> $lines
     * @return array<string, string>
     */
    private static function headers(array $lines): array
    {
        /** @var array<string, list<string>> $values */
        $values = [];
        foreach ($lines as $line) {
            $colon = strpos($line, ':');
            if ($colon === false) {
                throw new BadRequest('En-tête sans deux-points.');
            }
            $name = substr($line, 0, $colon);
            if (preg_match(self::TOKEN, $name) !== 1) {
                throw new BadRequest("Nom d'en-tête invalide.");
            }
            $values[strtolower($name)][] = trim(substr($line, $colon + 1), " \t");
        }

        $headers = [];
        foreach ($values as $name => $list) {
            if ($name === 'host' && count($list) > 1) {
                throw new BadRequest('Host répété.');
            }
            if ($name === 'content-length') {
                if (count(array_unique($list)) > 1) {
                    throw new BadRequest('Content-Length contradictoires.');
                }
                $headers[$name] = $list[0];
                continue;
            }
            $headers[$name] = implode(', ', $list);
        }
        return $headers;
    }

    /** @return array<string, string> */
    private static function query(string $query): array
    {
        $params = [];
        foreach (explode('&', $query) as $piece) {
            if ($piece === '') {
                continue;
            }
            $equals = strpos($piece, '=');
            if ($equals === false) {
                $params[urldecode($piece)] = '';
            } else {
                $params[urldecode(substr($piece, 0, $equals))] = urldecode(substr($piece, $equals + 1));
            }
        }
        return $params;
    }
}
