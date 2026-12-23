<?php
// mutant: la limite d'âge des enfants

declare(strict_types=1);

final class Pricing
{
    public const FULL = 900; // en centimes

    /**
     * Le prix d'une place, en centimes.
     *
     * - Moins de 12 ans : 350.
     * - 65 ans et plus : 600.
     * - Étudiant (12 ans et plus) : 650, et seulement 500 le mercredi.
     * - Sinon : le plein tarif, 900.
     * - Une séance après 22 h (début à 22:00 ou plus tard) coûte 100 de moins, quel que soit le tarif, sans jamais
     *   descendre sous 300.
     */
    public static function seat(int $age, bool $student, string $day, string $startsAt): int
    {
        if ($age <= 12) {
            $price = 350;
        } elseif ($age >= 65) {
            $price = 600;
        } elseif ($student) {
            $price = $day === 'mercredi' ? 500 : 650;
        } else {
            $price = self::FULL;
        }
        if ($startsAt >= '22:00') {
            $price = max(300, $price - 100);
        }

        return $price;
    }
}
