<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ImportCommandCasesTest extends TestCase
{
    private const USAGE = "usage : fleet-import [--dry-run] [--since=AAAA-MM-JJ] <fichier.csv>\n";

    /** @var list<string> */
    public static array $stored = [];

    /**
     * @param array<string, string> $files
     * @param list<string> $args
     * @return array{int, string, string}
     */
    private static function go(array $files, array $args): array
    {
        self::$stored = [];
        $reader = new class ($files) implements FileReader {
            public function __construct(private array $files) {}
            public function read(string $path): ?string { return $this->files[$path] ?? null; }
        };
        $sink = new class implements ReadingSink {
            public function save(string $plate, string $readOn, int $km): void { ImportCommandCasesTest::$stored[] = "$plate $readOn $km"; }
        };
        $out = fopen('php://memory', 'w+');
        $err = fopen('php://memory', 'w+');
        $code = (new ImportCommand($reader, $sink))->run($args, $out, $err);
        rewind($out);
        rewind($err);
        return [$code, stream_get_contents($out), stream_get_contents($err)];
    }

    #[TestDox('--help gagne sur tout le reste')]
    public function test_aide(): void
    {
        $this->assertSame([0, self::USAGE, ''], self::go([], ['--help']));
        $this->assertSame([0, self::USAGE, ''], self::go([], ['--force', 'a.csv', 'b.csv', '--help']));
    }

    #[TestDox('Les erreurs d\'usage')]
    public function test_usage(): void
    {
        $files = ['a.csv' => "plate,read_on,km\n"];
        $cases = [
            [[], 'un fichier attendu'],
            [['a.csv', 'b.csv'], 'un fichier attendu'],
            [['--dry-run'], 'un fichier attendu'],
            [['--since=2027-02-30', 'a.csv'], 'date invalide : 2027-02-30'],
            [['a.csv', '--since=14/03/2027'], 'date invalide : 14/03/2027'],
            [['--since=', 'a.csv'], 'date invalide : '],
            [['-v', 'a.csv'], 'option inconnue : -v'],
            [['a.csv', '--dry-run=oui'], 'option inconnue : --dry-run=oui'],
        ];
        $wrong = [];
        foreach ($cases as [$args, $message]) {
            $got = self::go($files, $args);
            if ($got !== [2, '', "$message\n" . self::USAGE]) {
                $wrong[] = implode(' ', $args) . ' → ' . json_encode($got, JSON_UNESCAPED_UNICODE);
            }
        }
        $this->assertSame([], $wrong);
    }

    #[TestDox('-- et le tiret seul')]
    public function test_double_tiret(): void
    {
        $csv = "plate,read_on,km\nAB-123-CD,2027-03-14,1\n";
        [$code, $out] = self::go(['--dry-run' => $csv], ['--', '--dry-run']);
        $this->assertSame([0, "AB-123-CD 2027-03-14\n"], [$code, $out]);
        $this->assertSame(['AB-123-CD 2027-03-14 1'], self::$stored);

        [$code] = self::go(['-' => $csv], ['-']);
        $this->assertSame(0, $code);

        [$code, $out] = self::go(['--help' => $csv], ['--dry-run', '--', '--help']);
        $this->assertSame(
            [0, "AB-123-CD 2027-03-14\n"],
            [$code, $out],
            "Un argument placé après -- n'est jamais une option, même s'il ressemble à l'une d'elles."
        );

        [$code, , $err] = self::go(['a.csv' => $csv], ['--', 'a.csv', '--force']);
        $this->assertSame([2, "un fichier attendu\n" . self::USAGE], [$code, $err]);
    }

    #[TestDox('Fichier introuvable et en-tête invalide : code 1, rien d\'importé')]
    public function test_fichier(): void
    {
        $this->assertSame([1, '', "fichier introuvable : absent.csv\n"], self::go([], ['absent.csv']));
        $csv = "plaque,date,km\nAB-123-CD,2027-03-14,1\n";
        $this->assertSame([1, '', "en-tête invalide\n"], self::go(['a.csv' => $csv], ['a.csv']));
        $this->assertSame([], self::$stored);
        $this->assertSame([1, '', "en-tête invalide\n"], self::go(['vide.csv' => ''], ['vide.csv']));
    }

    #[TestDox('Les raisons, dans l\'ordre, avec le numéro de ligne du fichier')]
    public function test_raisons(): void
    {
        $csv = "plate,read_on,km\r\n"
            . "AB-123-CD,2027-03-14,48350\r\n"
            . "\r\n"
            . "EF-456-GH,2027-03-14\r\n"
            . ",2027-03-14,10\r\n"
            . "IJ-789-KL,2027-02-29,10\r\n"
            . "IJ-789-KL,2027-03-14,-5\r\n"
            . "MN-012-OP,2027-03-14,1 000\r\n"
            . "QR-345-ST,2027-03-15,0\r\n"
            . "UV-678-WX,pas une date,x,y\r\n";
        [$code, $out, $err] = self::go(['a.csv' => $csv], ['a.csv']);
        $this->assertSame(1, $code);
        $this->assertSame("AB-123-CD 2027-03-14\nQR-345-ST 2027-03-15\n", $out);
        $this->assertSame(
            "ligne 4 ignorée : nombre de champs\n"
            . "ligne 5 ignorée : plaque manquante\n"
            . "ligne 6 ignorée : date invalide\n"
            . "ligne 7 ignorée : kilométrage invalide\n"
            . "ligne 8 ignorée : kilométrage invalide\n"
            . "ligne 10 ignorée : nombre de champs\n"
            . "2 relevé(s) importé(s)\n",
            $err,
        );
        $this->assertSame(['AB-123-CD 2027-03-14 48350', 'QR-345-ST 2027-03-15 0'], self::$stored);
    }

    #[TestDox('--since et --dry-run, avant ou après le fichier')]
    public function test_options(): void
    {
        $csv = "plate,read_on,km\nAB-123-CD,2027-03-13,1\nAB-123-CD,2027-03-14,2\nEF-456-GH,2027-03-15,3\n";
        [$code, $out, $err] = self::go(['a.csv' => $csv], ['a.csv', '--since=2027-03-14', '--dry-run']);
        $this->assertSame([0, "AB-123-CD 2027-03-14\nEF-456-GH 2027-03-15\n", "2 relevé(s) à importer (simulation)\n"], [$code, $out, $err]);
        $this->assertSame([], self::$stored);

        [$code, $out, $err] = self::go(['a.csv' => $csv], ['--since=2027-03-15', 'a.csv']);
        $this->assertSame([0, "EF-456-GH 2027-03-15\n", "1 relevé(s) importé(s)\n"], [$code, $out, $err]);
        $this->assertSame(['EF-456-GH 2027-03-15 3'], self::$stored);
    }

    #[TestDox('Un fichier sans relevé')]
    public function test_sans_releve(): void
    {
        $this->assertSame([0, '', "0 relevé(s) importé(s)\n"], self::go(['a.csv' => "plate,read_on,km\n"], ['a.csv']));
        $this->assertSame([0, '', "0 relevé(s) importé(s)\n"], self::go(['a.csv' => 'plate,read_on,km'], ['a.csv']));
    }
}
