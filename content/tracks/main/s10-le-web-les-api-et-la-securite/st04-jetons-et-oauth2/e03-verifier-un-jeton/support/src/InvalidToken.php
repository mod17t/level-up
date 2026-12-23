<?php

declare(strict_types=1);

/** Un jeton refusé. reason() vaut format, algorithme, signature, expire, pas-encore-valide ou audience. */
final class InvalidToken extends RuntimeException
{
    public function __construct(private readonly string $reason)
    {
        parent::__construct("Jeton refusé : $reason");
    }

    public function reason(): string
    {
        return $this->reason;
    }
}
