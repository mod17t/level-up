<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class UrlGuardTest extends TestCase
{
    /** @param array<string, list<string>> $dns */
    public static function guard(array $dns): UrlGuard
    {
        $resolver = new class ($dns) implements Resolver {
            public function __construct(private array $dns) {}
            public function resolve(string $host): array { return $this->dns[strtolower($host)] ?? []; }
        };
        return new UrlGuard($resolver);
    }

    #[TestDox('Une affiche sur un site public : l\'adresse résolue')]
    public function test_public(): void
    {
        $guard = self::guard(['cdn.affiches.example' => ['93.184.216.34']]);
        $this->assertSame('93.184.216.34', $guard->check('https://cdn.affiches.example/rock-2027.jpg'));
    }

    #[TestDox('Les métadonnées du serveur : refusé')]
    public function test_metadonnees(): void
    {
        try {
            self::guard([])->check('https://169.254.169.254/latest/meta-data/');
            $this->fail('URL acceptée');
        } catch (Blocked $e) {
            $this->assertSame('adresse-interne', $e->reason());
        }
    }
}
