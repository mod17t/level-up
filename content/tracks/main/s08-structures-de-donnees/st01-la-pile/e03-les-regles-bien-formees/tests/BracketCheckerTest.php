<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class BracketCheckerTest extends TestCase
{
    #[TestDox('Une règle bien formée n\'a pas d\'erreur')]
    public function test_bien_formee(): void
    {
        $this->assertNull(BracketChecker::firstError("(zone = 'A' and [heure > 22])"));
    }

    #[TestDox('Un fermant du mauvais type est signalé')]
    public function test_mauvais_type(): void
    {
        $this->assertSame(10, BracketChecker::firstError('(zone = [A)]'));
    }

    #[TestDox('Les symboles entre apostrophes sont ignorés')]
    public function test_apostrophes(): void
    {
        $this->assertNull(BracketChecker::firstError("nom = '(entrée'"));
    }
}
