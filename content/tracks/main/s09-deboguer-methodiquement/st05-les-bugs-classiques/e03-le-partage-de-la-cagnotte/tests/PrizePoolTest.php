<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class PrizePoolTest extends TestCase
{
    #[TestDox('Un partage qui tombe juste')]
    public function test_juste(): void
    {
        $this->assertSame([5000, 3000, 2000], PrizePool::split(10000, [50, 30, 20]));
    }

    #[TestDox('Le podium est payé, dans l\'ordre du classement')]
    public function test_podium(): void
    {
        $this->assertSame(
            ['Ours' => 5000, 'Loups' => 3000, 'Lions' => 2000],
            PrizePool::payout(['Ours', 'Loups', 'Lions', 'Cerfs'], 10000, [50, 30, 20]),
        );
    }
}
