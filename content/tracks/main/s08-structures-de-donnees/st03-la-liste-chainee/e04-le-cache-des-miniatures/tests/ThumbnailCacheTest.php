<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ThumbnailCacheTest extends TestCase
{
    #[TestDox('Le moins récemment ajouté est évincé')]
    public function test_eviction_simple(): void
    {
        $c = new ThumbnailCache(2);
        $c->put('hall', 'h.jpg');
        $c->put('quai', 'q.jpg');
        $c->put('parking', 'p.jpg');
        $this->assertNull($c->get('hall'));
        $this->assertSame(['parking', 'quai'], $c->keys());
    }

    #[TestDox('Remplacer une valeur ne duplique pas la clé')]
    public function test_remplacer(): void
    {
        $c = new ThumbnailCache(2);
        $c->put('hall', 'h1.jpg');
        $c->put('hall', 'h2.jpg');
        $this->assertSame('h2.jpg', $c->get('hall'));
        $this->assertSame(1, $c->count());
    }
}
