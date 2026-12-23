<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class VersionConstraintTest extends TestCase
{
    #[TestDox('^3.5 accepte 3.9.0 mais pas 4.0.0')]
    public function test_caret(): void
    {
        $this->assertTrue(VersionConstraint::satisfies('^3.5', '3.9.0'));
        $this->assertFalse(VersionConstraint::satisfies('^3.5', '4.0.0'));
    }

    #[TestDox('Une version exacte n\'accepte qu\'elle-même')]
    public function test_exacte(): void
    {
        $this->assertTrue(VersionConstraint::satisfies('1.4.2', '1.4.2'));
        $this->assertFalse(VersionConstraint::satisfies('1.4.2', '1.4.3'));
    }
}
