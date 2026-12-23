<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class LiveBoardTest extends TestCase
{
    #[TestDox('Le classement des caméras les plus actives')]
    public function test_classement(): void
    {
        $board = new LiveBoard(300);
        foreach (['hall', 'quai', 'hall', 'toit', 'quai', 'hall'] as $i => $camera) {
            $board->record($camera, 1000 + $i);
        }
        $this->assertSame(['hall', 'quai'], $board->top(2));
        $this->assertSame(3, $board->countFor('hall'));
        $this->assertSame(0, $board->countFor('parking'));
    }

    #[TestDox('Les événements sortis de la fenêtre ne comptent plus')]
    public function test_fenetre(): void
    {
        $board = new LiveBoard(300);
        $board->record('hall', 0);
        $board->record('hall', 10);
        $board->record('quai', 305);
        $this->assertSame(1, $board->countFor('hall'));
        $this->assertSame(['hall', 'quai'], $board->top(5));
    }
}
