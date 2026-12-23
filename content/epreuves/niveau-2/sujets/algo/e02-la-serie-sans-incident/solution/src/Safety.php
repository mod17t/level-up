<?php

declare(strict_types=1);

final class Safety
{
    /** @param list<int> $incidentDays */
    public static function longestStreak(int $days, array $incidentDays): int
    {
        $incidents = array_values(array_unique($incidentDays));
        sort($incidents);
        $best = 0;
        $previous = 0;
        foreach ($incidents as $day) {
            $best = max($best, $day - $previous - 1);
            $previous = $day;
        }
        return max($best, $days - $previous);
    }
}
