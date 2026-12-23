<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class PipelinePlanTest extends TestCase
{
    /** @return list<string> */
    public static function stages(): array
    {
        return ['build', 'check', 'test', 'deploy'];
    }

    #[TestDox('Sans needs : les stages sont des barrières')]
    public function test_sans_needs(): void
    {
        $jobs = [
            'composer' => ['stage' => 'build', 'duration' => 180],
            'phpcs' => ['stage' => 'check', 'duration' => 60],
            'phpstan' => ['stage' => 'check', 'duration' => 240],
            'phpunit' => ['stage' => 'test', 'duration' => 300],
            'behat' => ['stage' => 'test', 'duration' => 840],
            'deploy' => ['stage' => 'deploy', 'duration' => 60],
        ];
        $plan = PipelinePlan::schedule(self::stages(), $jobs);
        $this->assertSame(1320, $plan['duration']);
        $this->assertSame(['composer', 'phpstan', 'behat', 'deploy'], $plan['critical']);
        $this->assertSame(['start' => 420, 'end' => 720], $plan['jobs']['phpunit']);
        $this->assertSame(['behat', 'composer', 'deploy', 'phpcs', 'phpstan', 'phpunit'], array_keys($plan['jobs']));
    }

    #[TestDox('Avec needs : les jobs démarrent dès que possible')]
    public function test_avec_needs(): void
    {
        $jobs = [
            'composer' => ['stage' => 'build', 'duration' => 180],
            'phpcs' => ['stage' => 'check', 'duration' => 60, 'needs' => ['composer']],
            'phpstan' => ['stage' => 'check', 'duration' => 240, 'needs' => ['composer']],
            'phpunit' => ['stage' => 'test', 'duration' => 300, 'needs' => ['composer']],
            'behat' => ['stage' => 'test', 'duration' => 240, 'needs' => ['composer']],
            'deploy' => ['stage' => 'deploy', 'duration' => 60],
        ];
        $plan = PipelinePlan::schedule(self::stages(), $jobs);
        $this->assertSame(540, $plan['duration']);
        $this->assertSame(['composer', 'phpunit', 'deploy'], $plan['critical']);
        $this->assertSame(['start' => 180, 'end' => 420], $plan['jobs']['behat']);
    }
}
