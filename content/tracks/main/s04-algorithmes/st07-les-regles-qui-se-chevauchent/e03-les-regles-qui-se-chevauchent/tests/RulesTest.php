<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RulesTest extends TestCase
{
    #[TestDox("L'exemple du ticket")]
    public function test_exemple_du_ticket(): void
    {
        $this->assertSame(['R-2', 'R-3'], Rules::overlapping([
            ['id' => 'R-1', 'start' => 480, 'end' => 540],
            ['id' => 'R-2', 'start' => 540, 'end' => 600],
            ['id' => 'R-3', 'start' => 570, 'end' => 720],
        ]));
    }

    #[TestDox('Des règles dans le désordre')]
    public function test_regles_dans_le_desordre(): void
    {
        $this->assertSame(['A', 'C'], Rules::overlapping([
            ['id' => 'C', 'start' => 600, 'end' => 660],
            ['id' => 'B', 'start' => 0, 'end' => 60],
            ['id' => 'A', 'start' => 630, 'end' => 700],
        ]));
    }
}
