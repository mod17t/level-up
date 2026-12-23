<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class HeapToolsRulesTest extends TestCase
{
    #[TestDox('Tableaux vides et d’un seul élément')]
    public function test_petits(): void
    {
        $this->assertSame([], HeapTools::heapify([]), 'Un tableau vide est déjà un tas.');
        $this->assertSame([4], HeapTools::heapify([4]), 'Un seul élément est déjà un tas.');
        $this->assertSame([], HeapTools::heapSort([]), 'Trier un tableau vide donne un tableau vide.');
        $this->assertSame([4], HeapTools::heapSort([4]), 'Trier un seul élément ne change rien.');
    }

    #[TestDox('La disposition est celle du tamisage de bas en haut')]
    public function test_disposition(): void
    {
        $this->assertSame([1, 2, 3, 6, 5, 4, 7, 8, 9], HeapTools::heapify([9, 8, 7, 6, 5, 4, 3, 2, 1]), 'Le tas doit être construit en faisant descendre les cases de la dernière qui a un enfant jusqu’à la racine, pas en insérant les valeurs une par une.');
        $this->assertSame([1, 10, 2, 30, 20, 40, 5, 60], HeapTools::heapify([10, 20, 5, 30, 1, 40, 2, 60]), 'Une case qui descend doit s’échanger avec le plus petit de ses enfants, jusqu’à ce qu’il n’y en ait plus de plus petit.');
    }

    #[TestDox('Le résultat est un tas valide qui garde toutes les valeurs')]
    public function test_tas_valide(): void
    {
        mt_srand(29);
        for ($round = 0; $round < 30; $round++) {
            $values = [];
            $size = mt_rand(0, 60);
            for ($i = 0; $i < $size; $i++) {
                $values[] = mt_rand(-20, 20);
            }
            $heap = HeapTools::heapify($values);
            $this->assertTrue(array_is_list($heap), 'Le tas doit rester une liste numérotée 0, 1, 2…');
            for ($i = 1; $i < count($heap); $i++) {
                $this->assertLessThanOrEqual($heap[$i], $heap[intdiv($i - 1, 2)], 'Chaque parent doit être plus petit ou égal à ses enfants, doublons et négatifs compris.');
            }
            $a = $heap;
            $b = $values;
            sort($a);
            sort($b);
            $this->assertSame($b, $a, 'Le tas doit contenir exactement les valeurs reçues, ni plus ni moins.');
        }
    }

    #[TestDox('Le tri par tas trie, doublons et négatifs compris')]
    public function test_tri(): void
    {
        mt_srand(31);
        for ($round = 0; $round < 30; $round++) {
            $values = [];
            $size = mt_rand(0, 80);
            for ($i = 0; $i < $size; $i++) {
                $values[] = mt_rand(-15, 15);
            }
            $expected = $values;
            sort($expected);
            $this->assertSame($expected, HeapTools::heapSort($values), 'Le tri par tas doit rendre toutes les valeurs, de la plus petite à la plus grande.');
        }
        $this->assertSame([1, 2, 3, 4], HeapTools::heapSort([4, 3, 2, 1]), 'Une liste à l’envers doit ressortir dans l’ordre.');
    }

    #[TestDox('Ni fonction de tri de PHP, ni classe Spl')]
    public function test_fait_main(): void
    {
        $source = (string) file_get_contents(HEAP_TOOLS_SOURCE);
        $this->assertDoesNotMatchRegularExpression('/(?<![\w$>:])(sort|rsort|usort|asort|arsort|ksort|krsort|uasort|uksort|array_multisort)\s*\(/', $source, 'Le tri doit venir de ton tas, pas d’une fonction de tri de PHP.');
        $this->assertStringNotContainsString('Spl', $source, 'Le tas doit être écrit à la main, sans classe Spl.');
    }

    #[TestDox('200 000 valeurs rangées en tas, puis 100 000 triées, en quelques secondes')]
    public function test_volume(): void
    {
        $values = range(200_000, 1);
        $start = hrtime(true);
        $heap = HeapTools::heapify($values);
        $ms = (hrtime(true) - $start) / 1e6;
        $this->assertSame(1, $heap[0], 'Après la construction, le minimum doit être à la racine.');
        $this->assertLessThan(3000, $ms, sprintf('Construire un tas de 200 000 valeurs a pris %d ms : la construction doit être linéaire.', $ms));

        mt_srand(37);
        $values = [];
        for ($i = 0; $i < 100_000; $i++) {
            $values[] = mt_rand(0, 1_000_000);
        }
        $expected = $values;
        sort($expected);
        $start = hrtime(true);
        $sorted = HeapTools::heapSort($values);
        $ms = (hrtime(true) - $start) / 1e6;
        $this->assertTrue($sorted === $expected, 'Le tri de 100 000 valeurs doit être exact.');
        $this->assertLessThan(5000, $ms, sprintf('Trier 100 000 valeurs a pris %d ms : le tri par tas doit coûter O(n log n).', $ms));
    }
}
