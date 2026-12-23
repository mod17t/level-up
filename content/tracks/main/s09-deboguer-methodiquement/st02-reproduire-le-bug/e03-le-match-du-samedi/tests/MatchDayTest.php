<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class MatchDayTest extends TestCase
{
    /** Une horloge figée, créée à l'exécution. */
    public static function at(string $instant): MatchDay
    {
        $clock = new class ($instant) implements Clock {
            public function __construct(private readonly string $instant) {}
            public function now(): DateTimeImmutable { return new DateTimeImmutable($this->instant); }
        };
        return new MatchDay($clock);
    }

    #[TestDox('Un mercredi : le samedi qui suit')]
    public function test_mercredi(): void
    {
        $this->assertSame('2027-03-13', self::at('2027-03-10 10:00:00 UTC')->next());
    }

    #[TestDox('Rapport 1 : un samedi, le samedi suivant')]
    public function test_samedi(): void
    {
        $this->assertSame('2027-03-20', self::at('2027-03-13 15:00:00 UTC')->next());
    }
}
