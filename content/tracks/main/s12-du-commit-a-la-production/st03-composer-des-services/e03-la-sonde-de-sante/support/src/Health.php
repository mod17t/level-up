<?php

interface HealthCheck
{
    public function name(): string;

    /** Indispensable pour servir du trafic ? */
    public function required(): bool;

    /** Lève une exception en cas d'échec. */
    public function check(): void;
}

interface Clock
{
    /** Le temps courant, en secondes. */
    public function now(): float;
}
