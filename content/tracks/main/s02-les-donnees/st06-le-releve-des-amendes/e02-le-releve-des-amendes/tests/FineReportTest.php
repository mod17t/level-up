<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class FineReportTest extends TestCase
{
    #[TestDox("L'exemple du ticket : agence Lyon, trié par montant")]
    public function test_exemple(): void
    {
        $this->assertSame(
            [['driver' => 'Inès', 'unpaid' => 2, 'total' => 13500], ['driver' => 'Bruno', 'unpaid' => 0, 'total' => 0]],
            FineReport::unpaidByDriver(lyonDb(), 'Lyon', 0, 'total'),
        );
    }

    #[TestDox("Une agence saisie avec du SQL ne renvoie rien")]
    public function test_injection(): void
    {
        $this->assertSame([], FineReport::unpaidByDriver(lyonDb(), "x' OR 1=1 -- ", 0, 'total'), "La saisie de l'agence a modifié la requête.");
    }
}
