<?php

declare(strict_types=1);

final class ZoneStats
{
    /**
     * @param list<array{zone: string, camera: string}> $events
     * @return array<string, int> zone => nombre de détections, zones par ordre alphabétique
     */
    public static function byZone(array $events): array
    {
        $count = [];
        foreach ($events as $event) {
            $count[$event['zone']] ??= 0;
            $count[$event['zone']]++;
        }
        ksort($count, SORT_STRING);
        return $count;
    }
}
