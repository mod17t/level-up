<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class EventListLinksTest extends TestCase
{
    #[TestDox('Vider la liste puis la remplir : la queue est remise à zéro')]
    public function test_vider_remplir(): void
    {
        $l = new EventList();
        $l->pushBack('a');
        $this->assertSame('a', $l->popFront());
        $l->pushBack('b');
        $l->pushBack('c');
        $this->assertSame(['b', 'c'], $l->toArray());
        $this->assertSame(2, $l->count());
    }

    #[TestDox('Retirer d\'une liste vide est refusé')]
    public function test_vide(): void
    {
        $this->expectException(UnderflowException::class);
        (new EventList())->popFront();
    }

    #[TestDox('Après inversion, l\'ajout en fin va au bon endroit')]
    public function test_queue_apres_inversion(): void
    {
        $l = new EventList();
        foreach (['a', 'b', 'c'] as $x) {
            $l->pushBack($x);
        }
        $l->reverse();
        $l->pushBack('z');
        $l->pushFront('y');
        $this->assertSame(['y', 'c', 'b', 'a', 'z'], $l->toArray());
        $this->assertSame('y', $l->popFront());
        $this->assertSame(4, $l->count());
    }

    #[TestDox('Inverser une liste vide ou d\'un élément')]
    public function test_inverser_petites(): void
    {
        $l = new EventList();
        $l->reverse();
        $this->assertSame([], $l->toArray());
        $l->pushBack('a');
        $l->reverse();
        $l->pushBack('b');
        $this->assertSame(['a', 'b'], $l->toArray());
    }

    #[TestDox('L\'inversion ne crée aucun nœud')]
    public function test_memes_noeuds(): void
    {
        $l = new EventList();
        foreach (['a', 'b', 'c'] as $x) {
            $l->pushBack($x);
        }
        $head = new ReflectionProperty(EventList::class, 'head');
        $tail = new ReflectionProperty(EventList::class, 'tail');
        $first = $head->getValue($l);
        $last = $tail->getValue($l);
        $l->reverse();
        $this->assertSame($last, $head->getValue($l));
        $this->assertSame($first, $tail->getValue($l));
        $this->assertNull($tail->getValue($l)->next);
    }

    #[TestDox('100 000 ajouts en fin puis 100 000 retraits en moins d\'une seconde')]
    public function test_volume(): void
    {
        $l = new EventList();
        $start = microtime(true);
        for ($i = 0; $i < 100_000; $i++) {
            $l->pushBack("e$i");
        }
        $this->assertSame(100_000, $l->count());
        $this->assertSame('e0', $l->popFront());
        while ($l->count() > 0) {
            $l->popFront();
        }
        $this->assertLessThan(1.0, microtime(true) - $start);
        $this->assertSame([], $l->toArray());
    }
}
