## Exemple commenté : un ensemble de numéros de caméras

```php
final class TreeNode
{
    public ?TreeNode $left = null;
    public ?TreeNode $right = null;
    public function __construct(public readonly int $key) {}
}

final class CameraSet
{
    private ?TreeNode $root = null;

    public function insert(int $key): void
    {
        $node = new TreeNode($key);
        if ($this->root === null) {
            $this->root = $node;
            return;
        }
        $cur = $this->root;
        while (true) {
            if ($key === $cur->key) {
                return;                                 // déjà présent
            }
            if ($key < $cur->key) {
                if ($cur->left === null) { $cur->left = $node; return; }
                $cur = $cur->left;
            } else {
                if ($cur->right === null) { $cur->right = $node; return; }
                $cur = $cur->right;
            }
        }
    }

    public function contains(int $key): bool
    {
        $cur = $this->root;
        while ($cur !== null && $cur->key !== $key) {
            $cur = $key < $cur->key ? $cur->left : $cur->right;
        }
        return $cur !== null;
    }
}
```

Explique ce code et ses coûts.
