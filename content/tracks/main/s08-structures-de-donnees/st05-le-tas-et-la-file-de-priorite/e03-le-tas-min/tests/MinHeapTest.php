<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class MinHeapTest extends TestCase
{
    #[TestDox('Les valeurs ressortent de la plus petite à la plus grande')]
    public function test_ordre(): void
    {
        $h = new MinHeap();
        foreach ([5, 3, 8, 1, 4] as $x) {
            $h->insert($x);
        }
        $out = [];
        while ($h->count() > 0) {
            $out[] = $h->extract();
        }
        $this->assertSame([1, 3, 4, 5, 8], $out);
    }

    #[TestDox('Un tas vide refuse de rendre un minimum')]
    public function test_vide(): void
    {
        $this->expectException(UnderflowException::class);
        (new MinHeap())->extract();
    }
}
