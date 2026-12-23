<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class FlakyDetectorTest extends TestCase
{
    /** @return array{commit: string, test: string, result: string} */
    public static function execution(string $commit, string $test, string $result): array
    {
        return ['commit' => $commit, 'test' => $test, 'result' => $result];
    }

    #[TestDox('Les quatre verdicts')]
    public function test_verdicts(): void
    {
        $runs = [
            self::execution('a1', 'ImportTest', 'pass'), self::execution('a1', 'ClockTest', 'fail'), self::execution('a1', 'ClockTest', 'pass'),
            self::execution('a1', 'MapTest', 'pass'), self::execution('b2', 'MapTest', 'fail'), self::execution('c3', 'MapTest', 'fail'),
            self::execution('b2', 'PdfTest', 'fail'), self::execution('c3', 'PdfTest', 'pass'), self::execution('c3', 'ImportTest', 'pass'),
        ];
        $this->assertSame(
            ['ClockTest' => 'clignotant', 'ImportTest' => 'stable', 'MapTest' => 'cassé:b2', 'PdfTest' => 'réparé'],
            FlakyDetector::verdicts($runs),
        );
    }
}
