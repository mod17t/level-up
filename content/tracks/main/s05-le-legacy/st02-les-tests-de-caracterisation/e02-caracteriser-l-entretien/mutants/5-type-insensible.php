<?php
// mutant: le type « Garantie » avec une majuscule est aussi exclu

declare(strict_types=1);

/** Coût d'entretien retenu pour le TCO. Code de 2014 : son comportement est à figer, pas à corriger. */
final class LegacyMaintenance
{
    /** @param list<array{type: string, amount: float}> $invoices */
    public static function total(array $invoices): float
    {
        $total = 0.0;
        foreach ($invoices as $invoice) {
            if (strtolower($invoice['type']) === 'garantie') {
                continue;
            }
            if ($invoice['amount'] > 1000) {
                $total += $invoice['amount'] * 0.8;
            } else {
                $total += $invoice['amount'];
            }
        }
        return round($total, 2);
    }
}
