## Exemple commenté : les billets des autres

Le rapport d'intrusion :

> Connecté avec le compte de test n° 7, `GET /orders/1043` renvoie notre commande. `GET /orders/1042` renvoie la
> commande d'un autre client : nom, e-mail, places. Un script a parcouru 30 000 commandes en dix minutes.

Le contrôleur :

```php
public function show(int $id): Response
{
    $order = $this->orders->find($id);
    return $order === null ? $this->notFound() : $this->json($order);
}
```

Le correctif :

```php
public function show(int $id, User $viewer): Response
{
    $order = $this->orders->find($id);
    if ($order === null || ($order->customerId !== $viewer->id && !$viewer->isAdmin())) {
        return $this->notFound();
    }
    return $this->json($order);
}
```

et un test : « un client qui demande la commande d'un autre reçoit 404 ». Explique la démarche.
