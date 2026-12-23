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
        $this->slots[$this->next] = $item;
        $this->next = ($this->next + 1) % $this->capacity;
        $this->size = min($this->size + 1, $this->capacity);
    }

    public function oldest(): mixed
    {
        if ($this->size === 0) {
            throw new UnderflowException('Tampon vide');
        }
        return $this->slots[$this->start()];
    }

    /** @return list<mixed> */
    public function toArray(): array
    {
        $out = [];
        $start = $this->start();
        for ($i = 0; $i < $this->size; $i++) {
            $out[] = $this->slots[($start + $i) % $this->capacity];
        }
        return $out;
    }

    private function start(): int
    {
        return ($this->next - $this->size + $this->capacity) % $this->capacity;
    }
}
