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
    private const FULL_UNTIL = 14;
    private const PARTIAL_UNTIL = 30;
    private const PARTIAL_PERCENT = 80;

    /**
     * @param list<array{ticket: string, order: string, category: string, price: int, requestedAt: string}> $requests
     * @return array{accepted: array<string, int>, refused: list<array{ticket: string, reason: Refusal}>}
     */
    public static function process(array $requests, string $announcedAt): array
    {
        $announced = new DateTimeImmutable($announcedAt);
        $seen = [];
        $accepted = [];
        $refused = [];
        foreach ($requests as $request) {
            $ticket = $request['ticket'];
            if (isset($seen[$ticket])) {
                $refused[] = ['ticket' => $ticket, 'reason' => Refusal::Duplicate];
                continue;
            }
            $seen[$ticket] = true;
            $days = self::daysBetween($announced, new DateTimeImmutable($request['requestedAt']));
            $refusal = self::refusal($request['category'], $days);
            if ($refusal !== null) {
                $refused[] = ['ticket' => $ticket, 'reason' => $refusal];
                continue;
            }
            $order = $request['order'];
            $accepted[$order] = ($accepted[$order] ?? 0) + self::amount($request['price'], $days);
        }
        ksort($accepted, SORT_STRING);

        return ['accepted' => $accepted, 'refused' => $refused];
    }

    private static function daysBetween(DateTimeImmutable $from, DateTimeImmutable $to): int
    {
        $diff = $from->diff($to);

        return $diff->invert ? -$diff->days : $diff->days;
    }

    private static function refusal(string $category, int $days): ?Refusal
    {
        return match (true) {
            $days < 0 => Refusal::InvalidDate,
            $category === 'invitation' => Refusal::Invitation,
            $days > self::PARTIAL_UNTIL => Refusal::Late,
            default => null,
        };
    }

    private static function amount(int $price, int $days): int
    {
        return $days <= self::FULL_UNTIL ? $price : intdiv($price * self::PARTIAL_PERCENT, 100);
    }
}
