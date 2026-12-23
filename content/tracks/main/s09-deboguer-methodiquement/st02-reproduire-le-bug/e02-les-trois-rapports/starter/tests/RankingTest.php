<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RankingTest extends TestCase
{
    #[TestDox('Une victoire place le vainqueur devant')]
    public function test_victoire(): void
    {
        $this->assertSame(['Lions', 'Ours'], Ranking::of([['Lions', 'Ours', 2, 0], ['Ours', 'Lions', 1, 1]]));
    }

    // Un test par rapport de bug.
}
