<?php

declare(strict_types=1);

final class BurstDetector
{
    /** @var array<int, int> horodatages dans la fenêtre, indexés de $head à $tail - 1 */
    private array $times = [];
    private int $head = 0;
    private int $tail = 0;
    private ?int $last = null;

    public function __construct(private readonly int $windowSeconds, private readonly int $threshold)
    {
        if ($windowSeconds < 1 || $threshold < 1) {
            throw new InvalidArgumentException('Fenêtre et seuil doivent valoir au moins 1');
        }
    }

    public function record(int $timestamp): bool
    {
        if ($this->last !== null && $timestamp < $this->last) {
            throw new InvalidArgumentException("Horodatage dans le passé : $timestamp après {$this->last}");
        }
        $this->last = $timestamp;
        $this->times[$this->tail++] = $timestamp;
        $oldestAllowed = $timestamp - $this->windowSeconds + 1;
        while ($this->times[$this->head] < $oldestAllowed) {
            unset($this->times[$this->head++]);
        }
        return $this->inWindow() > $this->threshold;
    }

    public function inWindow(): int
    {
        return $this->tail - $this->head;
    }
}
