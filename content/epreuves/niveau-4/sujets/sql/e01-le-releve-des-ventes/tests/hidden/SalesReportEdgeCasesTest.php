<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class SalesReportEdgeCasesTest extends TestCase
{
    #[TestDox('Une journée sans commande : un seul appel')]
    public function test_journee_vide(): void
    {
        $this->assertSame([], InMemorySales::report([], [], [], [])->lines('2027-01-01'));
        $this->assertSame(['orders.forDay'], InMemorySales::$calls);
    }

    #[TestDox('Les commandes annulées, les invités, les clients et spectacles disparus')]
    public function test_cas_particuliers(): void
    {
        $report = InMemorySales::report(
            [new Order(1, 7), new Order(2, 8), new Order(3, null), new Order(4, 7)],
            [new Ticket(1, 2, 40, 1000), new Ticket(2, 3, 41, 500), new Ticket(3, 3, 42, 500), new Ticket(4, 4, 40, 123456)],
            [40 => 'Le Cid'],
            [7 => 'Inès Roy'],
        );
        $this->assertSame([
            'Commande 2 · Client supprimé · 1 billet · 10,00 € · Le Cid',
            'Commande 3 · Invité · 2 billets · 10,00 € · Spectacle retiré',
            'Commande 4 · Inès Roy · 1 billet · 1 234,56 € · Le Cid',
        ], $report->lines('2027-02-02'));
    }

    #[TestDox('Des identifiants distincts, en liste')]
    public function test_identifiants(): void
    {
        $report = InMemorySales::report(
            [new Order(1, 7), new Order(2, 7), new Order(3, 8)],
            [new Ticket(1, 1, 40, 100), new Ticket(2, 1, 40, 100), new Ticket(3, 2, 41, 100), new Ticket(4, 3, 40, 100)],
            [40 => 'A', 41 => 'B'],
            [7 => 'X', 8 => 'Y'],
        );
        $report->lines('d');
        foreach (InMemorySales::$calls as $call) {
            if (preg_match('/^(\w+)\.(findMany|forOrders)\((.*)\)$/', $call, $m)) {
                $ids = explode(',', $m[3]);
                $this->assertSame($ids, array_values(array_unique($ids)), "Doublons dans $call");
            }
        }
        $loaded = [];
        foreach (InMemorySales::$calls as $call) {
            if (preg_match('/^(\w+)\.findMany\((.*)\)$/', $call, $m)) {
                $ids = array_map('intval', explode(',', $m[2]));
                sort($ids);
                $loaded[$m[1]] = $ids;
            }
        }
        $this->assertSame([40, 41], $loaded['shows'] ?? null);
        $this->assertSame([7, 8], $loaded['customers'] ?? null);
    }

    #[TestDox('Aucun appel avec une liste vide')]
    public function test_pas_de_liste_vide(): void
    {
        $report = InMemorySales::report(
            [new Order(1, null), new Order(2, 9)],
            [new Ticket(1, 1, 40, 100)],
            [40 => 'A'],
            [9 => 'Z'],
        );
        $this->assertSame(['Commande 1 · Invité · 1 billet · 1,00 € · A'], $report->lines('d'));
        foreach (InMemorySales::$calls as $call) {
            $this->assertStringEndsNotWith('()', $call, 'Un appel avec une liste vide est inutile.');
        }
        $this->assertNotContains('customers.findMany(9)', InMemorySales::$calls, 'La commande 2 est annulée : son client n’a pas à être chargé.');
    }

    #[TestDox('Deux mille commandes : toujours au plus 4 appels')]
    public function test_volume(): void
    {
        $orders = [];
        $tickets = [];
        for ($i = 1; $i <= 2000; $i++) {
            $orders[] = new Order($i, $i % 5 === 0 ? null : 1000 + $i % 300);
            if ($i % 7 !== 0) {
                $tickets[] = new Ticket($i, $i, 1 + $i % 30, 1500);
            }
        }
        $titles = [];
        for ($s = 1; $s <= 30; $s++) { $titles[$s] = "S$s"; }
        $names = [];
        for ($c = 1000; $c < 1300; $c++) { $names[$c] = "C$c"; }
        $lines = InMemorySales::report($orders, $tickets, $titles, $names)->lines('d');
        $this->assertCount(2000 - intdiv(2000, 7), $lines);
        $this->assertLessThanOrEqual(4, count(InMemorySales::$calls));
        $this->assertSame('Commande 5 · Invité · 1 billet · 15,00 € · S6', $lines[4]);
    }
}
