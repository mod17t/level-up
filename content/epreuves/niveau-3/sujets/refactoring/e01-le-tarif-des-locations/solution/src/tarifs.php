<?php

/**
 * tarifs.inc.php — écrit en 2013. Utilisé par la page de devis, la facturation et l’export comptable.
 * Le calcul est dans RentalPricing ; cette fonction reste pour les appelants existants.
 */
function calcul_tarif($type, $jours, $km, $client = '')
{
    return RentalPricing::total(VehicleType::fromLabel((string) $type), (int) $jours, (int) $km, (string) $client);
}

enum VehicleType: string
{
    case Citadine = 'citadine';
    case Utilitaire = 'utilitaire';
    case Berline = 'berline';

    /** Un libellé inconnu est tarifé comme une berline, comme dans l’ancien code. */
    public static function fromLabel(string $label): self
    {
        return self::tryFrom($label) ?? self::Berline;
    }

    public function dailyPrice(): int
    {
        return match ($this) {
            self::Citadine => 35,
            self::Utilitaire => 60,
            self::Berline => 45,
        };
    }

    public function includedKmPerDay(): int
    {
        return match ($this) {
            self::Citadine => 100,
            self::Utilitaire => 150,
            self::Berline => 120,
        };
    }

    public function extraKmPrice(): float
    {
        return match ($this) {
            self::Citadine => 0.25,
            self::Utilitaire => 0.35,
            self::Berline => 0.30,
        };
    }
}

final class RentalPricing
{
    private const FREE_DAY_FROM = 7;
    private const PRO_RATE = 0.9;
    private const LOYALTY_DISCOUNT = 10;

    /** Le prix des jours, un jour offert à partir de 7 jours. */
    public static function base(VehicleType $type, int $days): float
    {
        $paidDays = $days >= self::FREE_DAY_FROM ? $days - 1 : $days;

        return (float) ($type->dailyPrice() * $paidDays);
    }

    /** Les kilomètres au-delà du forfait inclus. */
    public static function extraKm(VehicleType $type, int $days, int $km): float
    {
        $included = $type->includedKmPerDay() * $days;

        return $km > $included ? ($km - $included) * $type->extraKmPrice() : 0.0;
    }

    public static function total(VehicleType $type, int $days, int $km, string $client = ''): float
    {
        if ($days <= 0) {
            return 0.0;
        }
        $total = self::base($type, $days) + self::extraKm($type, $days, $km);
        if ($client === 'pro' && $type !== VehicleType::Utilitaire) {
            $total *= self::PRO_RATE;
        }
        if ($client === 'fidele') {
            $total = max(0, $total - self::LOYALTY_DISCOUNT);
        }

        return round($total, 2);
    }
}
