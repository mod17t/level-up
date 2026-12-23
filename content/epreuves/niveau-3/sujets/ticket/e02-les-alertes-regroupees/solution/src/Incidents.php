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
    private const MAX_GAP_MINUTES = 10;
    private const NOISE_BELOW = 3;

    /**
     * @param list<array{sensor: string, zone: string, level: string, at: string}> $alerts
     * @return list<Incident>
     */
    public static function group(array $alerts): array
    {
        usort($alerts, fn (array $a, array $b) => strcmp($a['at'], $b['at']));

        $open = [];     // zone → alertes de l'incident en cours
        $closed = [];   // listes d'alertes, une par incident
        foreach ($alerts as $alert) {
            $zone = $alert['zone'];
            if (isset($open[$zone])) {
                $last = $open[$zone][array_key_last($open[$zone])];
                if (self::minutes($alert['at']) - self::minutes($last['at']) <= self::MAX_GAP_MINUTES) {
                    $open[$zone][] = $alert;
                    continue;
                }
                $closed[] = $open[$zone];
            }
            $open[$zone] = [$alert];
        }
        array_push($closed, ...array_values($open));

        $incidents = [];
        foreach ($closed as $group) {
            $incident = self::incident($group);
            if (!self::isNoise($incident)) {
                $incidents[] = $incident;
            }
        }
        usort($incidents, fn (Incident $a, Incident $b) => [$a->start, $a->zone] <=> [$b->start, $b->zone]);

        return $incidents;
    }

    /** @param non-empty-list<array{sensor: string, zone: string, level: string, at: string}> $group */
    private static function incident(array $group): Incident
    {
        $sensors = array_values(array_unique(array_column($group, 'sensor')));
        sort($sensors, SORT_STRING);
        $critical = in_array(Severity::Critical->value, array_column($group, 'level'), true);

        return new Incident(
            $group[0]['zone'],
            $group[0]['at'],
            $group[count($group) - 1]['at'],
            count($group),
            $sensors,
            $critical ? Severity::Critical : Severity::Warning,
        );
    }

    private static function isNoise(Incident $incident): bool
    {
        return $incident->severity === Severity::Warning
            && count($incident->sensors) === 1
            && $incident->count < self::NOISE_BELOW;
    }

    private static function minutes(string $time): int
    {
        [$h, $m] = explode(':', $time);

        return (int) $h * 60 + (int) $m;
    }
}
