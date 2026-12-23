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
        $duplicates = [];
        foreach ($ids as $i => $id) {
            foreach ($ids as $j => $other) {
                if ($i !== $j && $id === $other && !in_array($id, $duplicates, true)) {
                    $duplicates[] = $id;
                }
            }
        }
        sort($duplicates, SORT_STRING);
        return $duplicates;
    }
}
