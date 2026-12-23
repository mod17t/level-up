<?php

interface Server
{
    /** Dépose la version dans releases/<name>. */
    public function upload(string $name, string $version): void;

    /** @return list<string> les noms des dossiers de releases/, dans un ordre quelconque */
    public function releases(): array;

    public function remove(string $name): void;

    /** Fait pointer current vers releases/<name>, de façon atomique. */
    public function link(string $name): void;

    /** Le nom vers lequel pointe current, ou null. */
    public function current(): ?string;

    /** La sonde de santé de la version courante. */
    public function healthy(): bool;
}

interface Clock
{
    public function now(): DateTimeImmutable;
}

final class DeployError extends RuntimeException {}
