<?php

final class PipelinePlan
{
    /**
     * @param list<string> $stages
     * @param array<string, array{stage: string, duration: int, needs?: list<string>}> $jobs
     * @return array{jobs: array<string, array{start: int, end: int}>, duration: int, critical: list<string>}
     */
    public static function schedule(array $stages, array $jobs): array
    {
        $result = [];
        $time = 0;
        foreach ($stages as $stage) {
            $longest = 0;
            foreach ($jobs as $name => $job) {
                if ($job['stage'] === $stage) {
                    $result[$name] = ['start' => $time, 'end' => $time + $job['duration']];
                    $longest = max($longest, $job['duration']);
                }
            }
            $time += $longest;
        }
        ksort($result);
        return ['jobs' => $result, 'duration' => $time, 'critical' => []];
    }
}
