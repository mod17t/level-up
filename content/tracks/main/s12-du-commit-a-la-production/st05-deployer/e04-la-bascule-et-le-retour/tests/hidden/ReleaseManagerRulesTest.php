<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ReleaseManagerRulesTest extends TestCase
{
    private static function host(array $releases = [], ?string $current = null, array $health = []): object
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

    private static function at(string $time): Clock
    {
        return new class ($time) implements Clock {
            public function __construct(private string $t) {}
            public function now(): DateTimeImmutable { return new DateTimeImmutable($this->t); }
        };
    }

    #[TestDox('Le nettoyage garde les plus récentes, après la sonde')]
    public function test_nettoyage(): void
    {
        $old = ['20270301000000-v4.0.0', '20270302000000-v4.0.1', '20270303000000-v4.0.2', '20270304000000-v4.0.3', '20270305000000-v4.0.4'];
        $server = self::host($old, '20270305000000-v4.0.4');
        (new ReleaseManager($server, self::at('2027-03-06 08:00:00'), 3))->deploy('v4.1.0');
        $this->assertSame([
            'upload 20270306080000-v4.1.0', 'link 20270306080000-v4.1.0', 'healthy oui',
            'remove 20270301000000-v4.0.0', 'remove 20270302000000-v4.0.1', 'remove 20270303000000-v4.0.2',
        ], $server->log);
        $remaining = $server->dirs;
        sort($remaining);
        $this->assertSame(['20270304000000-v4.0.3', '20270305000000-v4.0.4', '20270306080000-v4.1.0'], $remaining);
    }

    #[TestDox('Par défaut, cinq versions sont gardées')]
    public function test_cinq_par_defaut(): void
    {
        $old = [];
        for ($d = 1; $d <= 5; $d++) { $old[] = sprintf('202703%02d000000-v4.0.%d', $d, $d); }
        $server = self::host($old, end($old));
        (new ReleaseManager($server, self::at('2027-03-09 08:00:00')))->deploy('v4.1.0');
        $this->assertSame(['upload 20270309080000-v4.1.0', 'link 20270309080000-v4.1.0', 'healthy oui', 'remove 20270301000000-v4.0.1'], $server->log);
    }

    #[TestDox('Échec de la sonde au premier déploiement : rien n\'est supprimé')]
    public function test_premier_deploiement_en_echec(): void
    {
        $server = self::host([], null, [false]);
        try {
            (new ReleaseManager($server, self::at('2027-03-14 10:30:00')))->deploy('v1.0.0');
            $this->fail('accepté');
        } catch (DeployError $e) {
            $this->assertSame('sonde en échec, aucune version précédente', $e->getMessage());
        }
        $this->assertSame(['upload 20270314103000-v1.0.0', 'link 20270314103000-v1.0.0', 'healthy non'], $server->log);
    }

    #[TestDox('Échec de la sonde : rebascule avant de supprimer, et aucun nettoyage')]
    public function test_ordre_en_echec(): void
    {
        $old = ['20270301000000-v4.0.0', '20270302000000-v4.0.1'];
        $server = self::host($old, '20270302000000-v4.0.1', [false]);
        try {
            (new ReleaseManager($server, self::at('2027-03-14 10:30:00'), 1))->deploy('v4.2.0');
        } catch (DeployError) {
        }
        $this->assertSame([
            'upload 20270314103000-v4.2.0', 'link 20270314103000-v4.2.0', 'healthy non',
            'link 20270302000000-v4.0.1', 'remove 20270314103000-v4.2.0',
        ], $server->log);
    }

    #[TestDox('Version mal formée, ou déjà présente : rien ne bouge')]
    public function test_refus(): void
    {
        $wrong = [];
        foreach (['4.2.0', 'v4.2', 'v4.2.0-rc1', 'v4.2.0 ', "v4.2.0\n", ''] as $version) {
            $server = self::host();
            $shown = addcslashes($version, "\n");
            try {
                (new ReleaseManager($server, self::at('2027-03-14 10:30:00')))->deploy($version);
                $wrong[] = "« $shown » accepté";
            } catch (InvalidArgumentException) {
                if ($server->log !== []) { $wrong[] = "« $shown » : opérations faites"; }
            }
        }
        $this->assertSame([], $wrong);

        $server = self::host(['20270314103000-v4.2.0'], '20270314103000-v4.2.0');
        try {
            (new ReleaseManager($server, self::at('2027-03-14 10:30:00')))->deploy('v4.2.0');
            $this->fail('doublon accepté');
        } catch (DeployError $e) {
            $this->assertSame('version déjà présente : 20270314103000-v4.2.0', $e->getMessage());
        }
        $this->assertSame([], $server->log);
    }

    #[TestDox('Retours arrière successifs, puis plus de version précédente')]
    public function test_retours_successifs(): void
    {
        $server = self::host(['20270303000000-v3.0.0', '20270301000000-v1.0.0', '20270302000000-v2.0.0'], '20270303000000-v3.0.0');
        $manager = new ReleaseManager($server, self::at('2027-03-14 10:30:00'));
        $this->assertSame('20270302000000-v2.0.0', $manager->rollback());
        $this->assertSame('20270301000000-v1.0.0', $manager->rollback());
        try {
            $manager->rollback();
            $this->fail('retour impossible accepté');
        } catch (DeployError $e) {
            $this->assertSame('aucune version précédente', $e->getMessage());
        }
        $this->assertSame(3, count($server->dirs));
    }

    #[TestDox('Retour arrière sans version courante, ou en échec de sonde')]
    public function test_retour_cas_limites(): void
    {
        $server = self::host(['20270301000000-v1.0.0'], null);
        try {
            (new ReleaseManager($server, self::at('2027-03-14 10:30:00')))->rollback();
            $this->fail('accepté');
        } catch (DeployError $e) {
            $this->assertSame('aucune version précédente', $e->getMessage());
        }

        $server = self::host(['20270301000000-v1.0.0', '20270302000000-v2.0.0'], '20270302000000-v2.0.0', [false]);
        try {
            (new ReleaseManager($server, self::at('2027-03-14 10:30:00')))->rollback();
            $this->fail('accepté');
        } catch (DeployError $e) {
            $this->assertSame('sonde en échec après retour arrière', $e->getMessage());
        }
        $this->assertSame('20270301000000-v1.0.0', $server->cur);
    }
}
