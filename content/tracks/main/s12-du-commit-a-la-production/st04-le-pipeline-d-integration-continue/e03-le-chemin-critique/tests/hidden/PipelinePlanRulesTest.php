<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class PipelinePlanRulesTest extends TestCase
{
    private static function error(array $stages, array $jobs): string
    {
        try {
            PipelinePlan::schedule($stages, $jobs);
            return 'aucune erreur';
        } catch (PipelineError $e) {
            return $e->getMessage();
        }
    }

    #[TestDox('Les erreurs de configuration, dans l\'ordre')]
    public function test_erreurs(): void
    {
        $stages = ['build', 'test', 'deploy'];
        $this->assertSame('job lint : stage inconnu qa', self::error($stages, [
            'lint' => ['stage' => 'qa', 'duration' => 10],
            'unit' => ['stage' => 'test', 'duration' => 10, 'needs' => ['nope']],
        ]));
        $this->assertSame('job phpunit : needs inconnu build', self::error($stages, [
            'phpunit' => ['stage' => 'test', 'duration' => 10, 'needs' => ['composer', 'build']],
            'composer' => ['stage' => 'build', 'duration' => 10],
        ]));
        $this->assertSame('job phpunit : needs deploy, d\'un stage postérieur', self::error($stages, [
            'phpunit' => ['stage' => 'test', 'duration' => 10, 'needs' => ['deploy']],
            'deploy' => ['stage' => 'deploy', 'duration' => 10],
        ]));
        $this->assertSame('job a : needs inconnu x', self::error($stages, [
            'b' => ['stage' => 'nulle-part', 'duration' => 10],
            'a' => ['stage' => 'build', 'duration' => 10, 'needs' => ['x']],
        ]));
    }

    #[TestDox('Les cycles et ce qu\'ils bloquent')]
    public function test_cycles(): void
    {
        $this->assertSame('needs circulaires : a, b, deploy', self::error(['test', 'deploy'], [
            'a' => ['stage' => 'test', 'duration' => 10, 'needs' => ['b']],
            'b' => ['stage' => 'test', 'duration' => 10, 'needs' => ['a']],
            'c' => ['stage' => 'test', 'duration' => 10],
            'deploy' => ['stage' => 'deploy', 'duration' => 10],
        ]));
        $this->assertSame('needs circulaires : solo', self::error(['test'], [
            'solo' => ['stage' => 'test', 'duration' => 10, 'needs' => ['solo']],
        ]));
    }

    #[TestDox('needs vide, needs dans le même stage, stage vide')]
    public function test_needs_varies(): void
    {
        $plan = PipelinePlan::schedule(['build', 'test', 'deploy'], [
            'composer' => ['stage' => 'build', 'duration' => 100],
            'lint' => ['stage' => 'test', 'duration' => 30, 'needs' => []],
            'unit' => ['stage' => 'test', 'duration' => 50, 'needs' => ['composer']],
            'report' => ['stage' => 'test', 'duration' => 20, 'needs' => ['unit', 'lint']],
        ]);
        $this->assertSame([
            'composer' => ['start' => 0, 'end' => 100],
            'lint' => ['start' => 0, 'end' => 30],
            'report' => ['start' => 150, 'end' => 170],
            'unit' => ['start' => 100, 'end' => 150],
        ], $plan['jobs']);
        $this->assertSame(['composer', 'unit', 'report'], $plan['critical']);
        $this->assertSame(170, $plan['duration']);
    }

    #[TestDox('Les égalités se départagent par ordre alphabétique')]
    public function test_egalites(): void
    {
        $plan = PipelinePlan::schedule(['a', 'b'], [
            'zeta' => ['stage' => 'a', 'duration' => 60],
            'alpha' => ['stage' => 'a', 'duration' => 60],
            'mid' => ['stage' => 'a', 'duration' => 10],
            'fin2' => ['stage' => 'b', 'duration' => 5],
            'fin1' => ['stage' => 'b', 'duration' => 5],
        ]);
        $this->assertSame(['alpha', 'fin1'], $plan['critical']);
        $this->assertSame(65, $plan['duration']);
    }

    #[TestDox('Des jobs de durée nulle et un pipeline vide')]
    public function test_limites(): void
    {
        $this->assertSame(['jobs' => [], 'duration' => 0, 'critical' => []], PipelinePlan::schedule(['build'], []));
        $plan = PipelinePlan::schedule(['build', 'test'], [
            'noop' => ['stage' => 'build', 'duration' => 0],
            'unit' => ['stage' => 'test', 'duration' => 0],
        ]);
        $this->assertSame(0, $plan['duration']);
        $this->assertSame(['noop'], $plan['critical']);
    }

    #[TestDox('Un job sans needs attend aussi les jobs à needs des stages précédents')]
    public function test_barriere_et_needs(): void
    {
        $plan = PipelinePlan::schedule(['build', 'check', 'test', 'deploy'], [
            'composer' => ['stage' => 'build', 'duration' => 100],
            'slow-check' => ['stage' => 'check', 'duration' => 500, 'needs' => []],
            'unit' => ['stage' => 'test', 'duration' => 50, 'needs' => ['composer']],
            'e2e' => ['stage' => 'test', 'duration' => 200],
            'deploy' => ['stage' => 'deploy', 'duration' => 10],
        ]);
        $this->assertSame(['start' => 500, 'end' => 700], $plan['jobs']['e2e']);
        $this->assertSame(['start' => 700, 'end' => 710], $plan['jobs']['deploy']);
        $this->assertSame(['slow-check', 'e2e', 'deploy'], $plan['critical']);
    }
}
