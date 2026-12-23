<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class CsrfGuardTest extends TestCase
{
    #[TestDox('Le formulaire du site, avec son jeton : autorisé')]
    public function test_formulaire(): void
    {
        $guard = new CsrfGuard('secret-de-test', 'https://scene.example');
        $this->assertTrue($guard->allows('POST', 'sess-1', $guard->token('sess-1'), 'https://scene.example'));
    }

    #[TestDox('Un POST venu d\'un autre site : refusé')]
    public function test_autre_site(): void
    {
        $guard = new CsrfGuard('secret-de-test', 'https://scene.example');
        $this->assertFalse($guard->allows('POST', 'sess-1', null, 'https://piege.example'));
    }
}
