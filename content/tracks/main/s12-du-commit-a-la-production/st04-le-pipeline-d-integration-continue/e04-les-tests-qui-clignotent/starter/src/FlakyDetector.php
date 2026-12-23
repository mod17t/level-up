<?php

final class FlakyDetector
{
    /**
     * @param list<array{commit: string, test: string, result: string}> $runs
     * @return array<string, string>
     */
    public static function verdicts(array $runs): array
    {
        $verdicts = [];
        foreach ($runs as $run) {
            $verdicts[$run['test']] = $run['result'] === 'pass' ? 'stable' : "cassé:{$run['commit']}";
        }
        return $verdicts;
    }
}
