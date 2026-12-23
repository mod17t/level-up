<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class VehicleStatusTest extends TestCase
{
    #[TestDox('Un véhicule en service peut partir en réparation')]
    public function test_service_vers_reparation(): void
    {
        $this->assertTrue(VehicleStatus::Active->canTransitionTo(VehicleStatus::InRepair));
    }

    #[TestDox('Un véhicule retiré ne revient pas en service')]
    public function test_retire(): void
    {
        $this->assertFalse(VehicleStatus::Retired->canTransitionTo(VehicleStatus::Active));
    }

    #[TestDox('Le code « R » de l\'ancien logiciel est « en réparation »')]
    public function test_code_r(): void
    {
        $this->assertSame(VehicleStatus::InRepair, VehicleStatus::fromLegacy('R'));
    }
}
