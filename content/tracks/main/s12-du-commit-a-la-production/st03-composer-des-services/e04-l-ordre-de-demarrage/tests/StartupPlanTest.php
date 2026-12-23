<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class StartupPlanTest extends TestCase
{
    /** @return array<string, array<string, mixed>> */
    public static function flotto(): array
    {
        return [
            'app' => ['depends_on' => ['db' => ['condition' => 'service_healthy'], 'mailpit' => ['condition' => 'service_started']]],
            'db' => ['healthcheck' => ['test' => ['CMD', 'mysqladmin', 'ping']]],
            'mailpit' => [],
            'worker' => ['depends_on' => ['app', 'redis']],
            'redis' => [],
        ];
    }

    #[TestDox('Les vagues de FlottO')]
    public function test_vagues(): void
    {
        $this->assertSame([['db', 'mailpit', 'redis'], ['app'], ['worker']], StartupPlan::waves(self::flotto()));
    }

    #[TestDox('L\'arrêt se fait dans l\'ordre inverse')]
    public function test_arret(): void
    {
        $this->assertSame(['worker', 'app', 'db', 'mailpit', 'redis'], StartupPlan::stopOrder(self::flotto()));
    }

    #[TestDox('Une dépendance inconnue')]
    public function test_inconnue(): void
    {
        $this->expectException(ComposeError::class);
        $this->expectExceptionMessage('worker dépend de rabbitmq, service inconnu');
        StartupPlan::waves(['worker' => ['depends_on' => ['rabbitmq']]]);
    }
}
