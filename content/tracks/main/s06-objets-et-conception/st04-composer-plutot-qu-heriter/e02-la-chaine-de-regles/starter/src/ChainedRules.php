<?php

declare(strict_types=1);

final class ChainedRules implements PricingRule
{
    /** @var list<PricingRule> */
    private readonly array $rules;

    public function __construct(PricingRule ...$rules)
    {
        $this->rules = $rules;
    }

    public function apply(Price $price): Price
    {
        // À écrire.
        throw new LogicException('À écrire');
    }
}
