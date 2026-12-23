<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RegistrationsEdgeCasesTest extends TestCase
{
    #[TestDox('Les noms comparés sans casse ni espaces autour')]
    public function test_noms(): void
    {
        $store = new Tournaments();
        $store->create('t', 10, ['Léa']);
        $registrations = new Registrations($store);
        $this->assertSame(Outcome::AlreadyRegistered, $registrations->register('t', 'léa'));
        $this->assertSame(Outcome::AlreadyRegistered, $registrations->register('t', '  LÉA '));
        $this->assertSame(Outcome::Registered, $registrations->register('t', '  Hugo  '));
        $this->assertSame(Outcome::AlreadyRegistered, $registrations->register('t', 'hugo'));
        $this->assertSame(['Léa', 'Hugo'], $store->load('t')['players'], 'Le nom est enregistré sans ses espaces autour.');
    }

    #[TestDox('Une écriture concurrente : on relit et on réessaie')]
    public function test_reessai(): void
    {
        $store = new Tournaments();
        $store->create('t', 5, ['A']);
        $store->beforeSave = function (Tournaments $t, string $id): void {
            $t->beforeSave = null;
            $t->concurrentAdd($id, 'B');
        };
        $this->assertSame(Outcome::Registered, (new Registrations($store))->register('t', 'C'));
        $this->assertSame(['A', 'B', 'C'], $store->load('t')['players'], 'Le joueur ajouté par l’autre serveur est conservé.');
        $this->assertSame(2, $store->saves);
    }

    #[TestDox('L’autre serveur inscrit le même joueur')]
    public function test_meme_joueur(): void
    {
        $store = new Tournaments();
        $store->create('t', 5, []);
        $store->beforeSave = function (Tournaments $t, string $id): void {
            $t->beforeSave = null;
            $t->concurrentAdd($id, 'Zoé');
        };
        $this->assertSame(Outcome::AlreadyRegistered, (new Registrations($store))->register('t', 'zoé'));
        $this->assertSame(['Zoé'], $store->load('t')['players']);
    }

    #[TestDox('Trois conflits de suite : Conflict, rien d’écrit')]
    public function test_trois_conflits(): void
    {
        $store = new Tournaments();
        $store->create('t', 100, []);
        $n = 0;
        $store->beforeSave = function (Tournaments $t, string $id) use (&$n): void {
            $t->concurrentAdd($id, 'autre-' . ++$n);
        };
        $this->assertSame(Outcome::Conflict, (new Registrations($store))->register('t', 'Moi'));
        $this->assertSame(3, $store->saves, '3 tentatives en tout, pas plus.');
        $this->assertNotContains('Moi', $store->load('t')['players']);
    }

    #[TestDox('Deux conflits puis une réussite')]
    public function test_deux_conflits(): void
    {
        $store = new Tournaments();
        $store->create('t', 100, []);
        $n = 0;
        $store->beforeSave = function (Tournaments $t, string $id) use (&$n): void {
            if (++$n <= 2) {
                $t->concurrentAdd($id, "autre-$n");
            }
        };
        $this->assertSame(Outcome::Registered, (new Registrations($store))->register('t', 'Moi'));
        $this->assertSame(['autre-1', 'autre-2', 'Moi'], $store->load('t')['players']);
    }

    #[TestDox('Aucune écriture inutile')]
    public function test_pas_d_ecriture(): void
    {
        $store = new Tournaments();
        $store->create('t', 1, ['Solo']);
        $registrations = new Registrations($store);
        $registrations->register('t', 'Solo');
        $registrations->register('t', 'Autre');
        $this->assertSame(0, $store->saves, 'Un doublon ou un tournoi complet ne demandent aucune écriture.');
    }

    #[TestDox('La ruée de midi : jamais plus d’inscrits que de places')]
    public function test_ruee(): void
    {
        $store = new Tournaments();
        $store->create('samedi', 16, []);
        $registrations = new Registrations($store);
        $k = 0;
        // Un autre serveur glisse une inscription avant une écriture sur trois.
        $store->beforeSave = function (Tournaments $t, string $id) use (&$k): void {
            if (++$k % 3 === 0 && count($t->load($id)['players']) < 16) {
                $t->concurrentAdd($id, "externe-$k");
            }
        };
        $outcomes = [];
        for ($i = 1; $i <= 30; $i++) {
            $outcomes[] = $registrations->register('samedi', "joueur-$i")->name;
        }
        $players = $store->load('samedi')['players'];
        $this->assertCount(16, $players);
        $this->assertSame($players, array_values(array_unique($players)));
        $this->assertContains('Full', $outcomes);
    }
}
