<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TelemetryParserTest extends TestCase
{
    #[TestDox('Deux lignes donnent deux relevés, numérotés par ligne')]
    public function test_deux_lignes(): void
    {
        $readings = iterator_to_array(TelemetryParser::parse([
            "AB-123-CD;2027-03-10T08:15:00;48213;active\n",
            "EF-456-GH;2027-03-10T08:16:30;1200;repair\n",
        ]));
        $this->assertSame([1, 2], array_keys($readings));
        $this->assertSame('AB-123-CD', $readings[1]->plate);
        $this->assertSame(48213, $readings[1]->km);
        $this->assertSame('2027-03-10 08:16', $readings[2]->at->format('Y-m-d H:i'));
        $this->assertSame('repair', $readings[2]->status);
    }

    #[TestDox('Les commentaires et lignes vides sont sautés')]
    public function test_sauts(): void
    {
        $readings = iterator_to_array(TelemetryParser::parse([
            "# export du boîtier 42\n",
            "\n",
            "AB-123-CD;2027-03-10T08:15:00;48213;active\n",
        ]));
        $this->assertSame([3], array_keys($readings));
    }
}
