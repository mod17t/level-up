<?php

declare(strict_types=1);

final class Rentabilite
{
    /** Plus petit nombre de joueurs qui couvre les dépenses, ou null si c'est impossible. */
    public static function seuil(int $fraisFixes, int $prix, int $cout): ?int
    {
        self::positifs($fraisFixes, $prix, $cout);
        $marge = $prix - $cout; // ce que chaque joueur rapporte de plus que ce qu'il coûte
        if ($fraisFixes === 0) {
            return 0;
        }
        if ($marge <= 0) {
            return null;
        }
        // marge × n ≥ fraisFixes : arrondi vers le haut, en entiers exacts.
        return intdiv($fraisFixes + $marge - 1, $marge);
    }

    /** Plus petit prix d'inscription (centimes) qui couvre les dépenses avec $joueurs joueurs. */
    public static function prixMinimal(int $fraisFixes, int $cout, int $joueurs): int
    {
        self::positifs($fraisFixes, $cout);
        if ($joueurs < 1) {
            throw new InvalidArgumentException('Il faut au moins un joueur pour fixer un prix.');
        }
        // prix × joueurs ≥ fraisFixes + cout × joueurs ⇔ prix ≥ cout + fraisFixes / joueurs.
        return $cout + intdiv($fraisFixes + $joueurs - 1, $joueurs);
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
