<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class LogsTest extends TestCase
{
    #[TestDox("L'exemple du ticket")]
    public function test_exemple_du_ticket(): void
    {
        $merged = Logs::merge(
            [['at' => 10, 'what' => 'motion'], ['at' => 40, 'what' => 'motion']],
            [['at' => 25, 'what' => 'signal-lost'], ['at' => 40, 'what' => 'signal-back']],
        );
        $this->assertSame(['10 motion', '25 signal-lost', '40 motion', '40 signal-back'], array_map(fn ($e) => "{$e['at']} {$e['what']}", $merged));
    }

    #[TestDox("Le journal de secours finit plus tard")]
    public function test_le_secours_finit_plus_tard(): void
    {
        $merged = Logs::merge([['at' => 1, 'what' => 'a']], [['at' => 2, 'what' => 'b'], ['at' => 3, 'what' => 'c']]);
        $this->assertSame([1, 2, 3], array_column($merged, 'at'));
    }
}
