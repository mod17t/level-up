<?php

declare(strict_types=1);

interface Clock
{
    /** L'instant présent, en secondes. */
    public function now(): int;
}

/** Une erreur OAuth2 ; error() vaut invalid_client, invalid_request ou invalid_grant. */
final class OAuthError extends RuntimeException
{
    public function __construct(private readonly string $error)
    {
        parent::__construct($error);
    }

    public function error(): string
    {
        return $this->error;
    }
}
