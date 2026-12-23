<?php
// mutant: l'acquittement

declare(strict_types=1);

final class Escalation
{
    /**
     * Qui prévenir pour une alerte ouverte depuis $minutes minutes, à l'heure $time (HH:MM).
     *
     * - Une alerte acquittée ne prévient plus personne.
     * - Avertissement : personne pendant les 15 premières minutes, puis un e-mail, puis un SMS à partir de 60 minutes.
     * - Critique : un SMS tout de suite, l'astreinte à partir de 30 minutes.
     * - La nuit (de 22:00 inclus à 06:00 exclu), un e-mail devient un SMS.
     *
     * @return 'personne'|'email'|'sms'|'astreinte'
     */
    public static function notify(string $severity, int $minutes, bool $acknowledged, string $time): string
    {
        if ($acknowledged && $severity !== 'critical') {
            return 'personne';
        }
        if ($severity === 'critical') {
            $who = $minutes >= 30 ? 'astreinte' : 'sms';
        } elseif ($minutes >= 60) {
            $who = 'sms';
        } elseif ($minutes >= 15) {
            $who = 'email';
        } else {
            $who = 'personne';
        }
        $night = $time >= '22:00' || $time < '06:00';

        return $who === 'email' && $night ? 'sms' : $who;
    }
}
