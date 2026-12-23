<?php

declare(strict_types=1);

final class Rentabilite
{
    /** Plus petit nombre de joueurs qui couvre les dépenses, ou null si c'est impossible. */
    public static function seuil(int $fraisFixes, int $prix, int $cout): ?int
    {
        self::positifs($fraisFixes, $prix, $cout);
        $marge = $prix - $cout; // ce que chaque joueur rapporte de plus que ce qu'il coûte
        // À compléter.
        return null;
    }

    /** Plus petit prix d'inscription (centimes) qui couvre les dépenses avec $joueurs joueurs. */
    public static function prixMinimal(int $fraisFixes, int $cout, int $joueurs): int
    {
        self::positifs($fraisFixes, $cout);
        // À compléter.
        return 0;
    }

    private static function positifs(int ...$montants): void
    {
        foreach ($montants as $montant) {
            if ($montant < 0) {
                throw new InvalidArgumentException('Un montant ne peut pas être négatif.');
            }
        }
    }
}
