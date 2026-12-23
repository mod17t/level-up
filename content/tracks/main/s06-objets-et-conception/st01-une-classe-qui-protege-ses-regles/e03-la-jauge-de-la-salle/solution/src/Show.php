<?php

declare(strict_types=1);

final class Show
{
    private readonly string $title;
    private readonly int $capacity;
    private int $booked = 0;

    public function __construct(string $title, int $capacity)
    {
        $title = trim($title);
        if ($title === '') {
            throw new InvalidArgumentException('Un spectacle a un titre');
        }
        if ($capacity < 1) {
            throw new InvalidArgumentException("Capacité invalide : $capacity");
        }
        $this->title = $title;
        $this->capacity = $capacity;
    }

    public function title(): string
    {
        return $this->title;
    }

    public function capacity(): int
    {
        return $this->capacity;
    }

    public function booked(): int
    {
        return $this->booked;
    }

    public function remaining(): int
    {
        return $this->capacity - $this->booked;
    }

    public function book(int $seats): void
    {
        if ($seats < 1) {
            throw new InvalidArgumentException("Nombre de places invalide : $seats");
        }
        if ($seats > $this->remaining()) {
            throw new DomainException("Plus que {$this->remaining()} place(s) pour « {$this->title} »");
        }
        $this->booked += $seats;
    }

    public function cancel(int $seats): void
    {
        if ($seats < 1) {
            throw new InvalidArgumentException("Nombre de places invalide : $seats");
        }
        if ($seats > $this->booked) {
            throw new DomainException("Seulement {$this->booked} place(s) réservée(s) à annuler");
        }
        $this->booked -= $seats;
    }
}
