<?php

final class IndexAdvisor
{
    /**
     * @param list<string> $index
     * @param array{equals?: list<string>, range?: ?string, orderBy?: list<string>, select?: list<string>} $query
     * @return array{prefix: int, sorted: bool, covering: bool}
     */
    public static function analyze(array $index, array $query): array
    {
        if (count(array_unique($index)) !== count($index)) {
            throw new InvalidArgumentException('colonne en double dans l\'index');
        }
        $equals = $query['equals'] ?? [];
        $range = $query['range'] ?? null;
        $orderBy = $query['orderBy'] ?? [];
        $select = $query['select'] ?? [];

        $prefix = 0;
        while ($prefix < count($index) && in_array($index[$prefix], $equals, true)) {
            $prefix++;
        }
        if ($range !== null && ($index[$prefix] ?? null) === $range) {
            $prefix++;
        }

        $free = fn (array $cols): array => array_values(array_filter($cols, fn ($c) => !in_array($c, $equals, true)));
        $wanted = $free($orderBy);
        $sorted = array_slice($free($index), 0, count($wanted)) === $wanted;

        $used = array_merge($equals, $range === null ? [] : [$range], $orderBy, $select);
        $available = array_merge($index, ['id']);
        $covering = true;
        foreach ($used as $col) {
            if ($col === '*' || !in_array($col, $available, true)) {
                $covering = false;
            }
        }

        return ['prefix' => $prefix, 'sorted' => $sorted, 'covering' => $covering];
    }
}
