<?php

declare(strict_types=1);

final class Capped implements PricingRule
{
    public function __construct(private readonly PricingRule $rule, private readonly int $maxCents)
    {
        if ($maxCents < 0) {
            throw new InvalidArgumentException("Plafond négatif : $maxCents");
        }
    }

    public function apply(Price $price): Price
    {
        $result = $this->rule->apply($price);
        if ($price->cents - $result->cents > $this->maxCents) {
            return Price::fromCents($price->cents - $this->maxCents);
        }
        return $result;
    }
}
