<?php

declare(strict_types=1);

final class CameraNode
{
    public ?CameraNode $left = null;
    public ?CameraNode $right = null;

    public function __construct(public readonly int $id, public string $name) {}
}

final class CameraIndex
{
    private ?CameraNode $root = null;
    private int $size = 0;

    public function insert(int $id, string $name): void
    {
        if ($this->root === null) {
            $this->root = new CameraNode($id, $name);
            $this->size = 1;
            return;
        }
        $cur = $this->root;
        while (true) {
            if ($id === $cur->id) {
                $cur->name = $name;
                return;
            }
            $side = $id < $cur->id ? 'left' : 'right';
            if ($cur->$side === null) {
                $cur->$side = new CameraNode($id, $name);
                $this->size++;
                return;
            }
            $cur = $cur->$side;
        }
    }

    public function find(int $id): ?string
    {
        $cur = $this->root;
        while ($cur !== null && $cur->id !== $id) {
            $cur = $id < $cur->id ? $cur->left : $cur->right;
        }
        return $cur?->name;
    }

    public function count(): int
    {
        return $this->size;
    }

    /** @return list<int> */
    public function ids(): array
    {
        $out = [];
        self::inOrder($this->root, $out);
        return $out;
    }

    /** @return list<string> */
    public function range(int $from, int $to): array
    {
        $out = [];
        if ($from <= $to) {
            self::collect($this->root, $from, $to, $out);
        }
        return $out;
    }

    public function height(): int
    {
        return self::heightOf($this->root);
    }

    /** @param list<int> $out */
    private static function inOrder(?CameraNode $node, array &$out): void
    {
        if ($node === null) {
            return;
        }
        self::inOrder($node->left, $out);
        $out[] = $node->id;
        self::inOrder($node->right, $out);
    }

    /** @param list<string> $out */
    private static function collect(?CameraNode $node, int $from, int $to, array &$out): void
    {
        if ($node === null) {
            return;
        }
        if ($from < $node->id) {
            self::collect($node->left, $from, $to, $out);
        }
        if ($from <= $node->id && $node->id <= $to) {
            $out[] = $node->name;
        }
        if ($node->id < $to) {
            self::collect($node->right, $from, $to, $out);
        }
    }

    private static function heightOf(?CameraNode $node): int
    {
        return $node === null ? 0 : 1 + max(self::heightOf($node->left), self::heightOf($node->right));
    }
}
