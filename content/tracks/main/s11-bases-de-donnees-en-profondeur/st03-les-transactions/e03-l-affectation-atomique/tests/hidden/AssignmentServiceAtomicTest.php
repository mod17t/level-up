<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class AssignmentServiceAtomicTest extends TestCase
{
    private static function base(): PDO
    {
        $pdo = new PDO('sqlite::memory:');
        FleetSchema::install($pdo);
        $pdo->exec("INSERT INTO vehicles (id, plate, driver_id, status) VALUES
            (1, 'AB-123-CD', NULL, 'disponible'), (2, 'EF-456-GH', NULL, 'disponible'),
            (3, 'IJ-789-KL', NULL, 'atelier'), (4, 'MN-012-OP', 9, 'affecte')");
        $pdo->exec("INSERT INTO drivers (id, name, active) VALUES
            (7, 'Camille Roux', 1), (8, 'Sacha Morel', 0), (9, 'Alex Petit', 1), (13, 'Noa Faure', 1)");
        return $pdo;
    }

    private static function snapshot(PDO $pdo): string
    {
        $rows = $pdo->query('SELECT id, driver_id, status FROM vehicles ORDER BY id')->fetchAll(PDO::FETCH_NUM);
        $count = $pdo->query('SELECT COUNT(*) FROM assignments')->fetchColumn();
        return json_encode([$rows, (string) $count]);
    }

    #[TestDox('Les cinq refus, dans l\'ordre, sans écriture')]
    public function test_refus(): void
    {
        $cases = [
            [99, 7, 'vehicule-inconnu'],
            [3, 99, 'vehicule-indisponible'],
            [4, 7, 'vehicule-indisponible'],
            [1, 99, 'conducteur-inconnu'],
            [1, 8, 'conducteur-inactif'],
            [1, 9, 'conducteur-deja-affecte'],
        ];
        $wrong = [];
        foreach ($cases as [$vehicle, $driver, $reason]) {
            $pdo = self::base();
            $before = self::snapshot($pdo);
            try {
                (new AssignmentService($pdo))->assign($vehicle, $driver, '2027-03-14 08:00');
                $wrong[] = "$vehicle/$driver accepté";
            } catch (AssignmentRefused $e) {
                if ($e->reason() !== $reason) { $wrong[] = "$vehicle/$driver : {$e->reason()}"; }
            }
            if (self::snapshot($pdo) !== $before) { $wrong[] = "$vehicle/$driver : écriture restée"; }
            if ($pdo->inTransaction()) { $wrong[] = "$vehicle/$driver : transaction ouverte"; }
        }
        $this->assertSame([], $wrong);
    }

    #[TestDox('Le même conducteur deux fois : la seconde est refusée')]
    public function test_deux_fois(): void
    {
        $pdo = self::base();
        $service = new AssignmentService($pdo);
        $service->assign(1, 7, '2027-03-14 08:00');
        try {
            $service->assign(2, 7, '2027-03-14 09:00');
            $this->fail('aucun refus');
        } catch (AssignmentRefused $e) {
            $this->assertSame('conducteur-deja-affecte', $e->reason());
        }
    }

    #[TestDox('Une connexion en mode silencieux : l\'échec remonte quand même, rien ne reste')]
    public function test_mode_silencieux(): void
    {
        $pdo = self::base();
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_SILENT);
        $pdo->exec("CREATE TRIGGER panne BEFORE INSERT ON assignments WHEN NEW.driver_id = 13 BEGIN SELECT RAISE(ABORT, 'panne'); END");
        $before = self::snapshot($pdo);
        $thrown = false;
        try {
            (new AssignmentService($pdo))->assign(1, 13, '2027-03-14 08:00');
        } catch (PDOException) {
            $thrown = true;
        }
        $this->assertTrue($thrown, 'l\'échec est passé en silence');
        $this->assertSame($before, self::snapshot($pdo));
    }

    #[TestDox('Dans la transaction de l\'appelant : un échec n\'annule que l\'affectation')]
    public function test_imbrique_echec(): void
    {
        $pdo = self::base();
        $pdo->exec("CREATE TRIGGER panne BEFORE INSERT ON assignments WHEN NEW.driver_id = 13 BEGIN SELECT RAISE(ABORT, 'panne'); END");
        $service = new AssignmentService($pdo);

        $pdo->beginTransaction();
        $service->assign(1, 7, '2027-03-14 08:00');
        try {
            $service->assign(2, 13, '2027-03-14 08:05');
            $this->fail('aucune exception');
        } catch (PDOException) {
        }
        $this->assertTrue($pdo->inTransaction(), 'la transaction de l\'appelant a été fermée');
        $pdo->exec("UPDATE drivers SET name = 'Camille R.' WHERE id = 7");
        $pdo->commit();

        $vehicles = $pdo->query('SELECT id, driver_id, status FROM vehicles WHERE id IN (1, 2) ORDER BY id')->fetchAll(PDO::FETCH_NUM);
        $this->assertSame([['1', '7', 'affecte'], ['2', '', 'disponible']], array_map(fn ($r) => array_map('strval', $r), $vehicles));
        $this->assertSame('1', (string) $pdo->query('SELECT COUNT(*) FROM assignments')->fetchColumn());
        $this->assertSame('Camille R.', $pdo->query('SELECT name FROM drivers WHERE id = 7')->fetchColumn());
    }

    #[TestDox('Dans la transaction de l\'appelant : le service ne valide rien lui-même')]
    public function test_imbrique_annule_par_appelant(): void
    {
        $pdo = self::base();
        $before = self::snapshot($pdo);
        $service = new AssignmentService($pdo);
        $pdo->beginTransaction();
        $service->assign(1, 7, '2027-03-14 08:00');
        $service->assign(2, 13, '2027-03-14 08:00');
        $this->assertTrue($pdo->inTransaction());
        $pdo->rollBack();
        $this->assertSame($before, self::snapshot($pdo));
    }

    #[TestDox('Un refus dans la transaction de l\'appelant : la suite reste possible')]
    public function test_imbrique_refus(): void
    {
        $pdo = self::base();
        $service = new AssignmentService($pdo);
        $pdo->beginTransaction();
        try {
            $service->assign(3, 7, '2027-03-14 08:00');
        } catch (AssignmentRefused) {
        }
        $service->assign(1, 7, '2027-03-14 08:01');
        $service->assign(2, 13, '2027-03-14 08:02');
        $pdo->commit();
        $this->assertSame('2', (string) $pdo->query('SELECT COUNT(*) FROM assignments')->fetchColumn());
    }
}
