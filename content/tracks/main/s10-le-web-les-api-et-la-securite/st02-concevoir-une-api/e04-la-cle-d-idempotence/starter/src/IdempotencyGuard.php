<?php

declare(strict_types=1);

final class IdempotencyGuard
{
    public function __construct(private readonly Clock $clock)
    {
    }

    /**
     * @param array<mixed> $body
     * @param callable(array<mixed>): array{status: int, headers: array<string, string>, body: ?array<mixed>} $operation
     * @return array{status: int, headers: array<string, string>, body: ?array<mixed>}
     */
    public function handle(string $client, ?string $key, array $body, callable $operation): array
    {
        return $operation($body);
    }
}
