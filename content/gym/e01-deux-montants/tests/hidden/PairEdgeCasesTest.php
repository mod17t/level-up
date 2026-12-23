<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class PairEdgeCasesTest extends TestCase
{
    #[TestDox('Plusieurs paires possibles')]
    public function test_plusieurs_paires(): void
    {
        $this->assertSame([1, 3], Pair::find([100, 300, 600, 700, 900], 1000), 'La paire attendue est celle dont le second ticket arrive le plus tôt.');
        $this->assertSame([0, 2], Pair::find([300, 300, 700], 1000), 'À second ticket égal, le premier ticket le plus tôt.');
    }

    #[TestDox('Liste vide')]
    public function test_liste_vide(): void
    {
        $this->assertNull(Pair::find([], 0), 'Sans ticket, aucune paire.');
    }

    #[TestDox('100 000 tickets')]
    public function test_volume(): void
    {
        $amounts = range(1, 100_000);
        $t = hrtime(true);
        $this->assertSame([99_997, 99_998], Pair::find($amounts, 199_997), 'La paire trouvée est fausse.');
        $ms = (hrtime(true) - $t) / 1e6;
        $this->assertLessThan(1000, $ms, sprintf('100 000 tickets en %d ms : trop lent.', $ms));
    }
}
