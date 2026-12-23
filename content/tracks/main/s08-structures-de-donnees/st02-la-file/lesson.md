## Le pont avec l'étape précédente

La pile sert le **plus récent** d'abord. Les événements des caméras, eux, se traitent dans l'ordre d'arrivée : le
**plus ancien** d'abord. C'est une file.

## Une file sans `array_shift`

`array_shift` renumérote tout le tableau : O(n) par retrait. On garde plutôt un indice de tête :

```php
final class Queue
{
    private array $items = [];
    private int $head = 0;
    private int $tail = 0;

    public function enqueue(mixed $x): void { $this->items[$this->tail++] = $x; }

    public function dequeue(): mixed
    {
        if ($this->head === $this->tail) {
            throw new UnderflowException('File vide');
        }
        $x = $this->items[$this->head];
        unset($this->items[$this->head++]);   // libère la case, sans renuméroter
        return $x;
    }
}
```

Les clés ne sont jamais renumérotées : chaque opération est en O(1).

## Le tampon circulaire

Pour garder les **n derniers** éléments, on réserve n cases et on écrit en tournant :

```
capacité 4 :  écrit a b c d   → [a][b][c][d], prochaine écriture : case 0
              écrit e         → [e][b][c][d], le plus ancien est maintenant en case 1
```

Deux entiers suffisent : où écrire la prochaine fois, et combien d'éléments sont présents. Le plus ancien est à
`(écriture - taille + n) % n`. La mémoire ne grossit jamais, quel que soit le flux.

## La fenêtre glissante

« Plus de 100 événements sur les 60 dernières secondes ? » On garde une file des horodatages :

1. ajouter l'horodatage du nouvel événement en queue ;
2. retirer en tête tous ceux qui sont sortis de la fenêtre ;
3. la taille de la file est le nombre d'événements dans la fenêtre.

L'étape 2 peut retirer beaucoup d'éléments d'un coup, mais chaque horodatage n'est retiré **qu'une fois** dans
toute la vie de la file. C'est l'**analyse amortie** : sur n événements, le travail total est O(n), donc O(1) en
moyenne par événement.
