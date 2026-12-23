## Exemple commenté : la colonne renommée

Le déploiement d'origine de la 4.2 contenait une migration :

```sql
ALTER TABLE vehicles RENAME COLUMN km TO odometer;
```

Elle s'est exécutée pendant que les serveurs basculaient un à un : pendant six minutes, les serveurs encore en
4.1 lisaient `km` et renvoyaient des erreurs 500. Le retour arrière vers la 4.1 a échoué pour la même raison.

Le même changement, en quatre déploiements :

| Déploiement | Base | Code |
|---|---|---|
| 4.2 | `ADD COLUMN odometer INT NULL` | écrit dans `km` et `odometer`, lit `km` ; une commande recopie `km` dans `odometer` |
| 4.3 | `odometer` devient `NOT NULL` | écrit dans les deux, lit `odometer` |
| 4.4 | `km` devient facultative (`NULL`) | n'utilise plus `km` |
| 4.5 | `DROP COLUMN km` | — |

À chaque ligne, la version précédente fonctionne avec le schéma de la ligne : on peut revenir en arrière à tout
moment, sans perte.
