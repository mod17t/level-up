<?php

declare(strict_types=1);

final class LruNode
{
    public ?LruNode $prev = null;
    public ?LruNode $next = null;

    public function __construct(public readonly string $key, public string $value) {}
}

final class ThumbnailCache
{
    /** @var array<string, LruNode> */
    private array $nodes = [];
    private ?LruNode $head = null;
    private ?LruNode $tail = null;

    public function __construct(private readonly int $capacity)
    {
        if ($capacity < 1) {
            throw new InvalidArgumentException("Capacité invalide : $capacity");
        }
    }

    public function get(string $key): ?string
    {
        $node = $this->nodes[$key] ?? null;
        if ($node === null) {
            return null;
        }
        $this->moveToFront($node);
        return $node->value;
    }

    public function put(string $key, string $value): void
    {
        $node = $this->nodes[$key] ?? null;
        if ($node !== null) {
            $node->value = $value;
            $this->moveToFront($node);
            return;
        }
        if (count($this->nodes) === $this->capacity) {
            $oldest = $this->tail;
            $this->unlink($oldest);
            unset($this->nodes[$oldest->key]);
        }
        $node = new LruNode($key, $value);
        $this->pushFront($node);
        $this->nodes[$key] = $node;
    }

    /** @return list<string> */
    public function keys(): array
    {
        $out = [];
        for ($n = $this->head; $n !== null; $n = $n->next) {
            $out[] = $n->key;
        }
        return $out;
    }

    /** @return list<string> */
    public function keysFromOldest(): array
    {
        $out = [];
        for ($n = $this->tail; $n !== null; $n = $n->prev) {
            $out[] = $n->key;
        }
        return $out;
    }

    public function count(): int
    {
        return count($this->nodes);
    }

    private function moveToFront(LruNode $node): void
    {
        if ($node === $this->head) {
            return;
        }
        $this->unlink($node);
        $this->pushFront($node);
    }

    private function pushFront(LruNode $node): void
    {
        $node->prev = null;
        $node->next = $this->head;
        if ($this->head !== null) {
            $this->head->prev = $node;
        }
        $this->head = $node;
        if ($this->tail === null) {
            $this->tail = $node;
        }
    }

    private function unlink(LruNode $node): void
    {
        if ($node->prev !== null) {
            $node->prev->next = $node->next;
        } else {
            $this->head = $node->next;
        }
        if ($node->next !== null) {
            $node->next->prev = $node->prev;
        } else {
            $this->tail = $node->prev;
        }
        $node->prev = null;
        $node->next = null;
    }
}
