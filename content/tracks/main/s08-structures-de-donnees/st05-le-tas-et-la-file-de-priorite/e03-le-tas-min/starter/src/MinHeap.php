<?php

declare(strict_types=1);

final class MinHeap
{
    /** @var list<int> */
    private array $items = [];

    public function insert(int $value): void
    {
        $this->items[] = $value;
        $i = count($this->items) - 1;
        while ($i > 0) {
            $parent = intdiv($i - 1, 2);
            if ($this->items[$parent] <= $this->items[$i]) {
                return;
            }
            [$this->items[$parent], $this->items[$i]] = [$this->items[$i], $this->items[$parent]];
            $i = $parent;
        }
    }

    public function peek(): ?int
    {
        return $this->items[0] ?? null;
    }

    public function count(): int
    {
        return count($this->items);
    }

    public function extract(): int
    {
        // À écrire.
        throw new LogicException('À écrire');
    }
}
