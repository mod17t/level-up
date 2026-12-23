<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RepartitionTest extends TestCase
{
    #[TestDox('17 équipes en poules de 4 : 5 poules, la dernière d’une seule équipe')]
    public function test_exemple_poules(): void
    {
        $this->assertSame(5, Repartition::poules(17, 4), 'Quatre poules ne placent que 16 équipes : il en faut une cinquième.');
        $this->assertSame(1, Repartition::derniere(17, 4), 'Après quatre poules de 4, il reste une équipe.');
    }

    #[TestDox('Les matchs tournent sur 3 terrains')]
    public function test_exemple_terrains(): void
    {
        $this->assertSame(
            [1, 2, 3, 1, 2],
            array_map(fn (int $m) => Repartition::terrain($m, 3), [1, 2, 3, 4, 5]),
            'Terrains 1, 2, 3, puis on recommence au terrain 1.'
        );
    }
}
