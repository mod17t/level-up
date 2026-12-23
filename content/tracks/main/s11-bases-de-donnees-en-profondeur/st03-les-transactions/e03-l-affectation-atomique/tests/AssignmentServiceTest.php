<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class AssignmentServiceTest extends TestCase
{
    public static function fleet(): PDO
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

    #[TestDox('Une affectation réussie : véhicule et historique')]
    public function test_reussie(): void
    {
        $pdo = self::fleet();
        (new AssignmentService($pdo))->assign(1, 7, '2027-03-14 08:00');
        $this->assertSame(['7', 'affecte'], array_map('strval', $pdo->query('SELECT driver_id, status FROM vehicles WHERE id = 1')->fetch(PDO::FETCH_NUM)));
        $this->assertSame('1', (string) $pdo->query('SELECT COUNT(*) FROM assignments WHERE vehicle_id = 1 AND driver_id = 7')->fetchColumn());
        $this->assertFalse($pdo->inTransaction());
    }

    #[TestDox('L\'historique échoue : le véhicule reste disponible')]
    public function test_echec_historique(): void
    {
        $pdo = self::fleet();
        $pdo->exec("CREATE TRIGGER panne BEFORE INSERT ON assignments BEGIN SELECT RAISE(ABORT, 'disque plein'); END");
        try {
            (new AssignmentService($pdo))->assign(2, 7, '2027-03-14 08:00');
            $this->fail('aucune exception');
        } catch (PDOException $e) {
            $this->assertStringContainsString('disque plein', $e->getMessage());
        }
        $this->assertSame(['', 'disponible'], array_map('strval', $pdo->query('SELECT driver_id, status FROM vehicles WHERE id = 2')->fetch(PDO::FETCH_NUM)));
        $this->assertFalse($pdo->inTransaction());
    }

    #[TestDox('Un véhicule à l\'atelier est refusé')]
    public function test_atelier(): void
    {
        $this->expectException(AssignmentRefused::class);
        (new AssignmentService(self::fleet()))->assign(3, 7, '2027-03-14 08:00');
    }
}
