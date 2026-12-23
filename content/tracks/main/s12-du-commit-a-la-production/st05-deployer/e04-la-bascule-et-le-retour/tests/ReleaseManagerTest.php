<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ReleaseManagerTest extends TestCase
{
    /** Un serveur en mémoire qui note chaque opération. */
    public static function server(array $releases = [], ?string $current = null, array $health = []): object
    {
        return new class ($releases, $current, $health) implements Server {
            public array $log = [];
            public function __construct(public array $dirs, public ?string $cur, public array $health) {}
            public function upload(string $name, string $version): void { $this->log[] = "upload $name"; $this->dirs[] = $name; }
            public function releases(): array { $copy = $this->dirs; shuffle($copy); return $copy; }
            public function remove(string $name): void { $this->log[] = "remove $name"; $this->dirs = array_values(array_diff($this->dirs, [$name])); }
            public function link(string $name): void { $this->log[] = "link $name"; $this->cur = $name; }
            public function current(): ?string { return $this->cur; }
            public function healthy(): bool { $ok = array_shift($this->health) ?? true; $this->log[] = 'healthy ' . ($ok ? 'oui' : 'non'); return $ok; }
        };
    }

    public static function clock(string $at): Clock
    {
        return new class ($at) implements Clock {
            public function __construct(private string $at) {}
            public function now(): DateTimeImmutable { return new DateTimeImmutable($this->at); }
        };
    }

    #[TestDox('Un déploiement réussi : déposer, basculer, vérifier')]
    public function test_reussi(): void
    {
        $server = self::server(['20270310090000-v4.1.0'], '20270310090000-v4.1.0');
        $name = (new ReleaseManager($server, self::clock('2027-03-14 10:30:00')))->deploy('v4.2.0');
        $this->assertSame('20270314103000-v4.2.0', $name);
        $this->assertSame(['upload 20270314103000-v4.2.0', 'link 20270314103000-v4.2.0', 'healthy oui'], $server->log);
    }

    #[TestDox('La sonde échoue : retour à la version précédente')]
    public function test_sonde_en_echec(): void
    {
        $server = self::server(['20270310090000-v4.1.0'], '20270310090000-v4.1.0', [false]);
        try {
            (new ReleaseManager($server, self::clock('2027-03-14 10:30:00')))->deploy('v4.2.0');
            $this->fail('déploiement accepté');
        } catch (DeployError $e) {
            $this->assertSame('sonde en échec, retour à 20270310090000-v4.1.0', $e->getMessage());
        }
        $this->assertSame('20270310090000-v4.1.0', $server->cur);
        $this->assertSame(['20270310090000-v4.1.0'], $server->dirs);
    }

    #[TestDox('Le retour arrière bascule sur la version précédente')]
    public function test_retour_arriere(): void
    {
        $server = self::server(['20270314103000-v4.2.0', '20270310090000-v4.1.0'], '20270314103000-v4.2.0');
        $this->assertSame('20270310090000-v4.1.0', (new ReleaseManager($server, self::clock('2027-03-14 11:00:00')))->rollback());
        $this->assertSame(['link 20270310090000-v4.1.0', 'healthy oui'], $server->log);
    }
}
