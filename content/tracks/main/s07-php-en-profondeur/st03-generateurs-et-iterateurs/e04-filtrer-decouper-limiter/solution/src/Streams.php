<?php

declare(strict_types=1);

final class Streams
{
    /**
     * @template T
     * @param iterable<T> $items
     * @param callable(T): bool $keep
     * @return Generator<int, T>
     */
    public static function filter(iterable $items, callable $keep): Generator
    {
        foreach ($items as $item) {
            if ($keep($item)) {
                yield $item;
            }
        }
    }

    /**
     * @template T
     * @param iterable<T> $items
     * @return Generator<int, list<T>>
     */
    public static function chunk(iterable $items, int $size): Generator
    {
        if ($size < 1) {
            throw new InvalidArgumentException("Taille de paquet invalide : $size");
        }
        $batch = [];
        foreach ($items as $item) {
            $batch[] = $item;
            if (count($batch) === $size) {
                yield $batch;
                $batch = [];
            }
        }
        if ($batch !== []) {
            yield $batch;
        }
    }

    /**
     * @template T
     * @param iterable<T> $items
     * @return Generator<int, T>
     */
    public static function take(iterable $items, int $n): Generator
    {
        if ($n < 0) {
            throw new InvalidArgumentException("Nombre négatif : $n");
        }
        if ($n === 0) {
            return;
        }
        $taken = 0;
        foreach ($items as $item) {
            yield $item;
            if (++$taken === $n) {
                return;
            }
        }
    }
}
