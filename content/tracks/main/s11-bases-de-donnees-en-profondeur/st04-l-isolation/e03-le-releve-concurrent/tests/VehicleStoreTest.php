<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class VehicleStoreTest extends TestCase
{
    /** @return array{PDO, PDO} */
    public static function twoConnections(): array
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

    #[TestDox('Un enregistrement simple incrémente la version')]
    public function test_simple(): void
    {
        [$pdo] = self::twoConnections();
        $store = new VehicleStore($pdo);
        $saved = $store->save($store->load(42)->withOdometer(48350));
        $this->assertSame(13, $saved->version);
        $reloaded = $store->load(42);
        $this->assertSame([48350, 13], [$reloaded->odometer, $reloaded->version]);
    }

    #[TestDox('Camille puis Sacha : Sacha est prévenue')]
    public function test_conflit(): void
    {
        [$first, $second] = self::twoConnections();
        $camille = new VehicleStore($first);
        $sacha = new VehicleStore($second);

        $formCamille = $camille->load(42);
        $formSacha = $sacha->load(42);
        $camille->save($formCamille->withOdometer(48350)->withStatus('atelier'));

        try {
            $sacha->save($formSacha->withOdometer(48260));
            $this->fail('écrasement silencieux');
        } catch (StaleVehicle) {
        }
        $final = $camille->load(42);
        $this->assertSame([48350, 'atelier', 13], [$final->odometer, $final->status, $final->version]);
    }
}
