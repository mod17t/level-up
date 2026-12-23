<?php

declare(strict_types=1);

final class EventNode
{
    public ?EventNode $next = null;

    public function __construct(public readonly string $value) {}
}

final class EventList
{
    private ?EventNode $head = null;
    private ?EventNode $tail = null;
    private int $size = 0;

    public function pushFront(string $value): void
    {
        $node = new EventNode($value);
        $node->next = $this->head;
        $this->head = $node;
        if ($this->tail === null) {
            $this->tail = $node;
        }
        $this->size++;
    }

    public function count(): int
    {
        return $this->size;
    }

    public function pushBack(string $value): void
    {
        $node = new EventNode($value);
        if ($this->tail === null) {
            $this->head = $node;
        } else {
            $this->tail->next = $node;
        }
        $this->tail = $node;
        $this->size++;
    }

    public function popFront(): string
    {
        $node = $this->head ?? throw new UnderflowException('Liste vide');
        $this->head = $node->next;
        if ($this->head === null) {
            $this->tail = null;
        }
        $node->next = null;
        $this->size--;
        return $node->value;
    }

    /** @return list<string> */
    public function toArray(): array
    {
        $out = [];
        for ($node = $this->head; $node !== null; $node = $node->next) {
            $out[] = $node->value;
        }
        return $out;
    }

    public function reverse(): void
    {
        $prev = null;
        $cur = $this->head;
        $this->tail = $this->head;
        while ($cur !== null) {
            $next = $cur->next;
            $cur->next = $prev;
            $prev = $cur;
            $cur = $next;
        }
        $this->head = $prev;
    }
}
