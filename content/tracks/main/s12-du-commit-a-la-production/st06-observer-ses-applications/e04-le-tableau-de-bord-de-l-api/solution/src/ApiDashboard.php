<?php

final class ApiDashboard
{
    /** @var array<string, list<int|float>> route => durées */
    private array $durations = [];
    /** @var array<string, int> route => erreurs 5xx */
    private array $errors = [];
    /** @var array<string, array{0: int, 1: int}> minute => [requêtes, erreurs] */
    private array $minutes = [];
    private int $malformed = 0;

    /** @param iterable<string> $lines */
    public static function fromLines(iterable $lines): self
    {
        $dashboard = new self();
        foreach ($lines as $line) {
            if (trim($line) === '') {
                continue;
            }
            $entry = json_decode($line, true);
            if (!self::valid($entry)) {
                $dashboard->malformed++;
                continue;
            }
            $dashboard->add($entry['route'], $entry['status'] >= 500, $entry['duration_ms'], substr($entry['ts'], 0, 16));
        }
        return $dashboard;
    }

    public function malformed(): int
    {
        return $this->malformed;
    }

    /** @return array<string, array{count: int, errors: int, error_rate: float, p50: int|float, p95: int|float, p99: int|float}> */
    public function routes(): array
    {
        $routes = [];
        foreach ($this->durations as $route => $durations) {
            sort($durations);
            $count = count($durations);
            $routes[$route] = [
                'count' => $count,
                'errors' => $this->errors[$route],
                'error_rate' => round(100 * $this->errors[$route] / $count, 1),
                'p50' => self::percentile($durations, 50),
                'p95' => self::percentile($durations, 95),
                'p99' => self::percentile($durations, 99),
            ];
        }
        ksort($routes);
        return $routes;
    }

    /** @return list<string> */
    public function slowest(int $n): array
    {
        if ($n < 1) {
            throw new InvalidArgumentException('au moins une route');
        }
        $p95 = array_map(fn (array $stats) => $stats['p95'], $this->routes());
        $names = array_keys($p95);
        usort($names, fn (string $a, string $b) => [$p95[$b], $a] <=> [$p95[$a], $b]);
        return array_slice($names, 0, $n);
    }

    /** @return list<array{from: string, to: string, rate: float}> */
    public function alerts(float $threshold = 5.0, int $window = 5, int $minRequests = 20): array
    {
        if ($this->minutes === []) {
            return [];
        }
        $keys = array_keys($this->minutes);
        sort($keys);
        $utc = new DateTimeZone('UTC');
        $minute = new DateTimeImmutable($keys[0], $utc);
        $last = new DateTimeImmutable(end($keys), $utc);

        $periods = [];
        $open = null;
        while ($minute <= $last) {
            $requests = 0;
            $errors = 0;
            for ($back = 0; $back < $window; $back++) {
                $key = $minute->modify("-$back minutes")->format('Y-m-d\TH:i');
                [$r, $e] = $this->minutes[$key] ?? [0, 0];
                $requests += $r;
                $errors += $e;
            }
            $key = $minute->format('Y-m-d\TH:i');
            $rate = $requests === 0 ? 0.0 : round(100 * $errors / $requests, 1);
            if ($requests >= $minRequests && $rate > $threshold) {
                if ($open === null) {
                    $open = ['from' => $key, 'to' => $key, 'rate' => $rate];
                } else {
                    $open['to'] = $key;
                    $open['rate'] = max($open['rate'], $rate);
                }
            } elseif ($open !== null) {
                $periods[] = $open;
                $open = null;
            }
            $minute = $minute->modify('+1 minute');
        }
        if ($open !== null) {
            $periods[] = $open;
        }
        return $periods;
    }

    private function add(string $route, bool $error, int|float $duration, string $minute): void
    {
        $this->durations[$route][] = $duration;
        $this->errors[$route] = ($this->errors[$route] ?? 0) + ($error ? 1 : 0);
        $this->minutes[$minute] ??= [0, 0];
        $this->minutes[$minute][0]++;
        $this->minutes[$minute][1] += $error ? 1 : 0;
    }

    private static function valid(mixed $entry): bool
    {
        if (!is_array($entry) || !is_string($entry['ts'] ?? null) || !is_string($entry['route'] ?? null) || $entry['route'] === '') {
            return false;
        }
        $date = DateTimeImmutable::createFromFormat('!Y-m-d\TH:i:s\Z', $entry['ts'], new DateTimeZone('UTC'));
        if ($date === false || $date->format('Y-m-d\TH:i:s\Z') !== $entry['ts']) {
            return false;
        }
        $status = $entry['status'] ?? null;
        $duration = $entry['duration_ms'] ?? null;
        return is_int($status) && $status >= 100 && $status <= 599
            && (is_int($duration) || is_float($duration)) && $duration >= 0;
    }

    /** @param list<int|float> $sorted */
    private static function percentile(array $sorted, int $p): int|float
    {
        $rank = (int) ceil($p / 100 * count($sorted));
        return $sorted[max(1, $rank) - 1];
    }
}
