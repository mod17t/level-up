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
        // À écrire.
        throw new LogicException('À écrire');
    }

    public function withDiscount(int $percent): self
    {
        // À écrire.
        throw new LogicException('À écrire');
    }

    public function format(): string
    {
        // À écrire.
        throw new LogicException('À écrire');
    }
}
