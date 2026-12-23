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
        return ['prefix' => 0, 'sorted' => false, 'covering' => false];
    }
}
