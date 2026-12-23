## Le pont avec les étapes précédentes

Tu sais maintenant écrire un PHP typé, immuable, en flux. Cette dernière étape regarde **sous** ce code : ce que fait
le moteur quand ta requête arrive, et pourquoi certains choix coûtent cher en mémoire ou en temps. C'est ce qui
permet d'expliquer une lenteur au lieu de la subir.

## Une requête, une mémoire neuve

Avec PHP-FPM (le cas de la plupart des applications PHP), un processus traite une requête, puis **efface tout** :
variables, objets, propriétés statiques. La requête suivante repart de zéro. Conséquences :

- un cache dans une propriété `static` ne dure que le temps d'une requête ;
- une fuite de mémoire dans une requête Web disparaît à la fin de la requête… mais pas dans un script de nuit qui
  tourne des heures, ni dans un serveur qui garde l'application en mémoire (RoadRunner, FrankenPHP en mode worker).

## OPcache et le JIT

PHP compile chaque fichier en **opcodes**, les instructions de sa machine virtuelle. Sans cache, cette compilation
recommence à chaque requête. **OPcache** garde les opcodes en mémoire partagée entre les processus : c'est le
premier réglage de performance de toute production PHP. Le **JIT** compile certains opcodes en code machine : il
accélère le calcul (traitement d'image, algorithmes), presque pas une page qui attend sa base de données.

## Valeurs et objets

```php
$a = [1, 2, 3];
$b = $a;          // $a et $b partagent le même tableau en mémoire
$b[] = 4;         // première écriture : PHP copie, et $a ne change pas

$v = new Vehicle('AB-123-CD');
$w = $v;          // $w désigne le même objet
$w->rename('X');  // $v voit le changement
$c = clone $v;    // une vraie copie (superficielle)
```

C'est le **copy-on-write** : passer un gros tableau à une fonction ne coûte rien tant qu'elle ne l'écrit pas. Et
c'est pourquoi les objets immuables sont précieux : partagés partout, ils ne peuvent pas changer dans ton dos.

## Les références

`&` fait de deux noms **la même variable**. Le piège classique :

```php
foreach ($plates as &$plate) {
    $plate = strtoupper($plate);
}
// $plate est encore une référence vers le dernier élément de $plates
foreach ($plates as $plate) { }   // écrit chaque élément… dans le dernier !
```

Règle : `unset($plate)` juste après une boucle par référence, ou mieux, pas de référence (`array_map`, ou une
boucle avec la clé : `$plates[$k] = ...`).

## La mémoire d'un traitement

Chaque valeur a un compteur de références ; quand il tombe à zéro, la mémoire est libérée immédiatement. Un
traitement en flux qui ne **garde** que des totaux occupe la même mémoire pour mille lignes ou pour cent millions.
Ce qui la fait grossir, c'est ce qu'on accumule : tableaux de lignes, journaux complets, historiques.
`memory_get_peak_usage()` donne le pic : c'est le chiffre à surveiller.
