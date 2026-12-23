<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class HashMapInternalsTest extends TestCase
{
    /** Les longueurs de cases attendues, calculées indépendamment. */
    private static function expectedSizes(array $keys, int $capacity): array
    {
        $sizes = array_fill(0, $capacity, 0);
        foreach ($keys as $key) {
            $h = 2166136261;
            foreach (str_split($key) as $c) {
                $h = (($h ^ ord($c)) * 16777619) & 0xFFFFFFFF;
            }
            $sizes[$h % $capacity]++;
        }
        return $sizes;
    }

    #[TestDox('Les clés sont rangées dans la case hash % capacité')]
    public function test_cases(): void
    {
        $m = new HashMap();
        $keys = ['cam-1', 'cam-2', 'a', 'foobar', ''];
        foreach ($keys as $k) {
            $m->set($k, true);
        }
        $this->assertSame(8, $m->capacity());
        $this->assertSame(self::expectedSizes($keys, 8), $m->bucketSizes());
    }

    #[TestDox('La capacité double au-delà de 0,75, et les clés sont rangées de nouveau')]
    public function test_redimensionnement(): void
    {
        $m = new HashMap();
        $keys = [];
        for ($i = 0; $i < 6; $i++) {
            $keys[] = "cam-$i";
            $m->set("cam-$i", $i);
        }
        $this->assertSame(8, $m->capacity());
        $keys[] = 'cam-6';
        $m->set('cam-6', 6);
        $this->assertSame(16, $m->capacity());
        $this->assertSame(self::expectedSizes($keys, 16), $m->bucketSizes());
        for ($i = 7; $i < 13; $i++) {
            $keys[] = "cam-$i";
            $m->set("cam-$i", $i);
        }
        $this->assertSame(32, $m->capacity());
        $this->assertSame(self::expectedSizes($keys, 32), $m->bucketSizes());
        foreach ($keys as $i => $k) {
            $this->assertSame($i, $m->get($k));
        }
    }

    #[TestDox('Remplacer une valeur ne compte pas comme un ajout')]
    public function test_remplacement(): void
    {
        $m = new HashMap();
        for ($i = 0; $i < 100; $i++) {
            $m->set('cam', $i);
        }
        $this->assertSame(1, $m->count());
        $this->assertSame(8, $m->capacity());
        $this->assertSame(99, $m->get('cam'));
    }

    #[TestDox('Une valeur null est une valeur')]
    public function test_null(): void
    {
        $m = new HashMap();
        $m->set('vide', null);
        $this->assertTrue($m->has('vide'));
        $this->assertNull($m->get('vide'));
        $this->assertTrue($m->delete('vide'));
        $this->assertFalse($m->delete('vide'));
        $this->assertSame(0, $m->count());
    }

    #[TestDox('Supprimer dans une case partagée garde les autres clés')]
    public function test_collision(): void
    {
        $m = new HashMap();
        $byBucket = [];
        for ($i = 0; count($byBucket[0] ?? []) < 3; $i++) {
            $key = "k$i";
            $byBucket[HashMap::hash($key) % 8][] = $key;
        }
        [$a, $b, $c] = $byBucket[0];
        $m->set($a, 'A');
        $m->set($b, 'B');
        $m->set($c, 'C');
        $this->assertTrue($m->delete($b));
        $this->assertSame('A', $m->get($a));
        $this->assertSame('C', $m->get($c));
        $this->assertFalse($m->has($b));
    }

    #[TestDox('Les clés numériques et accentuées restent des chaînes distinctes')]
    public function test_cles(): void
    {
        $m = new HashMap();
        $m->set('1', 'un');
        $m->set('01', 'zéro un');
        $m->set('caméra', 'é');
        $this->assertSame('un', $m->get('1'));
        $this->assertSame('zéro un', $m->get('01'));
        $this->assertSame('é', $m->get('caméra'));
        $this->assertSame(3, $m->count());
        $m->set('001', 'zéro zéro un'); // même case que '1' sur 8 cases, et '1' == '001' en PHP
        $this->assertSame('un', $m->get('1'), 'Les clés se comparent strictement : « 1 » et « 001 » sont deux clés différentes.');
        $this->assertSame('zéro zéro un', $m->get('001'));
        $this->assertSame(4, $m->count());
        $this->assertSame(2522247025, HashMap::hash('caméra'), 'Le hachage se calcule octet par octet, comme dans le cours.');
    }

    #[TestDox('20 000 clés : ajouts et lectures rapides, cases courtes')]
    public function test_volume(): void
    {
        $m = new HashMap();
        $start = microtime(true);
        for ($i = 0; $i < 20_000; $i++) {
            $m->set("cam-$i", $i);
        }
        $ok = true;
        for ($i = 0; $i < 20_000; $i++) {
            $ok = $ok && $m->get("cam-$i") === $i;
        }
        $this->assertTrue($ok);
        $this->assertSame(32_768, $m->capacity());
        $this->assertLessThan(10, max($m->bucketSizes()));
        $this->assertLessThan(2.0, microtime(true) - $start);
    }
}
