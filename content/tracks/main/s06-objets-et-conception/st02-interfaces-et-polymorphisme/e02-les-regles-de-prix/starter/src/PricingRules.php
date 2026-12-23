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
    public function __construct(int $percent)
    {
        // À écrire.
    }

    public function apply(Price $price): Price
    {
        throw new LogicException('À écrire');
    }
}

final class FixedDiscount implements PricingRule
{
    public function __construct(int $cents)
    {
        // À écrire.
    }

    public function apply(Price $price): Price
    {
        throw new LogicException('À écrire');
    }
}
