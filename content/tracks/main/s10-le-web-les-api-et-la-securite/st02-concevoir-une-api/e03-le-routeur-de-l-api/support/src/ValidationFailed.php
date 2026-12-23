<?php

declare(strict_types=1);

/** Levée par un contrôleur quand les données reçues sont invalides. */
final class ValidationFailed extends RuntimeException
{
    /** @param array<string, string> $errors champ ⇒ message */
    public function __construct(private readonly array $errors)
    {
        parent::__construct('Données invalides');
    }

    /** @return array<string, string> */
    public function errors(): array
    {
        return $this->errors;
    }
}
