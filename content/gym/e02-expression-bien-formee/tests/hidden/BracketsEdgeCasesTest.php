<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class BracketsEdgeCasesTest extends TestCase
{
    #[TestDox('Expression sans délimiteur')]
    public function test_sans_delimiteur(): void
    {
        $this->assertTrue(Brackets::isValid(''), 'Une expression vide est bien formée.');
        $this->assertTrue(Brackets::isValid('nuit && été'), 'Sans délimiteur, l\'expression est bien formée.');
    }

    #[TestDox('Fermant sans ouvrant')]
    public function test_fermant_sans_ouvrant(): void
    {
        $this->assertFalse(Brackets::isValid('nuit)('), 'Un fermant arrive avant son ouvrant.');
    }

    #[TestDox('Autant d\'ouvrants que de fermants, mal emboîtés')]
    public function test_mal_emboites(): void
    {
        $this->assertFalse(Brackets::isValid('([)]'), 'Compter les délimiteurs ne suffit pas : l\'ordre compte.');
    }

    #[TestDox('Emboîtement profond')]
    public function test_profond(): void
    {
        $expr = str_repeat('([{', 10_000) . str_repeat('}])', 10_000);
        $this->assertTrue(Brackets::isValid($expr), 'Un emboîtement profond et correct doit être accepté.');
    }
}
