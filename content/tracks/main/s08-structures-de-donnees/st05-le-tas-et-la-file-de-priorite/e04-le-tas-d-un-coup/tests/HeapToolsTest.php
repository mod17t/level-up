<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class HeapToolsTest extends TestCase
{
    #[TestDox("L'exemple du ticket : construction du tas")]
    public function test_heapify_exemple(): void
    {
        $this->assertSame([1, 3, 2, 5, 9, 8, 7], HeapTools::heapify([5, 3, 8, 1, 9, 2, 7]));
    }

    #[TestDox("L'exemple du ticket : tri par tas")]
    public function test_tri_exemple(): void
    {
        $this->assertSame([1, 2, 3, 5, 7, 8, 9], HeapTools::heapSort([5, 3, 8, 1, 9, 2, 7]));
    }
}
