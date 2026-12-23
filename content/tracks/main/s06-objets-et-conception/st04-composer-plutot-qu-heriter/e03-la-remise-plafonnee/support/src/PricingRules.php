<?php

declare(strict_types=1);

interface PricingRule
{
    public function apply(Price $price): Price;
}

final class NoDiscount implements PricingRule
{
    public function apply(Price $price): Price
    {
        return $price;
    }
}

final class PercentDiscount implements PricingRule
{
    public function __construct(private readonly int $percent)
    {
        if ($percent < 0 || $percent > 100) {
            throw new InvalidArgumentException("Pourcentage hors de 0 à 100 : $percent");
        }
    }

    public function apply(Price $price): Price
    {
        return $price->withDiscount($this->percent);
    }
}

final class FixedDiscount implements PricingRule
{
    public function __construct(private readonly int $cents)
    {
        if ($cents < 0) {
            throw new InvalidArgumentException("Remise négative : $cents");
        }
    }

    public function apply(Price $price): Price
    {
        return Price::fromCents(max(0, $price->cents - $this->cents));
    }
}
