<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RingBufferTest extends TestCase
{
    #[TestDox('Tant qu\'il n\'est pas plein, il garde tout dans l\'ordre')]
    public function test_pas_plein(): void
    {
        $b = new RingBuffer(3);
        $b->push('a');
        $b->push('b');
        $this->assertSame(['a', 'b'], $b->toArray());
        $this->assertSame('a', $b->oldest());
    }

    #[TestDox('Plein, il écrase le plus ancien')]
    public function test_plein(): void
    {
        $b = new RingBuffer(3);
        foreach (['a', 'b', 'c', 'd'] as $x) {
            $b->push($x);
        }
        $this->assertSame(['b', 'c', 'd'], $b->toArray());
        $this->assertSame(3, $b->count());
    }
}
