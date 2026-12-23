<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class StreamsTest extends TestCase
{
    #[TestDox('filter garde les excès de vitesse')]
    public function test_filter(): void
    {
        $this->assertSame([140, 135], iterator_to_array(Streams::filter([90, 140, 110, 135], fn (int $v) => $v > 130), false));
    }

    #[TestDox('chunk découpe en paquets, le dernier plus petit')]
    public function test_chunk(): void
    {
        $this->assertSame([[1, 2], [3, 4], [5]], iterator_to_array(Streams::chunk([1, 2, 3, 4, 5], 2), false));
    }

    #[TestDox('take garde les premiers éléments')]
    public function test_take(): void
    {
        $this->assertSame(['a', 'b'], iterator_to_array(Streams::take(['a', 'b', 'c'], 2), false));
    }
}
