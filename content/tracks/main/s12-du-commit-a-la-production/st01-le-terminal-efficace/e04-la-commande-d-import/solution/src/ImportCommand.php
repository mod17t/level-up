<?php

final class ImportCommand
{
    private const USAGE = 'usage : fleet-import [--dry-run] [--since=AAAA-MM-JJ] <fichier.csv>';

    public function __construct(private FileReader $files, private ReadingSink $sink) {}

    /**
     * @param list<string> $args
     * @param resource $out
     * @param resource $err
     */
    public function run(array $args, $out, $err): int
    {
        $options = true;
        $dryRun = false;
        $since = null;
        $paths = [];

        foreach ($args as $arg) {
            if ($arg === '--') {
                break;
            }
            if ($arg === '--help') {
                fwrite($out, self::USAGE . "\n");
                return 0;
            }
        }

        foreach ($args as $arg) {
            if ($options && $arg === '--') {
                $options = false;
            } elseif ($options && $arg === '--dry-run') {
                $dryRun = true;
            } elseif ($options && str_starts_with($arg, '--since=')) {
                $since = substr($arg, strlen('--since='));
                if (!self::isDate($since)) {
                    return self::usageError($err, "date invalide : $since");
                }
            } elseif ($options && strlen($arg) > 1 && $arg[0] === '-') {
                return self::usageError($err, "option inconnue : $arg");
            } else {
                $paths[] = $arg;
            }
        }
        if (count($paths) !== 1) {
            return self::usageError($err, 'un fichier attendu');
        }

        $content = $this->files->read($paths[0]);
        if ($content === null) {
            fwrite($err, "fichier introuvable : {$paths[0]}\n");
            return 1;
        }

        $lines = preg_split('/\r?\n/', $content);
        if (($lines[0] ?? null) !== 'plate,read_on,km') {
            fwrite($err, "en-tête invalide\n");
            return 1;
        }

        $imported = 0;
        $ignored = 0;
        foreach (array_slice($lines, 1, null, true) as $index => $line) {
            if ($line === '') {
                continue;
            }
            $reason = self::problem($line);
            if ($reason !== null) {
                fwrite($err, 'ligne ' . ($index + 1) . " ignorée : $reason\n");
                $ignored++;
                continue;
            }
            [$plate, $readOn, $km] = explode(',', $line);
            if ($since !== null && $readOn < $since) {
                continue;
            }
            if (!$dryRun) {
                $this->sink->save($plate, $readOn, (int) $km);
            }
            fwrite($out, "$plate $readOn\n");
            $imported++;
        }

        fwrite($err, $dryRun ? "$imported relevé(s) à importer (simulation)\n" : "$imported relevé(s) importé(s)\n");
        return $ignored === 0 ? 0 : 1;
    }

    private static function problem(string $line): ?string
    {
        $fields = explode(',', $line);
        if (count($fields) !== 3) {
            return 'nombre de champs';
        }
        [$plate, $readOn, $km] = $fields;
        if ($plate === '') {
            return 'plaque manquante';
        }
        if (!self::isDate($readOn)) {
            return 'date invalide';
        }
        if (!ctype_digit($km)) {
            return 'kilométrage invalide';
        }
        return null;
    }

    private static function isDate(string $text): bool
    {
        $date = DateTimeImmutable::createFromFormat('!Y-m-d', $text);
        return $date !== false && $date->format('Y-m-d') === $text;
    }

    /** @param resource $err */
    private static function usageError($err, string $message): int
    {
        fwrite($err, "$message\n" . self::USAGE . "\n");
        return 2;
    }
}
