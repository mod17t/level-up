<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class BuildCacheRulesTest extends TestCase
{
    /** @return array<string, string> */
    private static function files(): array
    {
        return [
            'composer.json' => '{"require":{"php":"^8.3"}}',
            'composer.lock' => '{"packages":[]}',
            'src/Fleet.php' => '<?php final class Fleet {}',
            'src/Vehicle.php' => '<?php final class Vehicle {}',
            'srcold/Legacy.php' => '<?php // ancien',
            'README.md' => '# FlottO',
            '.git/HEAD' => 'ref: refs/heads/main',
            'var/app.log' => 'journal',
        ];
    }

    /**
     * @param list<string> $dockerfile
     * @param array<string, string> $before
     * @param array<string, string> $after
     */
    private static function replan(array $dockerfile, array $before, array $after): array
    {
        return BuildCache::plan($dockerfile, $after, BuildCache::keys($dockerfile, $before));
    }

    #[TestDox('Les fichiers non copiés ne comptent pas')]
    public function test_non_copies(): void
    {
        $dockerfile = ['FROM php:8.3-fpm', 'COPY src/ ./src/', 'RUN php -l src/Fleet.php'];
        $after = self::files();
        $after['README.md'] = '# FlottO, version 2';
        $after['srcold/Legacy.php'] = '<?php // modifié';
        $after['.git/HEAD'] = 'ref: refs/heads/feature';
        $this->assertSame(['cache', 'cache', 'cache'], self::replan($dockerfile, self::files(), $after));

        $after['src/Vehicle.php'] = '<?php final class Vehicle { }';
        $this->assertSame(['cache', 'build', 'build'], self::replan($dockerfile, self::files(), $after));
    }

    #[TestDox('Un fichier renommé, même contenu : le COPY change')]
    public function test_renommage(): void
    {
        $dockerfile = ['FROM php:8.3-fpm', 'COPY src ./src'];
        $after = self::files();
        $after['src/Car.php'] = $after['src/Vehicle.php'];
        unset($after['src/Vehicle.php']);
        $this->assertSame(['cache', 'build'], self::replan($dockerfile, self::files(), $after));
    }

    #[TestDox('Le .dockerignore protège le cache de COPY . .')]
    public function test_dockerignore(): void
    {
        $dockerfile = ['FROM php:8.3-fpm', 'COPY . .', 'RUN composer dump-autoload'];
        $before = self::files();
        $after = $before;
        $after['.git/HEAD'] = 'ref: refs/heads/feature';
        $after['var/app.log'] = 'journal plus long';
        $this->assertSame(['cache', 'build', 'build'], self::replan($dockerfile, $before, $after));

        $before['.dockerignore'] = "# fichiers inutiles\n.git\n\n*.log\n";
        $after['.dockerignore'] = $before['.dockerignore'];
        $this->assertSame(['cache', 'cache', 'cache'], self::replan($dockerfile, $before, $after));

        $after['.dockerignore'] .= "README.md\n";
        $this->assertSame(['cache', 'build', 'build'], self::replan($dockerfile, $before, $after));
    }

    #[TestDox('Un motif de dossier exclut tout son contenu')]
    public function test_motif_dossier(): void
    {
        $dockerfile = ['FROM php:8.3-fpm', 'COPY . .'];
        $before = self::files() + ['.dockerignore' => "srcold\n"];
        $after = $before;
        $after['srcold/Legacy.php'] = '<?php // changé';
        $after['srcold/Other.php'] = '<?php // nouveau';
        $this->assertSame(['cache', 'cache'], self::replan($dockerfile, $before, $after));
        $after['src/Fleet.php'] = '<?php // changé';
        $this->assertSame(['cache', 'build'], self::replan($dockerfile, $before, $after));
    }

    #[TestDox('Le texte est normalisé')]
    public function test_normalisation(): void
    {
        $before = ['FROM php:8.3-fpm', 'COPY composer.json ./', 'RUN composer install --no-dev'];
        $after = ['  from   php:8.3-fpm ', 'copy  composer.json   ./', "RUN\tcomposer install  --no-dev"];
        $this->assertSame(['cache', 'cache', 'cache'], self::replan($after, self::files(), self::files()));
        $this->assertSame(BuildCache::keys($before, self::files()), BuildCache::keys($after, self::files()));
        $this->assertNotSame(
            BuildCache::keys(['FROM php:8.3-fpm', 'RUN echo A'], [])[1],
            BuildCache::keys(['FROM php:8.3-fpm', 'RUN echo a'], [])[1],
        );
    }

    #[TestDox('Changer l\'image de base reconstruit tout')]
    public function test_from(): void
    {
        $before = ['FROM php:8.3-fpm', 'WORKDIR /app', 'COPY src ./src'];
        $after = ['FROM php:8.4-fpm', 'WORKDIR /app', 'COPY src ./src'];
        $this->assertSame(['build', 'build', 'build'], BuildCache::plan($after, self::files(), BuildCache::keys($before, self::files())));
    }

    #[TestDox('La clé dépend de toutes les instructions précédentes')]
    public function test_cles_chainees(): void
    {
        $php83 = ['FROM php:8.3-fpm', 'WORKDIR /app', 'RUN apt-get update'];
        $php84 = ['FROM php:8.4-fpm', 'WORKDIR /app', 'RUN apt-get update'];
        $keys83 = BuildCache::keys($php83, self::files());
        $keys84 = BuildCache::keys($php84, self::files());
        foreach ([1, 2] as $i) {
            $this->assertNotSame($keys83[$i], $keys84[$i], 'Une même instruction après une instruction différente n\'a pas la même clé.');
        }
        $this->assertSame(['cache', 'build', 'build'], BuildCache::plan($php83, self::files(), [$keys83[0], $keys84[1], $keys84[2]]));
    }

    #[TestDox('Après une reconstruction, plus rien ne vient du cache')]
    public function test_apres_une_reconstruction(): void
    {
        $dockerfile = ['FROM php:8.3-fpm', 'WORKDIR /app', 'RUN apt-get update', 'COPY src ./src'];
        $keys = BuildCache::keys($dockerfile, self::files());
        $this->assertSame(['cache', 'build', 'build', 'build'], BuildCache::plan($dockerfile, self::files(), [$keys[0], $keys[2], $keys[3]]));
        $this->assertSame(['build', 'build', 'build', 'build'], BuildCache::plan($dockerfile, self::files(), []));
    }

    #[TestDox('COPY --from ne lit pas le contexte, les options sont ignorées')]
    public function test_from_stage(): void
    {
        $dockerfile = ['FROM php:8.3-fpm', 'COPY --from=deps /app/vendor ./vendor', 'COPY --chown=www-data src ./src'];
        $after = self::files();
        $after['README.md'] = 'autre';
        $this->assertSame(['cache', 'cache', 'cache'], self::replan($dockerfile, self::files(), $after));
        $after['src/Fleet.php'] = '<?php // autre';
        $this->assertSame(['cache', 'cache', 'build'], self::replan($dockerfile, self::files(), $after));
    }

    #[TestDox('Plusieurs sources, et une source introuvable')]
    public function test_sources(): void
    {
        $dockerfile = ['FROM php:8.3-fpm', 'COPY composer.json composer.lock ./'];
        $after = self::files();
        $after['composer.json'] = '{}';
        $this->assertSame(['cache', 'build'], self::replan($dockerfile, self::files(), $after));

        try {
            BuildCache::keys(['FROM php:8.3-fpm', 'COPY composer.json symfony.lock ./'], self::files());
            $this->fail('aucune erreur');
        } catch (BuildError $e) {
            $this->assertSame('COPY : symfony.lock introuvable', $e->getMessage());
        }

        $this->expectException(BuildError::class);
        BuildCache::keys(['FROM php:8.3-fpm', 'COPY .git/HEAD ./'], self::files() + ['.dockerignore' => '.git']);
    }

    #[TestDox('Un dossier n\'attrape pas un dossier au nom plus long')]
    public function test_prefixe(): void
    {
        $dockerfile = ['FROM php:8.3-fpm', 'COPY src/ ./src/'];
        $after = self::files();
        $after['srcold/Legacy.php'] = '<?php // autre';
        $this->assertSame(['cache', 'cache'], self::replan($dockerfile, self::files(), $after));
    }
}
