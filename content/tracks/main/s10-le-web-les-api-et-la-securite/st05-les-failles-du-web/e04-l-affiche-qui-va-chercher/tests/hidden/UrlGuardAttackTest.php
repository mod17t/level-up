<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class UrlGuardAttackTest extends TestCase
{
    private static function guard(array $dns = []): UrlGuard
    {
        $resolver = new class ($dns) implements Resolver {
            public function __construct(private array $dns) {}
            public function resolve(string $host): array { return $this->dns[strtolower($host)] ?? []; }
        };
        return new UrlGuard($resolver);
    }

    private static function reason(string $url, array $dns = []): string
    {
        try {
            return 'accepté : ' . self::guard($dns)->check($url);
        } catch (Blocked $e) {
            return $e->reason();
        }
    }

    #[TestDox('L\'URL, le schéma, les identifiants et le port')]
    public function test_forme(): void
    {
        $dns = ['affiches.example' => ['93.184.216.34']];
        $expected = [
            'http:///x' => 'url',
            'https://' => 'url',
            '/affiche.jpg' => 'url',
            'http://affiches.example/a.jpg' => 'schema',
            'ftp://affiches.example/a.jpg' => 'schema',
            'file:///etc/passwd' => 'url',
            'gopher://affiches.example:6379/_SET' => 'schema',
            '//affiches.example/a.jpg' => 'schema',
            'https://admin:secret@affiches.example/a.jpg' => 'identifiants',
            'https://admin@affiches.example/a.jpg' => 'identifiants',
            'https://affiches.example:8443/a.jpg' => 'port',
            'https://affiches.example:80/a.jpg' => 'port',
        ];
        $got = [];
        foreach ($expected as $url => $_) {
            $got[$url] = self::reason($url, $dns);
        }
        $this->assertSame($expected, $got);
        $this->assertSame('accepté : 93.184.216.34', self::reason('HTTPS://affiches.example:443/a.jpg', $dns));
    }

    #[TestDox('Les hôtes déguisés en nombres sont refusés')]
    public function test_hotes_deguises(): void
    {
        foreach (['https://2130706433/', 'https://0x7f000001/', 'https://0x7f.1/', 'https://127.1/', 'https://017700000001/', 'https://localhost./', 'https://-evil.example/', 'https://evil-.example/', 'https://ev_il.example/', 'https://affiches.e/', 'https://[not-an-ip]/'] as $url) {
            $this->assertSame('hote', self::reason($url, ['localhost.' => ['8.8.8.8']]), $url);
        }
    }

    #[TestDox('Un nom qui ne se résout pas')]
    public function test_resolution(): void
    {
        $this->assertSame('resolution', self::reason('https://inconnu.example/a.jpg'));
    }

    #[TestDox('Les adresses IPv4 internes, littérales ou résolues')]
    public function test_ipv4(): void
    {
        $internal = ['0.0.0.0', '0.1.2.3', '10.0.0.1', '10.255.255.255', '100.64.0.1', '100.127.255.254', '127.0.0.1', '127.255.0.9', '169.254.169.254',
            '172.16.0.1', '172.31.255.255', '192.168.1.10', '224.0.0.1', '239.1.1.1', '240.0.0.1', '255.255.255.255'];
        $public = ['9.255.255.255', '11.0.0.1', '100.63.255.255', '100.128.0.1', '128.0.0.1', '169.253.1.1', '172.15.255.255', '172.32.0.1', '192.167.1.1', '192.169.0.1', '223.255.255.255', '93.184.216.34'];
        $wrong = [];
        foreach ($internal as $ip) {
            if (self::reason("https://$ip/a.jpg") !== 'adresse-interne') {
                $wrong[] = "$ip devrait être interne";
            }
            if (self::reason('https://piege.example/a.jpg', ['piege.example' => [$ip]]) !== 'adresse-interne') {
                $wrong[] = "$ip résolue devrait être interne";
            }
        }
        foreach ($public as $ip) {
            if (self::reason("https://$ip/a.jpg") !== "accepté : $ip") {
                $wrong[] = "$ip devrait être publique";
            }
        }
        $this->assertSame([], $wrong);
    }

    #[TestDox('Les adresses IPv6 internes, et IPv4 cachées dans IPv6')]
    public function test_ipv6(): void
    {
        $internal = ['::', '::1', 'fc00::1', 'fd12:3456::1', 'fe80::1', 'febf::1', 'ff02::1', '::ffff:127.0.0.1', '::ffff:169.254.169.254', '::ffff:a9fe:a9fe', '0:0:0:0:0:ffff:10.0.0.1'];
        $public = ['2001:db8::1', '2606:4700::1111', 'fec0::1', 'fbff::1', '::ffff:93.184.216.34'];
        $wrong = [];
        foreach ($internal as $ip) {
            if (self::reason("https://[$ip]/a.jpg") !== 'adresse-interne') {
                $wrong[] = "[$ip] devrait être interne";
            }
            if (self::reason('https://v6.example/a.jpg', ['v6.example' => [$ip]]) !== 'adresse-interne') {
                $wrong[] = "$ip résolue devrait être interne";
            }
        }
        foreach ($public as $ip) {
            if (self::reason("https://[$ip]/a.jpg") !== "accepté : $ip") {
                $wrong[] = "[$ip] devrait être publique : " . self::reason("https://[$ip]/a.jpg");
            }
        }
        $this->assertSame([], $wrong);
    }

    #[TestDox('Toutes les adresses résolues sont vérifiées, et la première est renvoyée')]
    public function test_toutes(): void
    {
        $this->assertSame('adresse-interne', self::reason('https://rebind.example/a.jpg', ['rebind.example' => ['93.184.216.34', '10.0.0.5']]));
        $this->assertSame('accepté : 93.184.216.34', self::reason('https://multi.example/a.jpg', ['multi.example' => ['93.184.216.34', '2606:4700::1111']]));
    }

    #[TestDox('Une adresse mal formée renvoyée par le DNS n\'est pas publique')]
    public function test_mal_formee(): void
    {
        $this->assertSame('adresse-interne', self::reason('https://bizarre.example/a.jpg', ['bizarre.example' => ['999.1.1.1']]));
        $this->assertSame('adresse-interne', self::reason('https://bizarre.example/a.jpg', ['bizarre.example' => ['localhost']]));
    }

    #[TestDox('Le DNS n\'est interrogé que pour un nom de domaine valide')]
    public function test_pas_de_resolution_inutile(): void
    {
        $resolver = new class implements Resolver {
            public array $asked = [];
            public function resolve(string $host): array { $this->asked[] = $host; return ['93.184.216.34']; }
        };
        $guard = new UrlGuard($resolver);
        foreach (['https://8.8.8.8/', 'https://[2606:4700::1111]/', 'https://2130706433/', 'http://a.example/'] as $url) {
            try {
                $guard->check($url);
            } catch (Blocked) {
            }
        }
        $this->assertSame([], $resolver->asked);
    }
}
