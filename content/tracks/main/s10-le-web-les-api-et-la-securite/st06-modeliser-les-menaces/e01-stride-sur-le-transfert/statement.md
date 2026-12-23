## Exemple commenté : STRIDE sur le transfert

La fonctionnalité : un client transfère un billet à un ami ; un contrôleur scanne les billets à l'entrée.

```
[Navigateur du client] ──(1) GET /tickets/{id}, POST /tickets/{id}/transfer──▶ [API Scène] ──▶ (base des billets)
[Appli du contrôleur]  ──(2) POST /tickets/{id}/scan─────────────────────────▶ [API Scène] ──▶ (journal d'audit)
          ─ ─ ─ ─ ─ ─ frontière de confiance : tout ce qui vient de gauche peut être forgé ─ ─ ─ ─ ─ ─
```

Le modèle, flux par flux :

| Flux | STRIDE | Menace | Protection | Test |
|---|---|---|---|---|
| 1 | S | un site piégé fait transférer le billet par le navigateur de la victime | jeton anti-CSRF | transfert sans jeton → 403 |
| 1 | I | un client lit le billet d'un autre en changeant l'id | propriétaire ou administrateur, sinon 404 | billet d'un autre → 404 |
| 1 | T | un client transfère le billet d'un autre | propriétaire seulement | → 404 |
| 1 | T | transfert d'un billet déjà scanné, puis revente | état vérifié | billet utilisé → 409 |
| 1, 2 | R | « je n'ai jamais transféré ce billet » | journal d'audit de chaque transfert et contrôle | ligne écrite |
| 2 | E | un client appelle la route de contrôle | rôle contrôleur exigé | client → 403 |
| 1 | D | transferts en boucle pour saturer | limite par compte | risque accepté pour l'instant, revu au T2 |

Explique la démarche.
