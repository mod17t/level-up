## Exemple commenté : un filet de sécurité

Un **test de caractérisation** ne dit pas ce que le code *devrait* faire : il enregistre ce qu'il *fait*. Michael
Feathers, qui a nommé la technique (*Working Effectively with Legacy Code*, 2004), propose une recette :

1. appeler le code avec une entrée choisie ;
2. écrire une assertion volontairement fausse (`assertSame(0, …)`) ;
3. lancer le test : son message d'échec donne la valeur réelle ;
4. recopier cette valeur dans l'assertion.

```php
public function test_59_jours_comptent_pour_1_mois_alors_que_le_metier_en_attend_2(): void
{
    $this->assertSame(1, LegacyTco::months('2026-01-01', '2026-03-01'));
}
```

Le nom du test garde la trace de l'anomalie ; la correction viendra plus tard, dans un ticket à part, et ce test
changera **à ce moment-là**, volontairement.
