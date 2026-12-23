<?php

declare(strict_types=1);

enum Severity: string
{
    case Warning = 'warning';
    case Critical = 'critical';
}

final readonly class Incident
{
    /** @param list<string> $sensors */
    public function __construct(
        public string $zone,
        public string $start,
        public string $end,
        public int $count,
        public array $sensors,
        public Severity $severity,
    ) {
    }
}

final class Incidents
{
    /**
     * @param list<array{sensor: string, zone: string, level: string, at: string}> $alerts
     * @return list<Incident>
     */
    public static function group(array $alerts): array
    {
        return [];
    }
}
