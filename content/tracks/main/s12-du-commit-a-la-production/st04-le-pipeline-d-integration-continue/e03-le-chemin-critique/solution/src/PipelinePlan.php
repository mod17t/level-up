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
        $waits = self::waits($stages, $jobs);

        $times = [];
        $cause = [];
        while (count($times) < count($jobs)) {
            $progress = false;
            foreach ($waits as $name => $predecessors) {
                if (isset($times[$name]) || array_diff($predecessors, array_keys($times)) !== []) {
                    continue;
                }
                $start = 0;
                $cause[$name] = null;
                foreach ($predecessors as $predecessor) {
                    if ($times[$predecessor]['end'] > $start) {
                        $start = $times[$predecessor]['end'];
                        $cause[$name] = $predecessor;
                    }
                }
                $times[$name] = ['start' => $start, 'end' => $start + $jobs[$name]['duration']];
                $progress = true;
            }
            if (!$progress) {
                $blocked = array_values(array_diff(array_keys($waits), array_keys($times)));
                throw new PipelineError('needs circulaires : ' . implode(', ', $blocked));
            }
        }
        ksort($times);

        $duration = 0;
        $last = null;
        foreach ($times as $name => $time) {
            if ($last === null || $time['end'] > $duration) {
                $duration = $time['end'];
                $last = $name;
            }
        }
        $critical = [];
        while ($last !== null) {
            array_unshift($critical, $last);
            $last = $times[$last]['start'] === 0 ? null : $cause[$last];
        }

        return ['jobs' => $times, 'duration' => $duration, 'critical' => $critical];
    }

    /**
     * @param list<string> $stages
     * @param array<string, array{stage: string, duration: int, needs?: list<string>}> $jobs
     * @return array<string, list<string>> job => jobs attendus, triés
     */
    private static function waits(array $stages, array $jobs): array
    {
        $rank = array_flip($stages);
        $names = array_keys($jobs);
        sort($names);

        $waits = [];
        foreach ($names as $name) {
            $stage = $jobs[$name]['stage'];
            if (!isset($rank[$stage])) {
                throw new PipelineError("job $name : stage inconnu $stage");
            }
            if (array_key_exists('needs', $jobs[$name])) {
                $needs = $jobs[$name]['needs'];
                sort($needs);
                foreach ($needs as $need) {
                    if (!isset($jobs[$need])) {
                        throw new PipelineError("job $name : needs inconnu $need");
                    }
                    if (($rank[$jobs[$need]['stage']] ?? PHP_INT_MAX) > $rank[$stage]) {
                        throw new PipelineError("job $name : needs $need, d'un stage postérieur");
                    }
                }
                $waits[$name] = $needs;
            } else {
                $waits[$name] = array_values(array_filter(
                    $names,
                    fn (string $other) => isset($rank[$jobs[$other]['stage']]) && $rank[$jobs[$other]['stage']] < $rank[$stage],
                ));
            }
        }
        return $waits;
    }
}
