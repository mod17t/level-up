<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ThumbnailCacheIncidentTest extends TestCase
{
    #[TestDox('Incident 1 : une miniature lue souvent n\'est pas évincée')]
    public function test_lecture_utilisation(): void
    {
        $c = new ThumbnailCache(2);
        $c->put('hall', 'h.jpg');
        $c->put('quai', 'q.jpg');
        $this->assertSame('h.jpg', $c->get('hall'));
        $c->put('parking', 'p.jpg');
        $this->assertSame('h.jpg', $c->get('hall'));
        $this->assertNull($c->get('quai'));
        $this->assertSame(['hall', 'parking'], $c->keys());
    }

    #[TestDox('Incident 2 : après des évictions en série, la capacité est respectée')]
    public function test_evictions_en_serie(): void
    {
        $c = new ThumbnailCache(3);
        for ($i = 0; $i < 50; $i++) {
            $c->put("cam-$i", "$i.jpg");
            $this->assertLessThanOrEqual(3, $c->count());
        }
        $this->assertSame(['cam-49', 'cam-48', 'cam-47'], $c->keys());
        $this->assertSame(['cam-47', 'cam-48', 'cam-49'], $c->keysFromOldest());
    }

    #[TestDox('Les liens précédents restent justes après des lectures')]
    public function test_liens_prev(): void
    {
        $c = new ThumbnailCache(4);
        foreach (['a', 'b', 'c', 'd'] as $k) {
            $c->put($k, $k);
        }
        $c->get('a');
        $c->get('c');
        $c->put('b', 'B');
        $this->assertSame(['b', 'c', 'a', 'd'], $c->keys());
        $this->assertSame(['d', 'a', 'c', 'b'], $c->keysFromOldest());
        $c->put('e', 'e');
        $this->assertSame(['e', 'b', 'c', 'a'], $c->keys());
        $this->assertSame(['a', 'c', 'b', 'e'], $c->keysFromOldest());
    }

    #[TestDox('Capacité 1')]
    public function test_capacite_un(): void
    {
        $c = new ThumbnailCache(1);
        $c->put('a', '1');
        $c->put('b', '2');
        $c->put('c', '3');
        $this->assertSame(['c'], $c->keys());
        $this->assertSame(['c'], $c->keysFromOldest());
        $this->assertSame(1, $c->count());
    }

    #[TestDox('Une clé absente ne change pas l\'ordre')]
    public function test_absente(): void
    {
        $c = new ThumbnailCache(2);
        $c->put('a', '1');
        $c->put('b', '2');
        $this->assertNull($c->get('zz'));
        $this->assertSame(['b', 'a'], $c->keys());
    }

    #[TestDox('200 000 opérations en moins d\'une seconde')]
    public function test_volume(): void
    {
        $c = new ThumbnailCache(1000);
        $start = microtime(true);
        for ($i = 0; $i < 100_000; $i++) {
            $c->put('cam-' . ($i % 1500), "v$i");
            $c->get('cam-' . ($i % 700));
        }
        $this->assertLessThan(1.0, microtime(true) - $start);
        $this->assertSame(1000, $c->count());
    }
}
