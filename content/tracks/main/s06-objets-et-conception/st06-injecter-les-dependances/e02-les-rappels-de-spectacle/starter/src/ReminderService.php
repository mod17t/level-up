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
        // À écrire.
        throw new LogicException('À écrire');
    }
}
