<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class StreamsLazyTest extends TestCase
{
    /** Source infinie qui compte les éléments qu'on lui demande. */
    private static function naturals(int &$pulled): Generator
    {
        for ($i = 1; ; $i++) {
            $pulled++;
            yield $i;
        }
    }

    #[TestDox('take ne demande jamais un élément de trop à sa source')]
    public function test_take_exact(): void
    {
        $pulled = 0;
        $this->assertSame([1, 2, 3], iterator_to_array(Streams::take(self::naturals($pulled), 3), false));
        $this->assertSame(3, $pulled);
    }

    #[TestDox('take 0 ne demande rien à la source')]
    public function test_take_zero(): void
    {
        $pulled = 0;
        $this->assertSame([], iterator_to_array(Streams::take(self::naturals($pulled), 0), false));
        $this->assertSame(0, $pulled);
    }

    #[TestDox('take sur une source plus courte rend tout')]
    public function test_take_court(): void
    {
        $this->assertSame([1, 2], iterator_to_array(Streams::take([1, 2], 5), false));
    }

    #[TestDox('Les trois étapes se branchent sur une source infinie')]
    public function test_tuyau_infini(): void
    {
        $pulled = 0;
        $evens = Streams::filter(self::naturals($pulled), fn (int $n) => $n % 2 === 0);
        $batches = iterator_to_array(Streams::take(Streams::chunk($evens, 3), 2), false);
        $this->assertSame([[2, 4, 6], [8, 10, 12]], $batches);
        $this->assertSame(12, $pulled);
    }

    #[TestDox('Les clés de la source sont ignorées')]
    public function test_cles(): void
    {
        $this->assertSame([0, 1], array_keys(iterator_to_array(Streams::filter(['x' => 1, 'y' => 2, 'z' => 3], fn (int $v) => $v > 1))));
        $this->assertSame([0], array_keys(iterator_to_array(Streams::take(['x' => 1, 'y' => 2], 1))));
    }

    #[TestDox('chunk : paquets exacts, source vide')]
    public function test_chunk_limites(): void
    {
        $this->assertSame([[1, 2], [3, 4]], iterator_to_array(Streams::chunk([1, 2, 3, 4], 2), false));
        $this->assertSame([], iterator_to_array(Streams::chunk([], 3), false));
        $this->assertSame([[1], [2]], iterator_to_array(Streams::chunk([1, 2], 1), false));
    }

    #[TestDox('chunk : taille inférieure à 1 refusée')]
    public function test_chunk_taille(): void
    {
        $this->expectException(InvalidArgumentException::class);
        iterator_to_array(Streams::chunk([1, 2], 0));
    }

    #[TestDox('take : nombre négatif refusé')]
    public function test_take_negatif(): void
    {
        $this->expectException(InvalidArgumentException::class);
        iterator_to_array(Streams::take([1, 2], -1));
    }

    #[TestDox('Ce sont bien des générateurs')]
    public function test_generateurs(): void
    {
        $this->assertInstanceOf(Generator::class, Streams::filter([], fn () => true));
        $this->assertInstanceOf(Generator::class, Streams::chunk([], 1));
        $this->assertInstanceOf(Generator::class, Streams::take([], 1));
    }
}
