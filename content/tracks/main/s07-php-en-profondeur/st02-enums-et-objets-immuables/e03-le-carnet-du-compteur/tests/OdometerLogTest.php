<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class OdometerLogTest extends TestCase
{
    #[TestDox('Trois relevés : le dernier et la distance parcourue')]
    public function test_releves(): void
    {
        $log = OdometerLog::start('AB-123-CD')->record(12000)->record(12450)->record(13100);
        $this->assertSame(3, $log->count());
        $this->assertSame(13100, $log->last());
        $this->assertSame(1100, $log->distance());
    }

    #[TestDox('Le compteur qui recule est refusé')]
    public function test_recule(): void
    {
        $this->expectException(DomainException::class);
        OdometerLog::start('AB-123-CD')->record(12000)->record(11990);
    }

    #[TestDox('Enregistrer un relevé ne change pas le carnet d\'origine')]
    public function test_immuable(): void
    {
        $before = OdometerLog::start('AB-123-CD')->record(500);
        $after = $before->record(800);
        $this->assertSame(1, $before->count());
        $this->assertSame(500, $before->last());
        $this->assertSame(800, $after->last());
    }
}
