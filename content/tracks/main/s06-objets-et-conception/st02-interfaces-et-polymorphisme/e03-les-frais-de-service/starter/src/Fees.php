<?php

declare(strict_types=1);

/**
 * Frais de service pour un billet, en centimes, selon le canal de vente.
 * Recopiée dans l'écran de vente et dans l'API partenaires : à remplacer par des objets.
 */
function serviceFee(string $channel, int $cents): int
{
    return match ($channel) {
        'guichet' => 0,
        'web' => max(50, (int) round($cents * 5 / 100)),
        'telephone' => 150,
    };
}
