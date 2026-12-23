<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class OdometerLogRulesTest extends TestCase
{
    #[TestDox('Un carnet neuf : aucun relevé, pas de dernier relevé, distance nulle')]
    public function test_vide(): void
    {
        $log = OdometerLog::start('EF-456-GH');
        $this->assertSame('EF-456-GH', $log->plate());
        $this->assertSame(0, $log->count());
        $this->assertNull($log->last());
        $this->assertSame(0, $log->distance());
    }

    #[TestDox('Un seul relevé : distance nulle')]
    public function test_un_releve(): void
    {
        $this->assertSame(0, OdometerLog::start('EF-456-GH')->record(9000)->distance());
    }

    #[TestDox('Un relevé égal au précédent est accepté, y compris 0')]
    public function test_egal(): void
    {
        $log = OdometerLog::start('EF-456-GH')->record(0)->record(0)->record(40)->record(40);
        $this->assertSame(4, $log->count());
        $this->assertSame(40, $log->distance());
        $this->assertSame(0, OdometerLog::start('EF-456-GH')->record(0)->last(), 'Un relevé de 0 km est un vrai relevé : last() le renvoie, pas null.');
    }

    #[TestDox('Le recul se mesure par rapport au dernier relevé, pas au premier')]
    public function test_recul_par_rapport_au_dernier(): void
    {
        $this->expectException(DomainException::class);
        OdometerLog::start('EF-456-GH')->record(100)->record(200)->record(150);
    }

    #[TestDox('Un kilométrage négatif est refusé')]
    public function test_negatif(): void
    {
        $this->expectException(InvalidArgumentException::class);
        OdometerLog::start('EF-456-GH')->record(-1);
    }

    #[TestDox('Une plaque vide est refusée')]
    public function test_plaque_vide(): void
    {
        $this->expectException(InvalidArgumentException::class);
        OdometerLog::start('  ');
    }

    #[TestDox('Un relevé refusé ne change rien au carnet')]
    public function test_refus_sans_effet(): void
    {
        $log = OdometerLog::start('EF-456-GH')->record(100);
        try {
            $log->record(50);
            $this->fail('Le recul aurait dû être refusé');
        } catch (DomainException) {
        }
        $this->assertSame(100, $log->last());
        $this->assertSame(1, $log->count());
    }

    #[TestDox('Deux carnets issus du même carnet restent indépendants')]
    public function test_branches(): void
    {
        $base = OdometerLog::start('EF-456-GH')->record(100);
        $a = $base->record(200);
        $b = $base->record(150);
        $this->assertSame(200, $a->last());
        $this->assertSame(150, $b->last());
        $this->assertSame(100, $base->last());
    }

    #[TestDox('La classe est readonly et ne se crée pas avec new')]
    public function test_structure(): void
    {
        $class = new ReflectionClass(OdometerLog::class);
        $this->assertTrue($class->isReadOnly(), 'OdometerLog doit être une classe readonly');
        $constructor = $class->getConstructor();
        $this->assertTrue($constructor === null || !$constructor->isPublic(), 'Le constructeur ne doit pas être public');
    }
}
