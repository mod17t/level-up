<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RegistrationsTest extends TestCase
{
    #[TestDox('Une inscription, un doublon, un tournoi complet')]
    public function test_simple(): void
    {
        $store = new Tournaments();
        $store->create('samedi', 2, ['Malik']);
        $registrations = new Registrations($store);
        $this->assertSame(Outcome::Registered, $registrations->register('samedi', 'Léa'));
        $this->assertSame(Outcome::AlreadyRegistered, $registrations->register('samedi', 'Léa'));
        $this->assertSame(Outcome::Full, $registrations->register('samedi', 'Zoé'));
        $this->assertSame(['Malik', 'Léa'], $store->load('samedi')['players']);
    }

    #[TestDox('Un autre serveur inscrit le dernier joueur au même moment')]
    public function test_concurrence(): void
    {
        $store = new Tournaments();
        $store->create('samedi', 2, ['Malik']);
        $store->beforeSave = function (Tournaments $t, string $id): void {
            $t->beforeSave = null;
            $t->concurrentAdd($id, 'Inès');
        };
        $this->assertSame(Outcome::Full, (new Registrations($store))->register('samedi', 'Léa'));
        $this->assertSame(['Malik', 'Inès'], $store->load('samedi')['players']);
    }
}
