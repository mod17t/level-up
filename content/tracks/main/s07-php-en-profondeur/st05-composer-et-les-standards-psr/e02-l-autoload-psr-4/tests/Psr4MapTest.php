<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class Psr4MapTest extends TestCase
{
    #[TestDox('Une classe du projet est rangée sous src/')]
    public function test_src(): void
    {
        $map = new Psr4Map(['Flotto\\' => 'src', 'Flotto\\Tests\\' => 'tests/']);
        $this->assertSame('src/Fleet/Vehicle.php', $map->pathFor('Flotto\\Fleet\\Vehicle'));
    }

    #[TestDox('Une classe hors des préfixes n\'a pas de fichier')]
    public function test_inconnue(): void
    {
        $map = new Psr4Map(['Flotto\\' => 'src']);
        $this->assertNull($map->pathFor('Symfony\\Component\\Yaml\\Yaml'));
    }
}
