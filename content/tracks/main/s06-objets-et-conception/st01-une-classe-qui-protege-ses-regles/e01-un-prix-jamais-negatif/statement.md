## Exemple commenté : le prix qui se protège

Voici la classe qui empêche désormais le billet à `-1500` du ticket SCN-101. Lis-la, puis réponds aux questions :
elles te demandent d'expliquer **pourquoi** chaque choix est là.

```php
<?php

declare(strict_types=1);

final class Price
{
    private function __construct(public readonly int $cents) {}

    public static function fromCents(int $cents): self
    {
        if ($cents < 0) {
            throw new InvalidArgumentException("Un prix ne peut pas être négatif : $cents");
        }
        return new self($cents);
    }

    public function add(Price $other): self
    {
        return new self($this->cents + $other->cents);
    }
}
```

L'import fautif appelle maintenant `Price::fromCents(-1500)` : l'exception part, la ligne est rejetée, et aucun
billet à prix négatif ne peut plus exister dans l'application.
