<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class MatchDayZoneTest extends TestCase
{
    private static function at(string $instant): MatchDay
    {
        $clock = new class ($instant) implements Clock {
            public function __construct(private readonly string $instant) {}
            public function now(): DateTimeImmutable { return new DateTimeImmutable($this->instant); }
        };
        return new MatchDay($clock);
    }

    #[TestDox('Rapport 2 : vendredi 23 h 30 UTC, il est déjà samedi à Paris')]
    public function test_vendredi_soir_utc(): void
    {
        $this->assertSame('2027-03-20', self::at('2027-03-12 23:30:00 UTC')->next());
    }

    #[TestDox('Vendredi 22 h 30 UTC, encore vendredi à Paris : le lendemain')]
    public function test_vendredi_avant_minuit(): void
    {
        $this->assertSame('2027-03-13', self::at('2027-03-12 22:30:00 UTC')->next());
    }

    #[TestDox('Une horloge à l\'heure de Paris donne le même résultat')]
    public function test_horloge_paris(): void
    {
        $this->assertSame('2027-03-20', self::at('2027-03-13 00:10:00 Europe/Paris')->next());
    }

    #[TestDox('Le samedi juste avant minuit, heure de Paris')]
    public function test_samedi_tard(): void
    {
        $this->assertSame('2027-03-20', self::at('2027-03-13 22:59:00 UTC')->next());
    }

    #[TestDox('Changement d\'heure de mars : le samedi d\'après')]
    public function test_changement_heure(): void
    {
        $this->assertSame('2027-04-03', self::at('2027-03-27 23:30:00 UTC')->next());
    }

    #[TestDox('En fin d\'année')]
    public function test_fin_annee(): void
    {
        $this->assertSame('2028-01-01', self::at('2027-12-30 12:00:00 UTC')->next());
    }

    #[TestDox('La classe reçoit son horloge')]
    public function test_injection(): void
    {
        $params = (new ReflectionMethod(MatchDay::class, '__construct'))->getParameters();
        $this->assertCount(1, $params);
        $this->assertSame('Clock', (string) $params[0]->getType());
    }
}
