<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class StartupPlanRulesTest extends TestCase
{
    private static function failure(array $services): string
    {
        try {
            StartupPlan::waves($services);
            return 'aucune erreur';
        } catch (ComposeError $e) {
            return $e->getMessage();
        }
    }

    #[TestDox('Les erreurs, dans l\'ordre d\'examen')]
    public function test_erreurs(): void
    {
        $this->assertSame('condition inconnue pour app → db : service_ready', self::failure([
            'app' => ['depends_on' => ['db' => ['condition' => 'service_ready']]],
            'db' => ['healthcheck' => []],
        ]));
        $this->assertSame('app attend que db soit en bonne santé, mais db n\'a pas de sonde', self::failure([
            'app' => ['depends_on' => ['db' => ['condition' => 'service_healthy']]],
            'db' => [],
        ]));
        $this->assertSame('app attend que db soit en bonne santé, mais db n\'a pas de sonde', self::failure([
            'app' => ['depends_on' => ['db' => ['condition' => 'service_healthy']]],
            'db' => ['healthcheck' => ['disable' => true]],
        ]));
        $this->assertSame('api dépend de cache, service inconnu', self::failure([
            'worker' => ['depends_on' => ['queue']],
            'api' => ['depends_on' => ['db', 'cache']],
            'db' => [],
        ]));
        $this->assertSame('api dépend de auth, service inconnu', self::failure([
            'api' => ['depends_on' => ['db' => ['condition' => 'service_ready'], 'auth' => []]],
            'db' => [],
        ]));
    }

    #[TestDox('Une sonde présente, même vide, suffit')]
    public function test_sonde(): void
    {
        $this->assertSame([['db'], ['app']], StartupPlan::waves([
            'app' => ['depends_on' => ['db' => ['condition' => 'service_healthy']]],
            'db' => ['healthcheck' => ['disable' => false]],
        ]));
    }

    #[TestDox('Les cycles, et ce qu\'ils bloquent')]
    public function test_cycles(): void
    {
        $this->assertSame('dépendance circulaire : api, app, worker', self::failure([
            'app' => ['depends_on' => ['worker']],
            'worker' => ['depends_on' => ['api']],
            'api' => ['depends_on' => ['app']],
            'db' => [],
        ]));
        $this->assertSame('dépendance circulaire : app', self::failure([
            'app' => ['depends_on' => ['app']],
        ]));
        $this->assertSame('dépendance circulaire : a, b, front', self::failure([
            'a' => ['depends_on' => ['b', 'db']],
            'b' => ['depends_on' => ['a']],
            'front' => ['depends_on' => ['a']],
            'db' => [],
        ]));
    }

    #[TestDox('Les deux formes, les conditions, un diamant')]
    public function test_diamant(): void
    {
        $services = [
            'migrate' => ['depends_on' => ['db' => ['condition' => 'service_healthy']]],
            'db' => ['healthcheck' => ['test' => 'ping']],
            'api' => ['depends_on' => ['migrate' => ['condition' => 'service_completed_successfully'], 'cache' => []]],
            'cache' => [],
            'worker' => ['depends_on' => ['migrate', 'cache']],
            'front' => ['depends_on' => ['api', 'worker']],
        ];
        $this->assertSame([['cache', 'db'], ['migrate'], ['api', 'worker'], ['front']], StartupPlan::waves($services));
        $this->assertSame(['front', 'api', 'worker', 'migrate', 'cache', 'db'], StartupPlan::stopOrder($services));
    }

    #[TestDox('Aucun service, des services indépendants')]
    public function test_simples(): void
    {
        $this->assertSame([], StartupPlan::waves([]));
        $this->assertSame([], StartupPlan::stopOrder([]));
        $this->assertSame([['a', 'b', 'c']], StartupPlan::waves(['c' => [], 'a' => ['depends_on' => []], 'b' => []]));
    }
}
