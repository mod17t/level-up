<?php

declare(strict_types=1);

final class VersionConstraint
{
    public static function satisfies(string $constraint, string $version): bool
    {
        if (preg_match('/^(\d+)\.(\d+)\.(\d+)$/', $version, $v) !== 1) {
            throw new InvalidArgumentException("Version illisible : $version");
        }
        $candidate = [(int) $v[1], (int) $v[2], (int) $v[3]];
        [$low, $high] = self::range($constraint);
        return $low <= $candidate && $candidate < $high;
    }

    /** @return array{list<int>, list<int>} borne basse incluse, borne haute exclue */
    private static function range(string $constraint): array
    {
        if (preg_match('/^(\d+)\.(\d+)\.\*$/', $constraint, $m) === 1) {
            [$x, $y] = [(int) $m[1], (int) $m[2]];
            return [[$x, $y, 0], [$x, $y + 1, 0]];
        }
        if (preg_match('/^([\^~]?)(\d+)(?:\.(\d+))?(?:\.(\d+))?$/', $constraint, $m) !== 1) {
            throw new InvalidArgumentException("Contrainte illisible : $constraint");
        }
        $op = $m[1];
        $parts = count(array_filter([$m[2], $m[3] ?? '', $m[4] ?? ''], fn (string $p) => $p !== ''));
        $x = (int) $m[2];
        $y = (int) ($m[3] ?? 0);
        $z = (int) ($m[4] ?? 0);
        $low = [$x, $y, $z];

        return match ($op) {
            '' => $parts === 3 ? [$low, [$x, $y, $z + 1]] : throw new InvalidArgumentException("Contrainte illisible : $constraint"),
            '^' => match (true) {
                $x > 0 => [$low, [$x + 1, 0, 0]],
                $y > 0 => [$low, [0, $y + 1, 0]],
                $parts === 3 => [$low, [0, 0, $z + 1]],
                $parts === 2 => [$low, [0, 1, 0]],
                default => [$low, [1, 0, 0]],
            },
            '~' => $parts === 3 ? [$low, [$x, $y + 1, 0]] : [$low, [$x + 1, 0, 0]],
        };
    }
}
