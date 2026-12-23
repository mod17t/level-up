## Le cache des fiches

Le banc de test lit sans cesse les fiches techniques des puces. Un cache garde en mémoire les `capacite` fiches
utilisées le plus récemment ; quand il est plein, il oublie la fiche utilisée **le moins récemment**.

- `new Cache(capacite)` crée un cache vide (`capacite >= 1`).
- `Integer lire(String cle)` renvoie la valeur de la fiche, ou `null` si elle n'est pas en cache. Une lecture
  réussie compte comme un usage.
- `void ecrire(String cle, int valeur)` ajoute la fiche ou remplace sa valeur ; c'est un usage. Si le cache
  dépasse alors sa capacité, la fiche utilisée le moins récemment est oubliée.
- `int taille()` renvoie le nombre de fiches en cache.
- Chaque opération en O(1). Un passage du banc fait jusqu'à un million d'opérations sur un cache de 50 000 fiches.

```java
Cache c = new Cache(2);
c.ecrire("A1", 10);
c.ecrire("B2", 20);
c.lire("A1");          // 10 : A1 devient la plus récente
c.ecrire("C3", 30);    // le cache déborde : B2, la moins récente, est oubliée
c.lire("B2");          // null
```
