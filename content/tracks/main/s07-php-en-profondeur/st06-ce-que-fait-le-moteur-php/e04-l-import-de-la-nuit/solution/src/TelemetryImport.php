<?php

declare(strict_types=1);

final class TelemetryImport
{
    private const DATE_FORMAT = '!Y-m-d\TH:i:s';

    /** @param iterable<string> $lines */
    public static function run(iterable $lines): ImportReport
    {
        $imported = 0;
        /** @var array<int, string> $rejected */
        $rejected = [];
        /** @var array<string, array{int, int}> $range plaque => [premier km, dernier km] */
        $range = [];

        $number = 0;
        foreach ($lines as $raw) {
            $number++;
            $line = trim($raw);
            if ($line === '' || str_starts_with($line, '#')) {
                continue;
            }
            $reason = self::reject($line, $range);
            if ($reason !== null) {
                $rejected[$number] = $reason;
                continue;
            }
            [$plate, , $km] = explode(';', $line);
            $km = (int) $km;
            $range[$plate] = [$range[$plate][0] ?? $km, $km];
            $imported++;
        }

        $distances = array_map(fn (array $r) => $r[1] - $r[0], $range);
        return new ImportReport($imported, $rejected, $distances);
    }

    /** @param array<string, array{int, int}> $range */
    private static function reject(string $line, array $range): ?string
    {
        $fields = explode(';', $line);
        if (count($fields) !== 4) {
            return 'format';
        }
        [$plate, $at, $km, $status] = $fields;
        $date = DateTimeImmutable::createFromFormat(self::DATE_FORMAT, $at);
        if (trim($plate) === '' || $date === false || $date->format('Y-m-d\TH:i:s') !== $at || !ctype_digit($km)) {
            return 'format';
        }
        if (VehicleStatus::tryFrom($status) === null) {
            return 'statut';
        }
        if (isset($range[$plate]) && (int) $km < $range[$plate][1]) {
            return 'compteur';
        }
        return null;
    }
}
