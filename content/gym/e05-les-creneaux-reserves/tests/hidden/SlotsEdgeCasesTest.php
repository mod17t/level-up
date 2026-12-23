<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class SlotsEdgeCasesTest extends TestCase
{
    #[TestDox('Aucune réservation')]
    public function test_aucune(): void
    {
        $this->assertSame([], Slots::merge([]), 'Sans réservation, aucun créneau.');
    }

    #[TestDox('Une réservation incluse dans une autre')]
    public function test_incluse(): void
    {
        $this->assertSame([[480, 720]], Slots::merge([[480, 720], [500, 510]]), 'Une réservation incluse ne raccourcit pas le créneau.');
    }

    #[TestDox('Des réservations séparées')]
    public function test_separees(): void
    {
        $this->assertSame([[0, 10], [11, 20]], Slots::merge([[11, 20], [0, 10]]), 'Des réservations séparées d\'une minute restent distinctes.');
    }

    #[TestDox('100 000 réservations')]
    public function test_volume(): void
    {
        $bookings = [];
        for ($i = 0; $i < 100_000; $i++) {
            $s = ($i * 7919) % 100_000 * 3;
            $bookings[] = [$s, $s + ($s % 2 === 0 ? 5 : 3)];
        }
        $t = hrtime(true);
        $slots = Slots::merge($bookings);
        $ms = (hrtime(true) - $t) / 1e6;
        $this->assertSame([[0, 300_000]], $slots, 'Le résultat est faux.');
        $this->assertLessThan(1500, $ms, sprintf('100 000 réservations en %d ms : trop lent.', $ms));
    }
}
