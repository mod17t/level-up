<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ConfigRulesTest extends TestCase
{
    /** @return array<string, string> */
    private static function base(): array
    {
        return [
            'APP_ENV' => 'dev',
            'DATABASE_URL' => 'mysql://dev:Cl4rinette@127.0.0.1/flotto?charset=utf8mb4',
            'APP_SECRET' => str_repeat('s', 32),
        ];
    }

    /** @param array<string, string> $env */
    private static function errorsOf(array $env): array
    {
        try {
            Config::fromEnv($env);
            return [];
        } catch (ConfigError $e) {
            return $e->errors();
        }
    }

    #[TestDox('Les secrets n\'apparaissent dans aucun message')]
    public function test_secrets_absents(): void
    {
        $env = ['APP_ENV' => 'prod', 'DATABASE_URL' => 'postgres://u:Saxophone-42@db/x', 'APP_SECRET' => 'Contrebasse-31', 'DEBUG' => 'true'];
        $errors = self::errorsOf($env);
        $this->assertSame(['DATABASE_URL invalide', 'APP_SECRET trop courte', 'DEBUG interdit en production'], $errors);
        try {
            Config::fromEnv($env);
        } catch (ConfigError $e) {
            $this->assertStringNotContainsString('Saxophone', $e->getMessage());
            $this->assertStringNotContainsString('Contrebasse', $e->getMessage());
        }
    }

    #[TestDox('HTTP_TIMEOUT : bornes et formes refusées')]
    public function test_timeout(): void
    {
        $wrong = [];
        foreach (['1' => 1, '60' => 60, '25' => 25] as $raw => $expected) {
            $config = Config::fromEnv(self::base() + ['HTTP_TIMEOUT' => (string) $raw]);
            if ($config->httpTimeout !== $expected) { $wrong[] = "$raw accepté à tort comme {$config->httpTimeout}"; }
        }
        foreach (['0', '61', '-5', '10.5', ' 10', '1e1', '010', 'dix'] as $raw) {
            if (self::errorsOf(self::base() + ['HTTP_TIMEOUT' => $raw]) !== ["HTTP_TIMEOUT invalide : $raw"]) { $wrong[] = "« $raw » accepté"; }
        }
        $this->assertSame([], $wrong);
    }

    #[TestDox('DEBUG : les quatre formes, et le refus en production')]
    public function test_debug(): void
    {
        $this->assertTrue(Config::fromEnv(self::base() + ['DEBUG' => '1'])->debug);
        $this->assertTrue(Config::fromEnv(self::base() + ['DEBUG' => 'true'])->debug);
        $this->assertFalse(Config::fromEnv(self::base() + ['DEBUG' => '0'])->debug);
        $this->assertFalse(Config::fromEnv(['APP_ENV' => 'prod', 'DEBUG' => 'false'] + self::base())->debug);
        $this->assertSame(['DEBUG invalide : oui'], self::errorsOf(self::base() + ['DEBUG' => 'oui']));
        $this->assertSame(['DEBUG invalide : TRUE'], self::errorsOf(self::base() + ['DEBUG' => 'TRUE']));
        $this->assertSame(['DEBUG interdit en production'], self::errorsOf(['APP_ENV' => 'prod', 'DEBUG' => '1'] + self::base()));
    }

    #[TestDox('Vide vaut absent')]
    public function test_vide(): void
    {
        $this->assertSame(
            ['APP_ENV manquante', 'DATABASE_URL manquante', 'APP_SECRET manquante'],
            self::errorsOf(['APP_ENV' => '', 'DATABASE_URL' => '', 'APP_SECRET' => '', 'HTTP_TIMEOUT' => '', 'DEBUG' => '']),
        );
        $config = Config::fromEnv(self::base() + ['HTTP_TIMEOUT' => '', 'DEBUG' => '']);
        $this->assertSame([10, false], [$config->httpTimeout, $config->debug]);
    }

    #[TestDox('Le résumé masque le mot de passe, garde le reste de l\'URL')]
    public function test_resume(): void
    {
        $this->assertSame(
            "APP_ENV=dev\nDATABASE_URL=mysql://dev:****@127.0.0.1/flotto?charset=utf8mb4\nAPP_SECRET=****\nHTTP_TIMEOUT=30\nDEBUG=true",
            Config::fromEnv(self::base() + ['HTTP_TIMEOUT' => '30', 'DEBUG' => 'true'])->describe(),
        );
        $withoutPassword = ['DATABASE_URL' => 'mysql://lecture@db:3306/flotto'] + self::base();
        $this->assertStringContainsString("DATABASE_URL=mysql://lecture@db:3306/flotto\n", Config::fromEnv($withoutPassword)->describe());
    }
}
