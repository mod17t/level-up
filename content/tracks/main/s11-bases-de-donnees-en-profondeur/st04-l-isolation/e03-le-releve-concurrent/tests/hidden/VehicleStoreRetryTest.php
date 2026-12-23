<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class VehicleStoreRetryTest extends TestCase
{
    /** @return array{PDO, PDO} */
    private static function pair(): array
    {
        $file = sys_get_temp_dir() . '/flotto-' . bin2hex(random_bytes(6)) . '.sqlite';
        $first = new PDO("sqlite:$file");
        $second = new PDO("sqlite:$file");
        foreach ([$first, $second] as $pdo) {
            $pdo->setAttribute(PDO::ATTR_TIMEOUT, 0);
        }
        $first->exec('CREATE TABLE vehicles (id INTEGER PRIMARY KEY, odometer INTEGER NOT NULL, status TEXT NOT NULL, version INTEGER NOT NULL)');
        $first->exec("INSERT INTO vehicles VALUES (42, 48200, 'disponible', 12), (43, 9100, 'disponible', 1)");
        return [$first, $second];
    }

    #[TestDox('Introuvable au chargement et à l\'enregistrement')]
    public function test_introuvable(): void
    {
        [$first, $second] = self::pair();
        $store = new VehicleStore($first);
        try {
            $store->load(99);
            $this->fail('chargé');
        } catch (VehicleNotFound) {
        }
        $state = $store->load(43);
        $second->exec('DELETE FROM vehicles WHERE id = 43');
        $this->expectException(VehicleNotFound::class);
        $store->save($state->withOdometer(9200));
    }

    #[TestDox('Une valeur identique est un enregistrement, pas un conflit')]
    public function test_meme_valeur(): void
    {
        [$first] = self::pair();
        $store = new VehicleStore($first);
        $saved = $store->save($store->load(42));
        $this->assertSame(13, $saved->version);
        $this->assertSame(13, $store->load(42)->version);
    }

    #[TestDox('Un autre véhicule n\'est pas touché')]
    public function test_autre_vehicule(): void
    {
        [$first] = self::pair();
        $store = new VehicleStore($first);
        $store->save($store->load(42)->withOdometer(50000));
        $other = $store->load(43);
        $this->assertSame([9100, 1], [$other->odometer, $other->version]);
    }

    #[TestDox('update : un conflit au premier essai, la modification est réappliquée sur l\'état frais')]
    public function test_reessai(): void
    {
        [$first, $second] = self::pair();
        $store = new VehicleStore($first);
        $calls = 0;
        $result = $store->update(42, function (VehicleState $s) use (&$calls, $second): VehicleState {
            $calls++;
            if ($calls === 1) {
                $second->exec("UPDATE vehicles SET status = 'atelier', version = version + 1 WHERE id = 42");
            }
            return $s->withOdometer(max($s->odometer, 48350));
        });
        $this->assertSame(2, $calls);
        $this->assertSame([48350, 'atelier', 14], [$result->odometer, $result->status, $result->version]);
        $stored = $store->load(42);
        $this->assertSame([48350, 'atelier', 14], [$stored->odometer, $stored->status, $stored->version]);
    }

    #[TestDox('update : trois conflits, la dernière exception remonte')]
    public function test_abandon(): void
    {
        [$first, $second] = self::pair();
        $store = new VehicleStore($first);
        $calls = 0;
        try {
            $store->update(42, function (VehicleState $s) use (&$calls, $second): VehicleState {
                $calls++;
                $second->exec('UPDATE vehicles SET version = version + 1 WHERE id = 42');
                return $s->withOdometer(60000);
            });
            $this->fail('enregistré malgré les conflits');
        } catch (StaleVehicle) {
        }
        $this->assertSame(3, $calls);
        $this->assertSame(48200, $store->load(42)->odometer);
    }

    #[TestDox('update : le nombre d\'essais est respecté')]
    public function test_essais(): void
    {
        [$first, $second] = self::pair();
        $store = new VehicleStore($first);
        $calls = 0;
        try {
            $store->update(42, function (VehicleState $s) use (&$calls, $second): VehicleState {
                $calls++;
                $second->exec('UPDATE vehicles SET version = version + 1 WHERE id = 42');
                return $s;
            }, 5);
        } catch (StaleVehicle) {
        }
        $this->assertSame(5, $calls);
    }

    #[TestDox('update sans conflit : un seul appel')]
    public function test_sans_conflit(): void
    {
        [$first] = self::pair();
        $calls = 0;
        $result = (new VehicleStore($first))->update(43, function (VehicleState $s) use (&$calls): VehicleState {
            $calls++;
            return $s->withStatus('atelier');
        });
        $this->assertSame([1, 'atelier', 2], [$calls, $result->status, $result->version]);
    }
}
