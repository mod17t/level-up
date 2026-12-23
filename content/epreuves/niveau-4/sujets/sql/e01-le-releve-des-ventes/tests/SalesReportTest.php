<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class SalesReportTest extends TestCase
{
    #[TestDox('Trois commandes : les mêmes lignes qu’avant')]
    public function test_lignes(): void
    {
        $report = InMemorySales::report(
            [new Order(10, 1), new Order(11, null), new Order(12, 2)],
            [new Ticket(1, 10, 5, 2800), new Ticket(2, 10, 6, 2800), new Ticket(3, 10, 5, 2800), new Ticket(4, 11, 6, 1500), new Ticket(5, 12, 5, 3000)],
            [5 => 'Hamlet', 6 => 'Phèdre'],
            [1 => 'Léa Martin', 2 => 'Sacha Morel'],
        );
        $this->assertSame([
            'Commande 10 · Léa Martin · 3 billets · 84,00 € · Hamlet, Phèdre',
            'Commande 11 · Invité · 1 billet · 15,00 € · Phèdre',
            'Commande 12 · Sacha Morel · 1 billet · 30,00 € · Hamlet',
        ], $report->lines('2027-05-21'));
    }

    #[TestDox('Le lendemain d’une grosse soirée : au plus 4 appels')]
    public function test_nombre_d_appels(): void
    {
        $orders = [];
        $tickets = [];
        $t = 1;
        for ($i = 1; $i <= 500; $i++) {
            $orders[] = new Order($i, 100 + $i % 60);
            for ($k = 0; $k < 1 + $i % 3; $k++) {
                $tickets[] = new Ticket($t++, $i, 1 + ($i + $k) % 12, 2000);
            }
        }
        $titles = [];
        for ($s = 1; $s <= 12; $s++) { $titles[$s] = "Spectacle $s"; }
        $names = [];
        for ($c = 100; $c < 160; $c++) { $names[$c] = "Client $c"; }

        $lines = InMemorySales::report($orders, $tickets, $titles, $names)->lines('2027-05-22');
        $this->assertCount(500, $lines);
        $this->assertLessThanOrEqual(4, count(InMemorySales::$calls), implode("\n", array_slice(InMemorySales::$calls, 0, 6)));
    }
}
