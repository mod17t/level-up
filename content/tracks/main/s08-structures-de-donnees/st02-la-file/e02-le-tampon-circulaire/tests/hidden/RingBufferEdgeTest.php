<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RingBufferEdgeTest extends TestCase
{
    #[TestDox('Plusieurs tours complets')]
    public function test_tours(): void
    {
        $b = new RingBuffer(4);
        for ($i = 1; $i <= 11; $i++) {
            $b->push($i);
        }
        $this->assertSame([8, 9, 10, 11], $b->toArray());
        $this->assertSame(8, $b->oldest());
    }

    #[TestDox('Capacité 1 : seul le dernier reste')]
    public function test_capacite_un(): void
    {
        $b = new RingBuffer(1);
        $b->push('x');
        $b->push('y');
        $this->assertSame(['y'], $b->toArray());
        $this->assertSame('y', $b->oldest());
    }

    #[TestDox('Vide : liste vide, et pas de plus ancien')]
    public function test_vide(): void
    {
        $b = new RingBuffer(2);
        $this->assertSame([], $b->toArray());
        $this->expectException(UnderflowException::class);
        $b->oldest();
    }

    #[TestDox('null est un élément comme un autre')]
    public function test_null(): void
    {
        $b = new RingBuffer(2);
        $b->push(null);
        $this->assertSame(1, $b->count());
        $this->assertSame([null], $b->toArray());
    }

    #[TestDox('Le tableau interne garde sa taille, même après un million d\'ajouts')]
    public function test_taille_fixe(): void
    {
        $b = new RingBuffer(1000);
        for ($i = 0; $i < 1_000_000; $i++) {
            $b->push($i);
        }
        $slots = (new ReflectionProperty(RingBuffer::class, 'slots'))->getValue($b);
        $this->assertCount(1000, $slots);
        $this->assertSame(999_000, $b->oldest());
        $this->assertSame(999_999, $b->toArray()[999]);
    }
}
