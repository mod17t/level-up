<?php

declare(strict_types=1);

final class ReminderService
{
    public function __construct(
        private readonly Clock $clock,
        private readonly Mailer $mailer,
    ) {}

    /** @param list<Booking> $bookings */
    public function sendReminders(array $bookings): int
    {
        $now = $this->clock->now();
        $limit = $now->modify('+48 hours');
        $sent = 0;
        foreach ($bookings as $booking) {
            if ($booking->startsAt <= $now || $booking->startsAt > $limit) {
                continue;
            }
            $when = $booking->startsAt->format('d/m/Y') . ' à ' . $booking->startsAt->format('H\hi');
            $this->mailer->send(
                $booking->email,
                'Rappel : ' . $booking->showTitle,
                "« {$booking->showTitle} » commence le $when.",
            );
            $sent++;
        }
        return $sent;
    }
}
