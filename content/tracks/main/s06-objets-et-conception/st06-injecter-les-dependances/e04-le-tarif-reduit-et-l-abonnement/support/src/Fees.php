<?php

declare(strict_types=1);

interface FeePolicy
{
    public function fee(Price $price): Price;
}

final class NoFee implements FeePolicy
{
    public function fee(Price $price): Price
    {
        return Price::fromCents(0);
    }
}

final class FixedFee implements FeePolicy
{
    public function __construct(private readonly int $cents)
    {
        if ($cents < 0) {
            throw new InvalidArgumentException("Frais négatifs : $cents");
        }
    }

    public function fee(Price $price): Price
    {
        return Price::fromCents($this->cents);
    }
}

final class PercentFee implements FeePolicy
{
    public function __construct(private readonly int $percent, private readonly int $minimumCents)
    {
        if ($percent < 0 || $percent > 100) {
            throw new InvalidArgumentException("Pourcentage hors de 0 à 100 : $percent");
        }
        if ($minimumCents < 0) {
            throw new InvalidArgumentException("Minimum négatif : $minimumCents");
        }
    }

    public function fee(Price $price): Price
    {
        return Price::fromCents(max($this->minimumCents, (int) round($price->cents * $this->percent / 100)));
    }
}
