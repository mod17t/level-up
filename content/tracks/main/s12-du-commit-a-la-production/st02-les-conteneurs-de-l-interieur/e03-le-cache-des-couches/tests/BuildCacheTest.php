<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class BuildCacheTest extends TestCase
{
    /** @return list<string> */
    public static function dockerfile(): array
    {
        return [
            'FROM php:8.3-fpm',
            'WORKDIR /app',
            'COPY composer.json composer.lock ./',
            'RUN composer install --no-dev',
            'COPY . .',
        ];
    }

    /** @return array<string, string> */
    public static function context(): array
    {
        return [
            'composer.json' => '{"require":{"php":"^8.3"}}',
            'composer.lock' => '{"packages":[]}',
            'src/Fleet.php' => '<?php final class Fleet {}',
            'public/index.php' => '<?php require "../src/Fleet.php";',
        ];
    }

    #[TestDox('Rien n\'a changé : tout vient du cache')]
    public function test_rien_n_a_change(): void
    {
        $cache = BuildCache::keys(self::dockerfile(), self::context());
        $this->assertSame(array_fill(0, 5, 'cache'), BuildCache::plan(self::dockerfile(), self::context(), $cache));
    }

    #[TestDox('Une ligne de PHP change : seul le dernier COPY est rejoué')]
    public function test_le_code_change(): void
    {
        $cache = BuildCache::keys(self::dockerfile(), self::context());
        $context = self::context();
        $context['src/Fleet.php'] = '<?php final class Fleet { public int $size = 0; }';
        $this->assertSame(['cache', 'cache', 'cache', 'cache', 'build'], BuildCache::plan(self::dockerfile(), $context, $cache));
    }

    #[TestDox('Le verrou des dépendances change : l\'installation est rejouée')]
    public function test_les_dependances_changent(): void
    {
        $cache = BuildCache::keys(self::dockerfile(), self::context());
        $context = self::context();
        $context['composer.lock'] = '{"packages":[{"name":"monolog/monolog"}]}';
        $this->assertSame(['cache', 'cache', 'build', 'build', 'build'], BuildCache::plan(self::dockerfile(), $context, $cache));
    }
}
