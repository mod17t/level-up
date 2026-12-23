<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ServicePlanTest extends TestCase
{
    #[TestDox('Une seule révision')]
    public function test_une_revision(): void
    {
        $this->assertSame(['2026-03-31'], ServicePlan::upcoming(new DateTime('2026-03-01'), 1, 30));
    }
}
