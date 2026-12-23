<?php

declare(strict_types=1);

final class Archives
{
    /**
     * @param list<int> $sizes tailles des segments en Mo, dans l'ordre d'enregistrement
     * @return int la plus petite capacité de disque (Mo) qui permet de tout archiver sur au plus $disks disques
     */
    public static function minCapacity(array $sizes, int $disks): int
    {
        return 0;
    }
}
