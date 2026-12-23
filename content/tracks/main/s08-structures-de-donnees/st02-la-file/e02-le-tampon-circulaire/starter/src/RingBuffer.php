<?php

declare(strict_types=1);

final class RingBuffer
{
    /** @var list<mixed> des cases de taille fixe */
    private array $slots;
    private int $next = 0;
    private int $size = 0;

    public function __construct(private readonly int $capacity)
    {
        if ($capacity < 1) {
            throw new InvalidArgumentException("Capacité invalide : $capacity");
        }
        $this->slots = array_fill(0, $capacity, null);
    }

    public function count(): int
    {
        return $this->size;
    }

    public function push(mixed $item): void
    {
        // À écrire.
        throw new LogicException('À écrire');
    }

    public function oldest(): mixed
    {
        // À écrire.
        throw new LogicException('À écrire');
    }

    /** @return list<mixed> */
    public function toArray(): array
    {
        // À écrire.
        throw new LogicException('À écrire');
    }
}
