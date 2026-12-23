<?php

declare(strict_types=1);

final class Rules
{
    /**
     * @param list<array{id: string, start: int, end: int}> $rules plages [start, end) en minutes depuis minuit
     * @return list<string> identifiants des règles qui en chevauchent au moins une autre, triés
     */
    public static function overlapping(array $rules): array
    {
        return [];
    }
}
