<?php

declare(strict_types=1);

final class Duplicates
{
    /**
     * @param list<string> $ids identifiants d'événements, dans l'ordre de réception
     * @return list<string> identifiants présents au moins deux fois, une fois chacun, triés
     */
    public static function find(array $ids): array
    {
        $seen = [];
        $duplicates = [];
        foreach ($ids as $id) {
            if (isset($seen[$id])) {
                $duplicates[$id] = true;
            } else {
                $seen[$id] = true;
            }
        }
        $result = array_map('strval', array_keys($duplicates));
        sort($result, SORT_STRING);
        return $result;
    }
}
