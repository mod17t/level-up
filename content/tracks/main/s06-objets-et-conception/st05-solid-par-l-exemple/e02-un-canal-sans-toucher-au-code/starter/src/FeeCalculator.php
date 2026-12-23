<?php

declare(strict_types=1);

final class FeeCalculator
{
    /** @param array<string, FeePolicy> $policies */
    public function __construct(array $policies)
    {
        // À écrire : vérifier la table, puis la garder.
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
        throw new LogicException('À écrire');
    }

    public function fee(string $channel, Price $price): Price
    {
        throw new LogicException('À écrire');
    }
}
