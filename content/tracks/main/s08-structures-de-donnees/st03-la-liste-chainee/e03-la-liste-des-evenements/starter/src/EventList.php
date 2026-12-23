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
        // À écrire.
        throw new LogicException('À écrire');
    }

    public function popFront(): string
    {
        // À écrire.
        throw new LogicException('À écrire');
    }

    /** @return list<string> */
    public function toArray(): array
    {
        // À écrire.
        throw new LogicException('À écrire');
    }

    public function reverse(): void
    {
        // À écrire.
        throw new LogicException('À écrire');
    }
}
