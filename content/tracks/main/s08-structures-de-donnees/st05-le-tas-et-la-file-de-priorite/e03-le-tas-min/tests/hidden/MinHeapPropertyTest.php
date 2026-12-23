<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class MinHeapPropertyTest extends TestCase
{
    private static function assertHeap(MinHeap $h): void
    {
        $items = (new ReflectionProperty(MinHeap::class, 'items'))->getValue($h);
        self::assertTrue(array_is_list($items), 'Les cases doivent rester numérotées 0, 1, 2…');
        $broken = null;
        for ($i = 1; $i < count($items) && $broken === null; $i++) {
            if ($items[intdiv($i - 1, 2)] > $items[$i]) {
                $broken = $i;
            }
        }
        self::assertNull($broken, "La règle du tas est violée en case $broken");
    }

    #[TestDox('Un seul élément, puis vide')]
    public function test_un(): void
    {
        $h = new MinHeap();
        $h->insert(7);
        $this->assertSame(7, $h->extract());
        $this->assertSame(0, $h->count());
        $this->assertNull($h->peek());
        $h->insert(3);
        $this->assertSame(3, $h->peek());
    }

    #[TestDox('Doublons et valeurs négatives')]
    public function test_doublons(): void
    {
        $h = new MinHeap();
        foreach ([2, -1, 2, 0, -1, 2] as $x) {
            $h->insert($x);
        }
        $out = [];
        while ($h->count() > 0) {
            $out[] = $h->extract();
            self::assertHeap($h);
        }
        $this->assertSame([-1, -1, 0, 2, 2, 2], $out);
    }

    #[TestDox('Mélange d\'ajouts et de retraits : la règle du tas tient toujours')]
    public function test_melange(): void
    {
        mt_srand(11);
        $h = new MinHeap();
        $reference = [];
        for ($step = 0; $step < 1500; $step++) {
            if ($reference === [] || mt_rand(0, 2) > 0) {
                $x = mt_rand(-500, 500);
                $h->insert($x);
                $reference[] = $x;
            } else {
                sort($reference);
                $this->assertSame(array_shift($reference), $h->extract());
            }
            if ($step % 100 === 0) {
                self::assertHeap($h);
            }
        }
        $this->assertSame(count($reference), $h->count());
    }

    #[TestDox('Le cas où seul l\'enfant droit est plus petit')]
    public function test_enfant_droit(): void
    {
        $h = new MinHeap();
        foreach ([1, 5, 2, 6, 7, 3] as $x) {
            $h->insert($x);
        }
        $this->assertSame(1, $h->extract());
        self::assertHeap($h);
        $this->assertSame(2, $h->extract());
        $this->assertSame(3, $h->extract());
    }

    #[TestDox('100 000 ajouts et retraits en moins de 2 secondes')]
    public function test_volume(): void
    {
        $h = new MinHeap();
        $start = microtime(true);
        for ($i = 100_000; $i > 0; $i--) {
            $h->insert(($i * 7919) % 100_003);
        }
        $previous = PHP_INT_MIN;
        $sorted = true;
        while ($h->count() > 0) {
            $x = $h->extract();
            $sorted = $sorted && $x >= $previous;
            $previous = $x;
        }
        $this->assertTrue($sorted, 'Les valeurs ne sortent pas dans l\'ordre croissant');
        $this->assertLessThan(2.0, microtime(true) - $start);
    }
}
