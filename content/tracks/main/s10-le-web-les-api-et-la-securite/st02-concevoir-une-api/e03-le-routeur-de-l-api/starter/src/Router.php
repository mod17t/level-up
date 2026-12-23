<?php

declare(strict_types=1);

final class Router
{
    public function add(string $method, string $pattern, callable $handler): void
    {
    }

    /** @return array{status: int, headers: array<string, string>, body: ?array<string, mixed>} */
    public function dispatch(string $method, string $path): array
    {
        return ['status' => 500, 'headers' => [], 'body' => null];
    }

    /** @return list<string> */
    public function journal(): array
    {
        return [];
    }
}
