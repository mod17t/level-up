<?php

declare(strict_types=1);

final class TicketPricing
{
    /** @var array<string, PricingRule> */
    private readonly array $categories;

    /** @param array<string, PricingRule> $categories */
    public function __construct(array $categories, private readonly FeeCalculator $fees)
    {
        if ($categories === []) {
            throw new InvalidArgumentException('Au moins une catégorie de tarif');
        }
        foreach ($categories as $name => $rule) {
            if (!is_string($name) || trim($name) === '') {
                throw new InvalidArgumentException('Chaque catégorie a un nom');
            }
            if (!$rule instanceof PricingRule) {
                throw new InvalidArgumentException("La catégorie « $name » n'a pas de règle de prix valide");
            }
        }
        $this->categories = $categories;
    }

    public static function standard(): self
    {
        return new self([
            'plein' => new NoDiscount(),
            'reduit' => new PercentDiscount(30),
            'abonne' => new Capped(new PercentDiscount(20), 500),
        ], FeeCalculator::standard());
    }

    /** @return list<string> */
    public function categories(): array
    {
        return array_keys($this->categories);
    }

    public function quote(Price $base, string $category, string $channel, int $quantity): Price
    {
        if ($quantity < 1) {
            throw new InvalidArgumentException("Quantité invalide : $quantity");
        }
        $rule = $this->categories[$category] ?? throw new InvalidArgumentException("Catégorie inconnue : $category");
        $unit = $rule->apply($base);
        return $unit->add($this->fees->fee($channel, $unit))->multiply($quantity);
    }
}
