<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class CameraIndexRulesTest extends TestCase
{
    #[TestDox('Un index vide')]
    public function test_vide(): void
    {
        $index = new CameraIndex();
        $this->assertSame(0, $index->count());
        $this->assertSame(0, $index->height());
        $this->assertSame([], $index->ids());
        $this->assertSame([], $index->range(0, 100));
        $this->assertNull($index->find(1));
    }

    #[TestDox('Réinsérer un numéro remplace le nom sans ajouter de caméra')]
    public function test_remplacer(): void
    {
        $index = new CameraIndex();
        $index->insert(5, 'Ancien');
        $index->insert(5, 'Nouveau');
        $this->assertSame('Nouveau', $index->find(5));
        $this->assertSame(1, $index->count());
        $this->assertSame(1, $index->height());
    }

    #[TestDox('Bornes de l\'intervalle incluses, intervalle inversé vide')]
    public function test_bornes(): void
    {
        $index = new CameraIndex();
        foreach ([10, 20, 30, 40] as $id) {
            $index->insert($id, "c$id");
        }
        $this->assertSame(['c20', 'c30'], $index->range(20, 30));
        $this->assertSame(['c40'], $index->range(40, 40));
        $this->assertSame([], $index->range(31, 39));
        $this->assertSame([], $index->range(30, 20));
        $this->assertSame(['c10', 'c20', 'c30', 'c40'], $index->range(PHP_INT_MIN, PHP_INT_MAX));
    }

    #[TestDox('Numéros négatifs et nuls')]
    public function test_negatifs(): void
    {
        $index = new CameraIndex();
        foreach ([0, -5, 7, -12] as $id) {
            $index->insert($id, "c$id");
        }
        $this->assertSame([-12, -5, 0, 7], $index->ids());
        $this->assertSame(['c-5', 'c0'], $index->range(-6, 3));
    }

    #[TestDox('Des numéros insérés dans l\'ordre donnent un arbre en ligne')]
    public function test_degenere(): void
    {
        $index = new CameraIndex();
        for ($i = 1; $i <= 500; $i++) {
            $index->insert($i, "c$i");
        }
        $this->assertSame(500, $index->height());
        $this->assertSame(500, $index->count());
    }

    #[TestDox('3 000 requêtes étroites sur 30 000 caméras en moins d\'une seconde')]
    public function test_elagage(): void
    {
        $ids = range(1, 30_000);
        mt_srand(7);
        shuffle($ids);
        $index = new CameraIndex();
        foreach ($ids as $id) {
            $index->insert($id, "c$id");
        }
        $this->assertLessThan(60, $index->height());
        $start = microtime(true);
        $found = 0;
        for ($q = 0; $q < 3000; $q++) {
            $from = ($q * 97) % 29_990 + 1;
            $found += count($index->range($from, $from + 4));
        }
        $this->assertSame(15_000, $found);
        $this->assertLessThan(1.0, microtime(true) - $start);
    }
}
