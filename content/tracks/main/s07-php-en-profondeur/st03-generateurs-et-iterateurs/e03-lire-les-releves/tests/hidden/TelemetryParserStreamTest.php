<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TelemetryParserStreamTest extends TestCase
{
    /** Un flux qui compte les lignes qu'on lui demande, et casse si on va trop loin. */
    private static function stream(int &$pulled, int $explodeAfter): Generator
    {
        for ($i = 1; ; $i++) {
            if ($i > $explodeAfter) {
                throw new RuntimeException('Le flux a été lu trop loin');
            }
            $pulled++;
            yield "AB-123-CD;2027-03-10T08:00:00;$i;active";
        }
    }

    #[TestDox('Le premier relevé est produit sans lire la suite du flux')]
    public function test_paresse(): void
    {
        $pulled = 0;
        $gen = TelemetryParser::parse(self::stream($pulled, 2));
        $this->assertSame(1, $gen->current()->km);
        $this->assertSame(1, $pulled);
    }

    #[TestDox('Un flux d\'un million de lignes se lit en mémoire constante')]
    public function test_million(): void
    {
        $lines = (function (): Generator {
            for ($i = 0; $i < 1_000_000; $i++) {
                yield 'AB-123-CD;2027-03-10T08:00:00;' . $i . ';active';
            }
        })();
        $count = 0;
        memory_reset_peak_usage();
        $start = memory_get_usage();
        foreach (TelemetryParser::parse($lines) as $reading) {
            $count++;
            if ($count === 50_000) {
                break;
            }
        }
        $this->assertSame(50_000, $count);
        $this->assertLessThan(2_000_000, memory_get_peak_usage() - $start, 'La mémoire grossit avec le nombre de lignes lues.');
    }

    #[TestDox('Espaces et retours Windows autour de la ligne sont ignorés')]
    public function test_espaces(): void
    {
        $readings = iterator_to_array(TelemetryParser::parse(["  AB-123-CD;2027-03-10T08:15:00;7;active \r\n"]));
        $this->assertSame(7, $readings[1]->km);
        $this->assertSame('active', $readings[1]->status);
    }

    #[TestDox('Un kilométrage à 0 est valide')]
    public function test_zero(): void
    {
        $readings = iterator_to_array(TelemetryParser::parse(['NE-000-UF;2027-03-10T08:15:00;0;active']));
        $this->assertSame(0, $readings[1]->km);
    }

    #[TestDox('Une ligne mal formée est refusée avec son numéro')]
    public function test_ligne_invalide(): void
    {
        $badLines = [
            'trois champs' => 'AB-123-CD;2027-03-10T08:15:00;48213',
            'cinq champs' => 'AB-123-CD;2027-03-10T08:15:00;48213;active;x',
            'kilométrage négatif' => 'AB-123-CD;2027-03-10T08:15:00;-5;active',
            'kilométrage décimal' => 'AB-123-CD;2027-03-10T08:15:00;12.5;active',
            'kilométrage vide' => 'AB-123-CD;2027-03-10T08:15:00;;active',
        ];
        $wrong = [];
        foreach ($badLines as $case => $bad) {
            try {
                iterator_to_array(TelemetryParser::parse(['# en-tête', 'AB-123-CD;2027-03-10T08:15:00;1;active', $bad]));
                $wrong[] = "$case : acceptée";
            } catch (InvalidArgumentException $e) {
                if (preg_match('/ligne 3\b/', $e->getMessage()) !== 1) {
                    $wrong[] = "$case : le message ne donne pas le bon numéro de ligne";
                }
            }
        }
        $this->assertSame([], $wrong, 'Une ligne mal formée doit lever une InvalidArgumentException qui cite son numéro.');
    }

    #[TestDox('Les relevés avant une ligne invalide sont produits avant l\'erreur')]
    public function test_avant_erreur(): void
    {
        $seen = [];
        try {
            foreach (TelemetryParser::parse(['AB-123-CD;2027-03-10T08:15:00;1;active', 'cassé']) as $n => $r) {
                $seen[] = $n;
            }
            $this->fail('La ligne 2 aurait dû être refusée');
        } catch (InvalidArgumentException) {
        }
        $this->assertSame([1], $seen);
    }
}
