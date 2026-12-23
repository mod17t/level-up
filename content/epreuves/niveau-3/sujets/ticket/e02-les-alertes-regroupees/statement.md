## Ticket VIG-560 · Regrouper les alertes en incidents

> L'équipe de nuit reçoit des centaines d'alertes des capteurs, souvent pour le même problème. Je veux un écran qui
> montre des **incidents** au lieu des alertes : une ligne par problème, avec sa zone, son début, sa fin, ses
> capteurs et sa gravité.

Une alerte est un tableau :

```php
['sensor' => 'S-12', 'zone' => 'Nord', 'level' => 'warning', 'at' => '02:47']
// level : 'warning' ou 'critical' ; at : heure HH:MM, toutes les alertes sont du même jour
```

Les alertes arrivent **dans le désordre**. Les règles, validées par l'équipe de nuit :

- Deux alertes de la **même zone** font partie du même incident si la seconde arrive **au plus 10 minutes** après
  l'alerte précédente de cet incident. Un incident peut donc durer bien plus de 10 minutes.
- Le **début** d'un incident est l'heure de sa première alerte, sa **fin** l'heure de sa dernière.
- Ses **capteurs** sont la liste de ses capteurs distincts, par ordre alphabétique.
- Sa **gravité** est critique si au moins une de ses alertes l'est, sinon c'est un avertissement.
- Un incident qui n'a **que des avertissements**, venus d'**un seul capteur**, et **moins de 3 alertes** est du bruit
  : il n'est pas affiché.
- Les incidents sont triés par début, puis par zone (ordre alphabétique).

`Incidents::group(array $alerts): array` renvoie la liste des incidents à afficher. La classe `Incident` et
l'énumération `Severity` sont déjà écrites ; le découpage du reste est libre.

```php
Incidents::group([
    ['sensor' => 'S-4', 'zone' => 'Sud', 'level' => 'warning', 'at' => '02:10'],
    ['sensor' => 'S-2', 'zone' => 'Nord', 'level' => 'warning', 'at' => '02:00'],
    ['sensor' => 'S-1', 'zone' => 'Nord', 'level' => 'critical', 'at' => '02:08'],
    ['sensor' => 'S-4', 'zone' => 'Sud', 'level' => 'warning', 'at' => '02:15'],
]);
// [new Incident('Nord', '02:00', '02:08', 2, ['S-1', 'S-2'], Severity::Critical)]
// Les deux alertes du Sud, deux avertissements d'un seul capteur, sont du bruit.
```
