<?php

declare(strict_types=1);

final class TelemetryParser
{
    /**
     * @param iterable<string> $lines
     * @return Generator<int, Reading>
     */
    public static function parse(iterable $lines): Generator
    {
        $number = 0;
        foreach ($lines as $raw) {
            $number++;
            $line = trim($raw);
            if ($line === '' || str_starts_with($line, '#')) {
                continue;
            }
            $fields = explode(';', $line);
            if (count($fields) !== 4 || !ctype_digit($fields[2])) {
                throw new InvalidArgumentException("Relevé illisible à la ligne $number : $line");
            }
            [$plate, $at, $km, $status] = $fields;
            yield $number => new Reading($plate, new DateTimeImmutable($at), (int) $km, $status);
        }
    }
}
