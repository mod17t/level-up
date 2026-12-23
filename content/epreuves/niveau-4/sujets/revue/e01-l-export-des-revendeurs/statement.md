## Revue · L'export des ventes pour les revendeurs

Une collègue ouvre une merge request sur Scène : les revendeurs pourront télécharger leurs ventes en CSV depuis
leur espace, pour les ouvrir dans un tableur. Elle te demande une revue. Voici le seul fichier ajouté ; la route
`GET /reseller/sales.csv?reseller=…&from=…` est réservée aux revendeurs connectés.

```php
<?php

final class SalesExportController
{
    public function __construct(private PDO $pdo, private Session $session)
    {
    }

    public function export(Request $request): Response
    {
        $resellerId = (int) $request->query('reseller');
        $from = $request->query('from');

        $rows = $this->pdo->query(
            "SELECT * FROM orders WHERE reseller_id = $resellerId AND created_at >= '$from'"
        )->fetchAll();

        $csv = "commande;client;spectacle;montant\n";
        foreach ($rows as $row) {
            $customer = $this->pdo->query('SELECT name FROM customers WHERE id = ' . $row['customer_id'])->fetchColumn();
            $show = $this->pdo->query('SELECT title FROM shows WHERE id = ' . $row['show_id'])->fetchColumn();
            $csv .= "{$row['id']};$customer;$show;" . $row['amount_cents'] / 100 . "\n";
        }

        return new Response($csv, 200, ['Content-Type' => 'text/csv']);
    }
}
```

Les noms de clients et les titres de spectacles sont saisis par les clients et par les organisateurs.
