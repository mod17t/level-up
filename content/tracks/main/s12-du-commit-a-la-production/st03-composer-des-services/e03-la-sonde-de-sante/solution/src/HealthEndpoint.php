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
        $down = false;
        $degraded = false;
        foreach ($this->checks as $check) {
            $start = $this->clock->now();
            try {
                $check->check();
                $result = $this->clock->now() - $start > self::BUDGET ? 'lent' : 'ok';
            } catch (Throwable) {
                $result = 'échec';
            }
            $results[$check->name()] = $result;
            if ($result !== 'ok') {
                $check->required() ? $down = true : $degraded = true;
            }
        }
        ksort($results);

        $status = $down ? 'down' : ($degraded ? 'degraded' : 'ok');
        return [
            'status' => $down ? 503 : 200,
            'body' => json_encode(['status' => $status, 'checks' => (object) $results], JSON_UNESCAPED_UNICODE),
        ];
    }
}
