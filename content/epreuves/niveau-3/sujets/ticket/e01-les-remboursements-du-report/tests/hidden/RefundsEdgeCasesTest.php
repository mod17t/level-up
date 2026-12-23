<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RefundsEdgeCasesTest extends TestCase
{
    private static function request(string $ticket, string $order, string $category, int $price, string $date): array
    {
        return ['ticket' => $ticket, 'order' => $order, 'category' => $category, 'price' => $price, 'requestedAt' => $date];
    }

    #[TestDox('Aucune demande')]
    public function test_vide(): void
    {
        $this->assertSame(['accepted' => [], 'refused' => []], Refunds::process([], '2026-05-11'));
    }

    #[TestDox('Les bornes des délais : 14, 15, 30 et 31 jours')]
    public function test_bornes(): void
    {
        $result = Refunds::process([
            self::request('B-1', 'C-1', 'standard', 1000, '2026-05-25'),
            self::request('B-2', 'C-2', 'standard', 1000, '2026-05-26'),
            self::request('B-3', 'C-3', 'standard', 1000, '2026-06-10'),
            self::request('B-4', 'C-4', 'standard', 1000, '2026-06-11'),
        ], '2026-05-11');

        $this->assertSame(['C-1' => 1000, 'C-2' => 800, 'C-3' => 800], $result['accepted'], '14 jours : 100 % ; 15 et 30 jours : 80 %.');
        $this->assertSame([['ticket' => 'B-4', 'reason' => Refusal::Late]], $result['refused'], '31 jours : hors délai.');
    }

    #[TestDox('L’arrondi au centime inférieur')]
    public function test_arrondi(): void
    {
        $result = Refunds::process([
            self::request('B-1', 'C-1', 'standard', 4999, '2026-05-31'),
            self::request('B-2', 'C-1', 'reduit', 1999, '2026-06-01'),
        ], '2026-05-11');

        $this->assertSame(['C-1' => 3999 + 1599], $result['accepted'], 'À 80 %, le montant est arrondi au centime inférieur, billet par billet.');
    }

    #[TestDox('Une demande datée d’avant l’annonce')]
    public function test_date_invalide(): void
    {
        $result = Refunds::process([self::request('B-1', 'C-1', 'standard', 1000, '2026-05-10')], '2026-05-11');

        $this->assertSame([], $result['accepted']);
        $this->assertSame([['ticket' => 'B-1', 'reason' => Refusal::InvalidDate]], $result['refused']);
    }

    #[TestDox('Le premier motif l’emporte')]
    public function test_priorite_des_motifs(): void
    {
        $result = Refunds::process([
            self::request('B-1', 'C-1', 'invitation', 0, '2026-05-01'),
            self::request('B-2', 'C-1', 'invitation', 0, '2026-07-30'),
            self::request('B-2', 'C-1', 'invitation', 0, '2026-05-01'),
        ], '2026-05-11');

        $this->assertSame([
            ['ticket' => 'B-1', 'reason' => Refusal::InvalidDate],
            ['ticket' => 'B-2', 'reason' => Refusal::Invitation],
            ['ticket' => 'B-2', 'reason' => Refusal::Duplicate],
        ], $result['refused']);
    }

    #[TestDox('Seule la première demande d’un billet est examinée')]
    public function test_doublons(): void
    {
        $result = Refunds::process([
            self::request('B-1', 'C-1', 'standard', 1000, '2026-07-01'),
            self::request('B-1', 'C-1', 'standard', 1000, '2026-05-12'),
            self::request('B-2', 'C-2', 'standard', 1000, '2026-05-12'),
            self::request('B-2', 'C-2', 'standard', 1000, '2026-05-12'),
            self::request('B-2', 'C-2', 'standard', 1000, '2026-05-13'),
        ], '2026-05-11');

        $this->assertSame(['C-2' => 1000], $result['accepted'], 'Un billet n’est remboursé qu’une fois, et un refus n’est pas rattrapé par une demande suivante.');
        $this->assertSame([
            ['ticket' => 'B-1', 'reason' => Refusal::Late],
            ['ticket' => 'B-1', 'reason' => Refusal::Duplicate],
            ['ticket' => 'B-2', 'reason' => Refusal::Duplicate],
            ['ticket' => 'B-2', 'reason' => Refusal::Duplicate],
        ], $result['refused']);
    }

    #[TestDox('Les jours calendaires, d’un mois et d’une année à l’autre')]
    public function test_calendrier(): void
    {
        $fin = Refunds::process([
            self::request('B-1', 'C-1', 'standard', 1000, '2027-01-03'),
            self::request('B-2', 'C-2', 'standard', 1000, '2027-01-04'),
        ], '2026-12-20');
        $this->assertSame(['C-1' => 1000, 'C-2' => 800], $fin['accepted'], 'Du 20 décembre au 3 janvier, il y a 14 jours.');

        $bissextile = Refunds::process([self::request('B-1', 'C-1', 'standard', 1000, '2028-03-06')], '2028-02-20');
        $this->assertSame(['C-1' => 800], $bissextile['accepted'], 'Du 20 février au 6 mars 2028, il y a 15 jours : février a 29 jours.');
    }

    #[TestDox('Les commandes triées, les billets d’une commande additionnés')]
    public function test_commandes(): void
    {
        $result = Refunds::process([
            self::request('B-9', 'C-905', 'reduit', 2500, '2026-05-11'),
            self::request('B-1', 'C-118', 'standard', 4000, '2026-05-20'),
            self::request('B-5', 'C-905', 'standard', 4000, '2026-05-28'),
            self::request('B-3', 'C-412', 'invitation', 0, '2026-05-11'),
            self::request('B-2', 'C-118', 'standard', 4000, '2026-05-21'),
        ], '2026-05-11');

        $this->assertSame(['C-118' => 8000, 'C-905' => 5700], $result['accepted'], 'Le total par commande, trié par numéro ; une commande sans billet remboursé n’apparaît pas.');
    }
}
