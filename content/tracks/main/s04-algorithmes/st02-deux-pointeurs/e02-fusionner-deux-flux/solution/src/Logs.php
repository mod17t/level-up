<?php

declare(strict_types=1);

final class Logs
{
    /**
     * @param list<array{at: int, what: string}> $main   journal principal, trié par at
     * @param list<array{at: int, what: string}> $backup journal de secours, trié par at
     * @return list<array{at: int, what: string}>
     */
    public static function merge(array $main, array $backup): array
    {
        $i = 0;
        $j = 0;
        $n = count($main);
        $m = count($backup);
        $out = [];
        while ($i < $n && $j < $m) {
            // <= : à heure égale, le principal passe d'abord.
            if ($main[$i]['at'] <= $backup[$j]['at']) {
                $out[] = $main[$i++];
            } else {
                $out[] = $backup[$j++];
            }
        }
        while ($i < $n) {
            $out[] = $main[$i++];
        }
        while ($j < $m) {
            $out[] = $backup[$j++];
        }
        return $out;
    }
}
