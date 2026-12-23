<?php

/**
 * tarifs.inc.php — écrit en 2013. Utilisé par la page de devis, la facturation et l’export comptable.
 */
function calcul_tarif($type, $jours, $km, $client = '')
{
    if ($jours <= 0) return 0;
    if ($type == 'citadine') { $prix = 35; $inclus = 100; $sup = 0.25; }
    elseif ($type == 'utilitaire') { $prix = 60; $inclus = 150; $sup = 0.35; }
    else { $prix = 45; $inclus = 120; $sup = 0.30; }
    $total = $prix * $jours;
    if ($jours >= 7) {
        $total = $total - $prix;
    }
    $kmInclus = $inclus * $jours;
    if ($km > $kmInclus) {
        $total = $total + ($km - $kmInclus) * $sup;
    }
    if ($client == 'pro' && $type != 'utilitaire') {
        $total = $total * 0.9;
    }
    if ($client == 'fidele') {
        $total = $total - 10;
        if ($total < 0) $total = 0;
    }
    return round($total, 2);
}

// La structure à mettre en place : déplace le calcul ici, puis fais déléguer calcul_tarif.

enum VehicleType: string
{
    case Citadine = 'citadine';
    case Utilitaire = 'utilitaire';
    case Berline = 'berline';

    public static function fromLabel(string $label): self
    {
        return self::Berline;
    }
}

final class RentalPricing
{
    public static function base(VehicleType $type, int $days): float
    {
        return 0.0;
    }

    public static function extraKm(VehicleType $type, int $days, int $km): float
    {
        return 0.0;
    }

    public static function total(VehicleType $type, int $days, int $km, string $client = ''): float
    {
        return 0.0;
    }
}
