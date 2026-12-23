<?php

declare(strict_types=1);

final class RepairQueue
{
    private SplPriorityQueue $queue;
    /** @var array<string, true> */
    private array $waiting = [];
    private int $arrivals = 0;

    public function __construct()
    {
        $this->queue = new SplPriorityQueue();
    }

    public function add(string $plate, int $urgency): void
    {
        if ($urgency < 1 || $urgency > 3) {
            throw new InvalidArgumentException("Urgence hors de 1 à 3 : $urgency");
        }
        if (isset($this->waiting[$plate])) {
            throw new DomainException("$plate attend déjà l'atelier");
        }
        $this->queue->insert($plate, [$urgency, -$this->arrivals++]);
        $this->waiting[$plate] = true;
    }

    public function next(): ?string
    {
        if ($this->queue->isEmpty()) {
            return null;
        }
        $plate = $this->queue->extract();
        unset($this->waiting[$plate]);
        return $plate;
    }

    public function peek(): ?string
    {
        return $this->queue->isEmpty() ? null : $this->queue->top();
    }

    public function count(): int
    {
        return count($this->waiting);
    }
}
