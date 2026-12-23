<?php

declare(strict_types=1);

final class Driver
{
    public function __construct(public readonly string $name) {}
}

final class Vehicle
{
    /** @param list<int> $readings relevés du compteur, du plus ancien au plus récent */
    public function __construct(
        public readonly string $plate,
        public readonly ?Driver $driver,
        public readonly array $readings,
    ) {}
}
