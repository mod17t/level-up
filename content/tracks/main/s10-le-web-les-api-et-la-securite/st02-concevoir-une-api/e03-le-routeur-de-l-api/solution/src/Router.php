<?php

declare(strict_types=1);

final class Router
{
    /** @var list<array{method: string, segments: list<string>, handler: callable}> */
    private array $routes = [];

    /** @var list<string> */
    private array $journal = [];

    public function add(string $method, string $pattern, callable $handler): void
    {
        $this->routes[] = ['method' => $method, 'segments' => explode('/', $pattern), 'handler' => $handler];
    }

    /** @return array{status: int, headers: array<string, string>, body: ?array<string, mixed>} */
    public function dispatch(string $method, string $path): array
    {
        $segments = explode('/', $path);

        $allowed = [];
        $best = null;
        $bestParams = [];
        foreach ($this->routes as $route) {
            $params = self::match($route['segments'], $segments);
            if ($params === null) {
                continue;
            }
            $allowed[] = $route['method'];
            if ($route['method'] === $method && ($best === null || self::beats($route['segments'], $best['segments']))) {
                $best = $route;
                $bestParams = $params;
            }
        }

        if ($best === null) {
            if ($allowed === []) {
                return self::problem(404, 'Ressource introuvable');
            }
            $allowed = array_unique($allowed);
            sort($allowed);
            return self::problem(405, 'Méthode non permise', [], ['Allow' => implode(', ', $allowed)]);
        }

        try {
            return ($best['handler'])($bestParams);
        } catch (ValidationFailed $e) {
            return self::problem(422, 'Données invalides', ['errors' => $e->errors()]);
        } catch (Throwable $e) {
            // Le détail pour l'équipe, rien pour le client.
            $this->journal[] = get_class($e) . ': ' . $e->getMessage();
            return self::problem(500, 'Erreur interne');
        }
    }

    /** @return list<string> */
    public function journal(): array
    {
        return $this->journal;
    }

    /**
     * @param list<string> $pattern
     * @param list<string> $path
     * @return array<string, string>|null
     */
    private static function match(array $pattern, array $path): ?array
    {
        if (count($pattern) !== count($path)) {
            return null;
        }
        $params = [];
        foreach ($pattern as $i => $segment) {
            if (self::isParam($segment)) {
                if ($path[$i] === '') {
                    return null;
                }
                $params[substr($segment, 1, -1)] = rawurldecode($path[$i]);
            } elseif ($segment !== $path[$i]) {
                return null;
            }
        }
        return $params;
    }

    /**
     * Vrai si $a l'emporte strictement sur $b : au premier segment qui diffère par sa nature, $a est fixe.
     *
     * @param list<string> $a
     * @param list<string> $b
     */
    private static function beats(array $a, array $b): bool
    {
        foreach ($a as $i => $segment) {
            $aParam = self::isParam($segment);
            $bParam = self::isParam($b[$i]);
            if ($aParam !== $bParam) {
                return !$aParam;
            }
        }
        return false;
    }

    private static function isParam(string $segment): bool
    {
        return strlen($segment) > 2 && $segment[0] === '{' && str_ends_with($segment, '}');
    }

    /**
     * @param array<string, mixed> $extra
     * @param array<string, string> $headers
     * @return array{status: int, headers: array<string, string>, body: array<string, mixed>}
     */
    private static function problem(int $status, string $title, array $extra = [], array $headers = []): array
    {
        return [
            'status' => $status,
            'headers' => ['Content-Type' => 'application/problem+json'] + $headers,
            'body' => ['type' => 'about:blank', 'title' => $title, 'status' => $status] + $extra,
        ];
    }
}
