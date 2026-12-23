<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class SlotsTest extends TestCase
{
    #[TestDox("L'exemple")]
    public function test_exemple(): void
    {
        $this->assertSame([[480, 590], [600, 660]], Slots::merge([[600, 660], [480, 540], [530, 570], [570, 590]]));
    }
}
