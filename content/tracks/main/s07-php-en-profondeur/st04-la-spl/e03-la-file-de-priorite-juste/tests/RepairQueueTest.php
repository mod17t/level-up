<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RepairQueueTest extends TestCase
{
    #[TestDox('Le plus urgent passe d\'abord')]
    public function test_urgence(): void
    {
        $q = new RepairQueue();
        $q->add('AB-123-CD', 1);
        $q->add('EF-456-GH', 3);
        $q->add('IJ-789-KL', 2);
        $this->assertSame('EF-456-GH', $q->next());
        $this->assertSame('IJ-789-KL', $q->next());
        $this->assertSame('AB-123-CD', $q->next());
        $this->assertNull($q->next());
    }

    #[TestDox('Une file vide ne renvoie rien')]
    public function test_vide(): void
    {
        $q = new RepairQueue();
        $this->assertNull($q->next());
        $this->assertNull($q->peek());
        $this->assertSame(0, $q->count());
    }
}
