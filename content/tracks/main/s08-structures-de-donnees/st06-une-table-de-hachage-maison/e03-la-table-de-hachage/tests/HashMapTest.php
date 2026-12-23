<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class HashMapTest extends TestCase
{
    #[TestDox('La fonction de hachage FNV-1a')]
    public function test_hash(): void
    {
        $this->assertSame(2166136261, HashMap::hash(''));
        $this->assertSame(3826002220, HashMap::hash('a'));
        $this->assertSame(1672551046, HashMap::hash('cam-1'));
    }

    #[TestDox('Ranger, retrouver, remplacer, supprimer')]
    public function test_operations(): void
    {
        $m = new HashMap();
        $m->set('cam-1', 'Hall');
        $m->set('cam-2', 'Quai');
        $m->set('cam-1', 'Hall nord');
        $this->assertSame('Hall nord', $m->get('cam-1'));
        $this->assertSame(2, $m->count());
        $this->assertTrue($m->delete('cam-2'));
        $this->assertFalse($m->has('cam-2'));
        $this->assertNull($m->get('cam-2'));
    }
}
