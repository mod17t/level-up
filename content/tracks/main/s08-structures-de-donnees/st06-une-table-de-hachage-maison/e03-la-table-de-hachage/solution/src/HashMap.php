<?php

declare(strict_types=1);

final class HashMap
{
    /** @var list<list<array{string, mixed}>> */
    private array $buckets;
    private int $size = 0;

    public function __construct()
    {
        $this->buckets = array_fill(0, 8, []);
    }

    public static function hash(string $key): int
    {
        $h = 2166136261;
        $length = strlen($key);
        for ($i = 0; $i < $length; $i++) {
            $h ^= ord($key[$i]);
            $h = ($h * 16777619) & 0xFFFFFFFF;
        }
        return $h;
    }

    public function set(string $key, mixed $value): void
    {
        $index = $this->indexOf($key);
        foreach ($this->buckets[$index] as $i => [$k]) {
            if ($k === $key) {
                $this->buckets[$index][$i][1] = $value;
                return;
            }
        }
        $this->buckets[$index][] = [$key, $value];
        $this->size++;
        if ($this->size > 0.75 * count($this->buckets)) {
            $this->grow();
        }
    }

    public function get(string $key): mixed
    {
        foreach ($this->buckets[$this->indexOf($key)] as [$k, $value]) {
            if ($k === $key) {
                return $value;
            }
        }
        return null;
    }

    public function has(string $key): bool
    {
        foreach ($this->buckets[$this->indexOf($key)] as [$k]) {
            if ($k === $key) {
                return true;
            }
        }
        return false;
    }

    public function delete(string $key): bool
    {
        $index = $this->indexOf($key);
        foreach ($this->buckets[$index] as $i => [$k]) {
            if ($k === $key) {
                array_splice($this->buckets[$index], $i, 1);
                $this->size--;
                return true;
            }
        }
        return false;
    }

    public function count(): int
    {
        return $this->size;
    }

    public function capacity(): int
    {
        return count($this->buckets);
    }

    /** @return list<int> */
    public function bucketSizes(): array
    {
        return array_map('count', $this->buckets);
    }

    private function indexOf(string $key): int
    {
        return self::hash($key) % count($this->buckets);
    }

    private function grow(): void
    {
        $old = $this->buckets;
        $this->buckets = array_fill(0, 2 * count($old), []);
        foreach ($old as $bucket) {
            foreach ($bucket as $pair) {
                $this->buckets[$this->indexOf($pair[0])][] = $pair;
            }
        }
    }
}
