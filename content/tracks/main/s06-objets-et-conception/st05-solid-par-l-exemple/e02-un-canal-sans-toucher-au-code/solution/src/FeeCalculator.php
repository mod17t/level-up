<?php

declare(strict_types=1);

final class FeeCalculator
{
    /** @var array<string, FeePolicy> */
    private readonly array $policies;

    /** @param array<string, FeePolicy> $policies */
    public function __construct(array $policies)
    {
        if ($policies === []) {
            throw new InvalidArgumentException('Au moins un canal de vente');
        }
        foreach ($policies as $channel => $policy) {
            if (!is_string($channel) || trim($channel) === '') {
                throw new InvalidArgumentException('Chaque canal a un nom');
            }
            if (!$policy instanceof FeePolicy) {
                throw new InvalidArgumentException("Le canal « $channel » n'a pas de politique de frais valide");
            }
        }
        $this->policies = $policies;
    }

    /** Les trois canaux d'aujourd'hui. */
    public static function standard(): self
    {
        return new self([
            'guichet' => new NoFee(),
            'web' => new PercentFee(5, 50),
            'telephone' => new FixedFee(150),
        ]);
    }

    /** @return list<string> */
    public function channels(): array
    {
        return array_keys($this->policies);
    }

    public function fee(string $channel, Price $price): Price
    {
        $policy = $this->policies[$channel] ?? throw new InvalidArgumentException("Canal inconnu : $channel");
        return $policy->fee($price);
    }
}
