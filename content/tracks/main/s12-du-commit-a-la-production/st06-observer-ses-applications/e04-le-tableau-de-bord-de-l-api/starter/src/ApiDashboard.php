<?php

final class ApiDashboard
{
    /** @param iterable<string> $lines */
    public static function fromLines(iterable $lines): self
    {
        return new self();
    }

    public function malformed(): int
    {
        return 0;
    }

    /** @return array<string, array{count: int, errors: int, error_rate: float, p50: int|float, p95: int|float, p99: int|float}> */
    public function routes(): array
    {
        return [];
    }

    /** @return list<string> */
    public function slowest(int $n): array
    {
        return [];
    }

    /** @return list<array{from: string, to: string, rate: float}> */
    public function alerts(float $threshold = 5.0, int $window = 5, int $minRequests = 20): array
    {
        return [];
    }
}
