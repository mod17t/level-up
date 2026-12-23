<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RefundsTest extends TestCase
{
    private static function request(string $ticket, string $order, string $category, int $price, string $date): array
    {
        return ['ticket' => $ticket, 'order' => $order, 'category' => $category, 'price' => $price, 'requestedAt' => $date];
    }

    #[TestDox('L’exemple du ticket')]
    public function test_exemple(): void
    {
        $result = Refunds::process([
            self::request('B-1050', 'C-321', 'standard', 4500, '2026-06-12'),
            self::request('B-1042', 'C-317', 'standard', 4500, '2026-05-11'),
            self::request('B-1043', 'C-317', 'standard', 4500, '2026-05-30'),
            self::request('B-1077', 'C-320', 'reduit', 2000, '2026-05-25'),
        ], '2026-05-11');

        $this->assertSame(['C-317' => 8100, 'C-320' => 2000], $result['accepted']);
        $this->assertSame([['ticket' => 'B-1050', 'reason' => Refusal::Late]], $result['refused']);
    }

    #[TestDox('Une invitation et un doublon')]
    public function test_invitation_et_doublon(): void
    {
        $result = Refunds::process([
            self::request('B-2001', 'C-400', 'invitation', 0, '2026-05-12'),
            self::request('B-2002', 'C-400', 'reduit', 3000, '2026-05-12'),
            self::request('B-2002', 'C-400', 'reduit', 3000, '2026-05-13'),
        ], '2026-05-11');

        $this->assertSame(['C-400' => 3000], $result['accepted']);
        $this->assertSame([
            ['ticket' => 'B-2001', 'reason' => Refusal::Invitation],
            ['ticket' => 'B-2002', 'reason' => Refusal::Duplicate],
        ], $result['refused']);
    }
}
