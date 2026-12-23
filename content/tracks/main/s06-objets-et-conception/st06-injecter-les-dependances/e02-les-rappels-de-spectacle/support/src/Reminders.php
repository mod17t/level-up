<?php

declare(strict_types=1);

interface Clock
{
    public function now(): DateTimeImmutable;
}

final class SystemClock implements Clock
{
    public function now(): DateTimeImmutable
    {
        return new DateTimeImmutable();
    }
}

interface Mailer
{
    public function send(string $to, string $subject, string $body): void;
}

final class Booking
{
    public function __construct(
        public readonly string $email,
        public readonly string $showTitle,
        public readonly DateTimeImmutable $startsAt,
    ) {}
}
