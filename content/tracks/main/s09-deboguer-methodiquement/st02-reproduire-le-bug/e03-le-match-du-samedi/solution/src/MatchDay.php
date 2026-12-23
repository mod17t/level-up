<?php

declare(strict_types=1);

final class MatchDay
{
    public function __construct(private readonly Clock $clock) {}

    public function next(): string
    {
        $today = $this->clock->now()
            ->setTimezone(new DateTimeZone('Europe/Paris'))
            ->setTime(0, 0);

        return $today->modify('next saturday')->format('Y-m-d');
    }
}
