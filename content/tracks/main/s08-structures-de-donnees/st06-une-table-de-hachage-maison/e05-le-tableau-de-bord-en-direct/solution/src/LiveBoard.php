<?php

declare(strict_types=1);

/** Racine : la moins bonne des candidates (moins d'événements, puis le nom le plus loin). */
final class BoardHeap extends SplHeap
{
    /** @param array{int, string} $a @param array{int, string} $b */
    protected function compare(mixed $a, mixed $b): int
    {
        return ($b[0] <=> $a[0]) ?: strcmp($a[1], $b[1]);
    }
}

final class LiveBoard
{
    /** @var array<int, array{string, int}> la file des événements de la fenêtre : [caméra, horodatage] */
    private array $events = [];
    private int $head = 0;
    private int $tail = 0;
    /** @var array<string, int> caméra => événements dans la fenêtre (jamais 0) */
    private array $counts = [];
    private ?int $last = null;

    public function __construct(private readonly int $windowSeconds)
    {
        if ($windowSeconds < 1) {
            throw new InvalidArgumentException("Fenêtre invalide : $windowSeconds");
        }
    }

    public function record(string $camera, int $timestamp): void
    {
        if ($this->last !== null && $timestamp < $this->last) {
            throw new InvalidArgumentException("Horodatage dans le passé : $timestamp après {$this->last}");
        }
        $this->last = $timestamp;
        $this->events[$this->tail++] = [$camera, $timestamp];
        $this->counts[$camera] = ($this->counts[$camera] ?? 0) + 1;

        $oldestAllowed = $timestamp - $this->windowSeconds + 1;
        while ($this->events[$this->head][1] < $oldestAllowed) {
            [$old] = $this->events[$this->head];
            unset($this->events[$this->head++]);
            if (--$this->counts[$old] === 0) {
                unset($this->counts[$old]);
            }
        }
    }

    public function countFor(string $camera): int
    {
        return $this->counts[$camera] ?? 0;
    }

    /** @return list<string> */
    public function top(int $k): array
    {
        if ($k < 0) {
            throw new InvalidArgumentException("k négatif : $k");
        }
        if ($k === 0) {
            return [];
        }
        $heap = new BoardHeap();
        foreach ($this->counts as $camera => $count) {
            $candidate = [$count, (string) $camera];
            if ($heap->count() < $k) {
                $heap->insert($candidate);
                continue;
            }
            [$worstCount, $worstName] = $heap->top();
            if ($count > $worstCount || ($count === $worstCount && strcmp($candidate[1], $worstName) < 0)) {
                $heap->extract();
                $heap->insert($candidate);
            }
        }
        $out = [];
        while (!$heap->isEmpty()) {
            $out[] = $heap->extract()[1];
        }
        return array_reverse($out);
    }
}
