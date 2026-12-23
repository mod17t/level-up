<?php

declare(strict_types=1);

interface Clock
{
    /** L'instant présent, en secondes. */
    public function now(): int;
}
