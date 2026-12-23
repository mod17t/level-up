<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ImportCommandTest extends TestCase
{
    /** @var list<string> */
    public static array $saved = [];

    /**
     * @param array<string, string> $files
     * @param list<string> $args
     * @return array{int, string, string}
     */
    public static function launch(array $files, array $args): array
    {
        self::$saved = [];
        $reader = new class ($files) implements FileReader {
            public function __construct(private array $files) {}
            public function read(string $path): ?string { return $this->files[$path] ?? null; }
        };
        $sink = new class implements ReadingSink {
            public function save(string $plate, string $readOn, int $km): void { ImportCommandTest::$saved[] = "$plate $readOn $km"; }
        };
        $out = fopen('php://memory', 'w+');
        $err = fopen('php://memory', 'w+');
        $code = (new ImportCommand($reader, $sink))->run($args, $out, $err);
        rewind($out);
        rewind($err);
        return [$code, stream_get_contents($out), stream_get_contents($err)];
    }

    #[TestDox('Un fichier propre : les relevés sur la sortie, le bilan sur les erreurs, code 0')]
    public function test_fichier_propre(): void
    {
        $csv = "plate,read_on,km\nAB-123-CD,2027-03-14,48350\nEF-456-GH,2027-03-14,12700\n";
        [$code, $out, $err] = self::launch(['releves.csv' => $csv], ['releves.csv']);
        $this->assertSame(0, $code);
        $this->assertSame("AB-123-CD 2027-03-14\nEF-456-GH 2027-03-14\n", $out);
        $this->assertSame("2 relevé(s) importé(s)\n", $err);
        $this->assertSame(['AB-123-CD 2027-03-14 48350', 'EF-456-GH 2027-03-14 12700'], self::$saved);
    }

    #[TestDox('Une ligne fautive : signalée, les autres importées, code 1')]
    public function test_ligne_fautive(): void
    {
        $csv = "plate,read_on,km\nAB-123-CD,2027-03-14,48350\nEF-456-GH,2027-03-14,douze\n";
        [$code, $out, $err] = self::launch(['releves.csv' => $csv], ['releves.csv']);
        $this->assertSame(1, $code);
        $this->assertSame("AB-123-CD 2027-03-14\n", $out);
        $this->assertSame("ligne 3 ignorée : kilométrage invalide\n1 relevé(s) importé(s)\n", $err);
    }

    #[TestDox('Une option inconnue : code 2 et la ligne d\'usage')]
    public function test_option_inconnue(): void
    {
        [$code, $out, $err] = self::launch([], ['--force', 'releves.csv']);
        $this->assertSame(2, $code);
        $this->assertSame('', $out);
        $this->assertSame("option inconnue : --force\nusage : fleet-import [--dry-run] [--since=AAAA-MM-JJ] <fichier.csv>\n", $err);
    }
}
