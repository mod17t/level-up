## Ticket SCE-742 · Rembourser les billets d'un concert reporté

> Le concert du 14 juin est reporté. Les spectateurs qui ne peuvent pas venir à la nouvelle date demandent un
> remboursement depuis leur espace client. Je veux traiter toutes les demandes d'un coup : le montant à rembourser
> par commande, et la liste des demandes refusées avec leur motif.

Une demande est un tableau :

```php
['ticket' => 'B-1042', 'order' => 'C-317', 'category' => 'standard', 'price' => 4500, 'requestedAt' => '2026-05-20']
// category : 'standard', 'reduit' ou 'invitation' ; price en centimes
```

Les règles, confirmées par la responsable de la billetterie :

- Le délai se compte en **jours calendaires** entre l'annonce du report et la demande (le jour même de l'annonce, ce
  sont 0 jour).
- Jusqu'à **14 jours** inclus, le billet est remboursé à **100 %**. De 15 à **30 jours** inclus, à **80 %**, arrondi
  au centime inférieur. Au-delà, la demande est refusée **hors délai**.
- Une demande datée d'**avant l'annonce** est refusée : **date invalide**.
- Une **invitation** n'est jamais remboursée.
- Seule la **première** demande d'un billet est examinée ; les suivantes, dans l'ordre de la liste, sont des
  **doublons**, même si la première a été refusée.
- Si plusieurs motifs de refus s'appliquent, le premier de cette liste l'emporte : doublon, date invalide,
  invitation, hors délai.

Le résultat de `Refunds::process(array $requests, string $announcedAt): array` :

```php
[
    'accepted' => ['C-317' => 8100, 'C-320' => 2000], // total remboursé par commande
    'refused' => [                                    // les demandes refusées, dans l'ordre de la liste
        ['ticket' => 'B-1050', 'reason' => Refusal::Late],
    ],
]
```

Les commandes de `accepted` sont triées par ordre alphabétique de leur numéro ; une commande n'y apparaît que si au
moins un de ses billets est remboursé.

L'énumération `Refusal` est déjà écrite. Le découpage de la classe est libre : seule la méthode `process` est vérifiée.
