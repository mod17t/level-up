<?php

declare(strict_types=1);

final readonly class ImportReport
{
    /**
     * @param array<int, string> $rejected numéro de ligne => motif ('format', 'statut' ou 'compteur')
     * @param array<string, int> $distances plaque => kilomètres parcourus entre son premier et son dernier relevé importés
     */
    public function __construct(
        public int $imported,
        public array $rejected,
        public array $distances,
    ) {}
}
