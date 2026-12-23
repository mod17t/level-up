<?php

declare(strict_types=1);

final readonly class Reading
{
    public function __construct(
        public string $plate,
        public DateTimeImmutable $at,
        public int $km,
        public string $status,
    ) {}
}
