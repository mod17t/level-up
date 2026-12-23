<?php

declare(strict_types=1);

final class Segments
{
    /**
     * @param list<int> $starts débuts des segments, triés par ordre croissant, sans doublon
     * @return int indice du dernier segment commencé au plus tard à $t, ou -1
     */
    public static function find(array $starts, int $t): int
    {
        return -1;
    }
}
