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
        // Une copie immuable : modify() renvoie une nouvelle date, $start n'est jamais touché.
        $date = DateTimeImmutable::createFromMutable($start);
        $dates = [];
        for ($i = 0; $i < $count; $i++) {
            $date = $date->modify("+{$everyDays} days");
            $dates[] = $date->format('Y-m-d');
        }

        return $dates;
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
