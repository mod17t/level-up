## Exemple commenté : un paiement qui dit la vérité

```php
<?php

declare(strict_types=1);

final class PaymentDeclined extends RuntimeException {}

final class Checkout
{
    public function __construct(private readonly PaymentGateway $gateway) {}

    public function pay(Order $order): bool
    {
        try {
            $this->gateway->charge($order->id, $order->total->cents);
        } catch (PaymentDeclined) {
            $order->markFailed();
            return false;
        }
        $order->markPaid();
        return true;
    }
}
```

Trois issues possibles, et chacune reste distincte : la carte est débitée (`true`, commande payée), la carte est
refusée (`false`, commande en échec), ou autre chose se passe (une panne, un bug), et l'exception remonte. Explique
pourquoi le code est écrit ainsi.
