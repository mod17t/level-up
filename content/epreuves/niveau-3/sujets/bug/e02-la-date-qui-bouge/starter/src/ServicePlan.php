<?php

declare(strict_types=1);

final class ServicePlan
{
    /**
     * Les dates des $count prochaines révisions, au format AAAA-MM-JJ : une tous les $everyDays jours, la première
     * $everyDays jours après $start.
     *
     * @return list<string>
     */
    public static function upcoming(DateTime $start, int $count, int $everyDays): array
    {
        $dates = [];
        $date = $start;
        for ($i = 0; $i < $count; $i++) {
            $date->modify("+{$everyDays} days");
            $dates[] = $date;
        }

        return array_map(fn (DateTime $d) => $d->format('Y-m-d'), $dates);
    }

    /** Combien des $count prochaines révisions tombent un samedi ou un dimanche (le garage est fermé). */
    public static function onWeekends(DateTime $start, int $count, int $everyDays): int
    {
        $weekend = 0;
        foreach (self::upcoming($start, $count, $everyDays) as $day) {
            if ((int) (new DateTimeImmutable($day))->format('N') >= 6) {
                $weekend++;
            }
        }

        return $weekend;
    }
}
