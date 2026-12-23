<?php

declare(strict_types=1);

final class Psr4Map
{
    /** @var array<string, string> préfixe (terminé par \) => dossier (terminé par /) */
    private readonly array $prefixes;

    /** @param array<string, string> $psr4 la section autoload.psr-4 de composer.json */
    public function __construct(array $psr4)
    {
        $prefixes = [];
        foreach ($psr4 as $prefix => $dir) {
            $prefixes[rtrim($prefix, '\\') . '\\'] = rtrim($dir, '/') . '/';
        }
        $this->prefixes = $prefixes;
    }

    public function pathFor(string $class): ?string
    {
        $class = ltrim($class, '\\');
        $best = null;
        foreach ($this->prefixes as $prefix => $dir) {
            if (str_starts_with($class, $prefix) && ($best === null || strlen($prefix) > strlen($best))) {
                $best = $prefix;
            }
        }
        if ($best === null) {
            return null;
        }
        $relative = substr($class, strlen($best));
        if ($relative === '') {
            return null;
        }
        return $this->prefixes[$best] . str_replace('\\', '/', $relative) . '.php';
    }
}
