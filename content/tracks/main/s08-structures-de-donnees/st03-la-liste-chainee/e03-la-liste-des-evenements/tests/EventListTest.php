<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class EventListTest extends TestCase
{
    #[TestDox('Ajouts en tête et en fin, dans l\'ordre')]
    public function test_ajouts(): void
    {
        $l = new EventList();
        $l->pushBack('b');
        $l->pushFront('a');
        $l->pushBack('c');
        $this->assertSame(['a', 'b', 'c'], $l->toArray());
        $this->assertSame(3, $l->count());
    }

    #[TestDox('Inverser la liste')]
    public function test_inverser(): void
    {
        $l = new EventList();
        foreach (['a', 'b', 'c'] as $x) {
            $l->pushBack($x);
        }
        $l->reverse();
        $this->assertSame(['c', 'b', 'a'], $l->toArray());
    }
}
