<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class DuplicatesTest extends TestCase
{
    #[TestDox("L'exemple du ticket")]
    public function test_exemple_du_ticket(): void
    {
        $this->assertSame(['EV-2', 'EV-7'], Duplicates::find(['EV-7', 'EV-2', 'EV-7', 'EV-9', 'EV-2', 'EV-7']));
    }

    #[TestDox('Aucun doublon')]
    public function test_aucun_doublon(): void
    {
        $this->assertSame([], Duplicates::find(['EV-1', 'EV-2', 'EV-3']));
    }
}
