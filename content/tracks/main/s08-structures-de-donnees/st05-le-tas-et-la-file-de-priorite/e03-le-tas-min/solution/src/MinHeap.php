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
        if ($this->items === []) {
            throw new UnderflowException('Tas vide');
        }
        $min = $this->items[0];
        $last = array_pop($this->items);
        if ($this->items === []) {
            return $min;
        }
        $this->items[0] = $last;
        $n = count($this->items);
        $i = 0;
        while (true) {
            $smallest = $i;
            $left = 2 * $i + 1;
            $right = $left + 1;
            if ($left < $n && $this->items[$left] < $this->items[$smallest]) {
                $smallest = $left;
            }
            if ($right < $n && $this->items[$right] < $this->items[$smallest]) {
                $smallest = $right;
            }
            if ($smallest === $i) {
                return $min;
            }
            [$this->items[$smallest], $this->items[$i]] = [$this->items[$i], $this->items[$smallest]];
            $i = $smallest;
        }
    }
}
