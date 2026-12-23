<?php

declare(strict_types=1);

enum Refusal: string
{
    case Duplicate = 'doublon';
    case InvalidDate = 'date invalide';
    case Invitation = 'invitation';
    case Late = 'hors délai';
}

final class Refunds
{
    /**
     * @param list<array{ticket: string, order: string, category: string, price: int, requestedAt: string}> $requests
     * @return array{accepted: array<string, int>, refused: list<array{ticket: string, reason: Refusal}>}
     */
    public static function process(array $requests, string $announcedAt): array
    {
        return ['accepted' => [], 'refused' => []];
    }
}
