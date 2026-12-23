## Ticket FLO-1132 · La sonde de santé

`HealthEndpoint` répond aux deux sondes de l'orchestrateur. Il reçoit une liste de `HealthCheck` et une
`Clock` (dans `support`). `live()` est déjà écrite. Complète `ready()`, qui renvoie
`['status' => <code HTTP>, 'body' => <JSON>]`.

- Chaque vérification est lancée par `check()` ; elle échoue si elle lève une exception (`échec`), ou si elle
  dure **plus de 0,5 seconde** d'après l'horloge (`lent`). Sinon, elle est `ok`.
- Une vérification qui lève une exception ne doit pas empêcher les suivantes d'être lancées.
- L'état global :
  - `down`, code 503, si une vérification **indispensable** (`required()`) n'est pas `ok` ;
  - sinon `degraded`, code 200, si une vérification facultative n'est pas `ok` ;
  - sinon `ok`, code 200.
- Le corps : `{"status":"…","checks":{"<nom>":"ok|échec|lent",…}}` (`checks` est un objet, même vide),
  les noms triés, sans espace, les accents non échappés. Aucun message d'exception n'y apparaît.
