<?php

declare(strict_types=1);

final class Price
{
    private function __construct(public readonly int $cents) {}

    public static function fromCents(int $cents): self
    {
        if ($cents < 0) {
            throw new InvalidArgumentException("Un prix ne peut pas être négatif : $cents");
        }
        return new self($cents);
    }

    public function add(Price $other): self
    {
        return new self($this->cents + $other->cents);
    }

    public function multiply(int $quantity): self
    {
        if ($quantity < 0) {
            throw new InvalidArgumentException("Quantité négative : $quantity");
        }
        return new self($this->cents * $quantity);
    }

    public function withDiscount(int $percent): self
    {
        if ($percent < 0 || $percent > 100) {
            throw new InvalidArgumentException("Remise hors de 0 à 100 : $percent");
        }
        return new self((int) round($this->cents * (100 - $percent) / 100));
    }

    public function format(): string
    {
        return number_format($this->cents / 100, 2, ',', ' ') . ' €';
    }
}
