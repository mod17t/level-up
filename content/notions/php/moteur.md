---
title: Ce que fait le moteur PHP
level: 2
kind: conceptual
minutes: 7
summary: Le cycle de vie d'une requête, la compilation en opcodes et OPcache, le copy-on-write, les références et le ramasse-miettes.
seeAlso: [php.generateurs]
---
## Une requête, un monde neuf

En PHP-FPM, chaque requête démarre avec une mémoire vide et se termine en libérant tout (« shared nothing »). Une
variable `static` ou une propriété statique ne survit **pas** d'une requête à l'autre. Ce qui doit durer va en base,
en cache (Redis) ou en session.

## Du code aux opcodes

PHP compile chaque fichier en **opcodes** (des instructions pour sa machine virtuelle), puis les exécute. **OPcache**
garde ces opcodes en mémoire partagée : sans lui, chaque requête recompilerait tout. Le **JIT** (PHP 8) va plus
loin en compilant certains opcodes en code machine : utile pour le calcul pur, peu pour une application Web qui
attend surtout sa base de données.

## Le copy-on-write

```php
$a = range(1, 1_000_000);
$b = $a;        // pas de copie : $a et $b partagent le même tableau
$b[] = 0;       // copie ici, au moment de la première écriture
```

Passer un tableau à une fonction ne coûte donc rien tant qu'elle ne le modifie pas. Les **objets**, eux, ne sont
jamais copiés : la variable contient un identifiant de l'objet, et deux variables peuvent désigner le même objet.

## Les références `&`

Une référence fait de deux noms **la même variable**. Elle survit à la boucle qui l'a créée :

```php
foreach ($list as &$item) { /* ... */ }
// $item désigne encore le dernier élément de $list !
unset($item); // à faire systématiquement après une boucle par référence
```

## La mémoire

Chaque valeur a un compteur de références ; à zéro, elle est libérée immédiatement. Les **cycles** (A pointe vers B
qui pointe vers A) sont ramassés par un ramasse-miettes qui passe de temps en temps. `memory_get_peak_usage()` donne
le pic de mémoire d'un script : c'est le chiffre à surveiller dans un import.
