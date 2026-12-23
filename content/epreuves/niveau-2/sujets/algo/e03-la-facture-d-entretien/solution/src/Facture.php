<?php

declare(strict_types=1);

final class Facture
{
    /** @param list<int> $lignesHt */
    public static function totalTtc(array $lignesHt, int $taux): int
    {
        self::verifierTaux($taux);
        $ht = 0;
        foreach ($lignesHt as $ligne) {
            if ($ligne < 0) {
                throw new InvalidArgumentException('Une ligne de facture ne peut pas être négative.');
            }
            $ht += $ligne;
        }
        // Arrondi au plus proche, en entiers : ajouter la moitié du diviseur, puis la division entière.
        return $ht + intdiv($ht * $taux + 50, 100);
    }

    public static function htDepuisTtc(int $ttc, int $taux): int
    {
        self::verifierTaux($taux);
        if ($ttc < 0) {
            throw new InvalidArgumentException('Un montant ne peut pas être négatif.');
        }
        // TTC = HT × (100 + taux) / 100, donc HT = TTC × 100 / (100 + taux), arrondi au plus proche.
        $diviseur = 100 + $taux;
        return intdiv(2 * $ttc * 100 + $diviseur, 2 * $diviseur);
    }

    private static function verifierTaux(int $taux): void
    {
        if ($taux < 0 || $taux > 100) {
            throw new InvalidArgumentException('Le taux de TVA est un pourcentage entre 0 et 100.');
        }
    }
}
