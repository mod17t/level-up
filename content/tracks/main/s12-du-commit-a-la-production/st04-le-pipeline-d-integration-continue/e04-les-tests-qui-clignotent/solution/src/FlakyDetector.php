<?php

final class FlakyDetector
{
    /**
     * @param list<array{commit: string, test: string, result: string}> $runs
     * @return array<string, string>
     */
    public static function verdicts(array $runs): array
    {
        $byTest = [];
        foreach ($runs as $run) {
            if ($run['result'] !== 'pass' && $run['result'] !== 'fail') {
                throw new InvalidArgumentException("résultat inconnu : {$run['result']}");
            }
            $byTest[$run['test']][] = $run;
        }
        ksort($byTest);

        $verdicts = [];
        foreach ($byTest as $test => $history) {
            $verdicts[$test] = self::verdict($history);
        }
        return $verdicts;
    }

    /** @param list<array{commit: string, test: string, result: string}> $history */
    private static function verdict(array $history): string
    {
        $seen = [];
        foreach ($history as $run) {
            $seen[$run['commit']][$run['result']] = true;
            if (count($seen[$run['commit']]) === 2) {
                return 'clignotant';
            }
        }

        $failures = array_filter($history, fn (array $run) => $run['result'] === 'fail');
        if ($failures === []) {
            return 'stable';
        }
        if (end($history)['result'] === 'pass') {
            return 'réparé';
        }

        $first = count($history) - 1;
        while ($first > 0 && $history[$first - 1]['result'] === 'fail') {
            $first--;
        }
        return 'cassé:' . $history[$first]['commit'];
    }
}
