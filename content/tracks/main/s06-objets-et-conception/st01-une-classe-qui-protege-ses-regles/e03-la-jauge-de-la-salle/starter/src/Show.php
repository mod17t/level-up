<?php

declare(strict_types=1);

final class Show
{
    public function __construct(string $title, int $capacity)
    {
        // À écrire.
    }

    public function title(): string
    {
        throw new LogicException('À écrire');
    }

    public function capacity(): int
    {
        throw new LogicException('À écrire');
    }

    public function booked(): int
    {
        throw new LogicException('À écrire');
    }

    public function remaining(): int
    {
        throw new LogicException('À écrire');
    }

    public function book(int $seats): void
    {
        throw new LogicException('À écrire');
    }

    public function cancel(int $seats): void
    {
        throw new LogicException('À écrire');
    }
}
