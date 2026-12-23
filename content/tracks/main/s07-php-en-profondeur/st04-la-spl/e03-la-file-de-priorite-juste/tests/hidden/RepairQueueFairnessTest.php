<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RepairQueueFairnessTest extends TestCase
{
    #[TestDox('À urgence égale, le premier arrivé passe d\'abord (20 véhicules)')]
    public function test_fifo(): void
    {
        $q = new RepairQueue();
        $plates = [];
        for ($i = 0; $i < 20; $i++) {
            $plates[] = sprintf('AA-%03d-ZZ', $i);
            $q->add($plates[$i], 2);
        }
        $out = [];
        while (($p = $q->next()) !== null) {
            $out[] = $p;
        }
        $this->assertSame($plates, $out);
    }

    #[TestDox('Urgence d\'abord, puis ordre d\'arrivée, avec des ajouts en cours de route')]
    public function test_melange(): void
    {
        $q = new RepairQueue();
        $q->add('A', 2);
        $q->add('B', 3);
        $q->add('C', 2);
        $this->assertSame('B', $q->next());
        $q->add('D', 3);
        $q->add('E', 2);
        $this->assertSame(['D', 'A', 'C', 'E'], [$q->next(), $q->next(), $q->next(), $q->next()]);
    }

    #[TestDox('peek ne retire rien')]
    public function test_peek(): void
    {
        $q = new RepairQueue();
        $q->add('A', 1);
        $q->add('B', 1);
        $this->assertSame('A', $q->peek());
        $this->assertSame('A', $q->peek());
        $this->assertSame(2, $q->count());
        $this->assertSame('A', $q->next());
        $this->assertSame(1, $q->count());
    }

    #[TestDox('Un véhicule déjà en attente est refusé')]
    public function test_doublon(): void
    {
        $q = new RepairQueue();
        $q->add('A', 1);
        $this->expectException(DomainException::class);
        $q->add('A', 3);
    }

    #[TestDox('Un véhicule sorti de la file peut revenir')]
    public function test_retour(): void
    {
        $q = new RepairQueue();
        $q->add('A', 1);
        $q->next();
        $q->add('A', 2);
        $this->assertSame(1, $q->count());
        $this->assertSame('A', $q->next());
    }

    #[TestDox('Une urgence hors de 1 à 3 est refusée')]
    public function test_urgence_invalide(): void
    {
        $q = new RepairQueue();
        foreach ([0, 4, -1] as $bad) {
            try {
                $q->add('A', $bad);
                $this->fail("L'urgence $bad aurait dû être refusée");
            } catch (InvalidArgumentException) {
            }
        }
        $this->assertSame(0, $q->count());
    }

    #[TestDox('50 000 véhicules passent en moins de 2 secondes, dans le bon ordre')]
    public function test_volume(): void
    {
        $q = new RepairQueue();
        $start = microtime(true);
        for ($i = 0; $i < 50_000; $i++) {
            $q->add("V$i", $i % 3 + 1);
        }
        $first = [$q->next(), $q->next()];
        $count = 2;
        while ($q->next() !== null) {
            $count++;
        }
        $this->assertSame(['V2', 'V5'], $first);
        $this->assertSame(50_000, $count);
        $this->assertLessThan(2.0, microtime(true) - $start);
    }
}
