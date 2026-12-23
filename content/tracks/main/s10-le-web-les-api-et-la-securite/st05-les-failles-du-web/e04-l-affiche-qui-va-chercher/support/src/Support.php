<?php

declare(strict_types=1);

interface Resolver
{
    /**
     * Les adresses IP (v4 ou v6) d'un nom de domaine, telles que le DNS les donne ; liste vide si le nom n'existe pas.
     *
     * @return list<string>
     */
    public function resolve(string $host): array;
}

/** Une URL refusée. reason() vaut url, schema, identifiants, port, hote, resolution ou adresse-interne. */
final class Blocked extends RuntimeException
{
    public function __construct(private readonly string $reason)
    {
        parent::__construct("URL refusée : $reason");
    }

    public function reason(): string
    {
        return $this->reason;
    }
}
