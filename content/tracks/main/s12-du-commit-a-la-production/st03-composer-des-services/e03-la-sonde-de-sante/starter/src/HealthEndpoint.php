<?php

final class HealthEndpoint
{
    private const BUDGET = 0.5;

    /** @param list<HealthCheck> $checks */
    public function __construct(private array $checks, private Clock $clock) {}

    /** @return array{status: int, body: string} */
    public function live(): array
    {
        return ['status' => 200, 'body' => '{"status":"ok"}'];
    }

    /** @return array{status: int, body: string} */
    public function ready(): array
    {
        $results = [];
        foreach ($this->checks as $check) {
            $check->check();
            $results[$check->name()] = 'ok';
        }

        // À compléter : les échecs, la durée, l'état global, le code HTTP.

        return ['status' => 200, 'body' => json_encode(['status' => 'ok', 'checks' => $results])];
    }
}
