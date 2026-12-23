<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ConfigTest extends TestCase
{
    /** @return array<string, string> */
    public static function production(): array
    {
        return [
            'APP_ENV' => 'prod',
            'DATABASE_URL' => 'mysql://flotto:Tr0mb0ne-Vert@db:3306/flotto',
            'APP_SECRET' => str_repeat('k', 40),
        ];
    }

    #[TestDox('Une configuration de production : les défauts, et un résumé sans secret')]
    public function test_production(): void
    {
        $config = Config::fromEnv(self::production());
        $this->assertSame([10, false], [$config->httpTimeout, $config->debug]);
        $this->assertSame(
            "APP_ENV=prod\nDATABASE_URL=mysql://flotto:****@db:3306/flotto\nAPP_SECRET=****\nHTTP_TIMEOUT=10\nDEBUG=false",
            $config->describe(),
        );
    }

    #[TestDox('Toutes les erreurs en une fois')]
    public function test_toutes_les_erreurs(): void
    {
        try {
            Config::fromEnv(['APP_ENV' => 'staging', 'HTTP_TIMEOUT' => 'abc']);
            $this->fail('configuration acceptée');
        } catch (ConfigError $e) {
            $this->assertSame(
                ['APP_ENV invalide : staging', 'DATABASE_URL manquante', 'APP_SECRET manquante', 'HTTP_TIMEOUT invalide : abc'],
                $e->errors(),
            );
        }
    }
}
