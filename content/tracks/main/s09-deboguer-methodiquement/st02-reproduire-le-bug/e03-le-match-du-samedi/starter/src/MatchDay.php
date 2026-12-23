<?php

declare(strict_types=1);

final class MatchDay
{
    public function next(): string
    {
        return (new DateTimeImmutable('saturday'))->format('Y-m-d');
    }
}
