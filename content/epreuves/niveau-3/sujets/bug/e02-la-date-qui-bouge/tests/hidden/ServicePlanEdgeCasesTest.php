<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ServicePlanEdgeCasesTest extends TestCase
{
    #[TestDox('Le rapport : quatre révisions tous les 90 jours')]
    public function test_rapport(): void
    {
        $this->assertSame(['2026-04-05', '2026-07-04', '2026-10-02', '2026-12-31'], ServicePlan::upcoming(new DateTime('2026-01-05'), 4, 90));
    }

    #[TestDox('La date de mise en service ne change pas')]
    public function test_start_intact(): void
    {
        $start = new DateTime('2026-01-05');
        ServicePlan::upcoming($start, 4, 90);
        ServicePlan::onWeekends($start, 4, 90);
        $this->assertSame('2026-01-05', $start->format('Y-m-d'), 'La date passée en paramètre appartient à l’appelant.');
    }

    #[TestDox('Le même planning, à chaque appel')]
    public function test_repetable(): void
    {
        $start = new DateTime('2026-02-10');
        $first = ServicePlan::upcoming($start, 3, 45);
        $this->assertSame($first, ServicePlan::upcoming($start, 3, 45));
    }

    #[TestDox('Les révisions du week-end')]
    public function test_week_end(): void
    {
        $this->assertSame(2, ServicePlan::onWeekends(new DateTime('2026-01-05'), 4, 90), 'Le 5 avril 2026 est un dimanche, le 4 juillet un samedi.');
        $this->assertSame(0, ServicePlan::onWeekends(new DateTime('2026-01-05'), 0, 90));
    }

    #[TestDox('Aucune révision demandée')]
    public function test_zero(): void
    {
        $this->assertSame([], ServicePlan::upcoming(new DateTime('2026-01-05'), 0, 90));
    }

    #[TestDox('Les fins de mois et les années bissextiles')]
    public function test_calendrier(): void
    {
        $this->assertSame(['2028-02-29', '2028-03-01'], ServicePlan::upcoming(new DateTime('2028-02-28'), 2, 1));
    }
}
