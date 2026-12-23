---
title: Ce que fait un processeur
level: 4
kind: conceptual
minutes: 9
summary: "Chercher l'instruction à l'adresse du compteur, la décoder, l'exécuter, recommencer : comment des octets en mémoire deviennent un programme, avec l'exemple du P8."
seeAlso: [systemes.portes-logiques, algo.bits, systemes.assembleur]
---
## L'état d'une machine

Un processeur se décrit par peu de choses :

- quelques **registres** : des cases très rapides, directement reliées aux circuits de calcul ;
- le **compteur** (`pc`) : l'adresse de la prochaine instruction ;
- des **indicateurs** : des bits qui résument le dernier calcul, comme `z`, « le résultat était nul » ;
- la **mémoire** : des octets numérotés. Le numéro d'un octet est son **adresse**.

## Le tour

1. **Chercher** : lire les octets de l'instruction à l'adresse `pc`, puis avancer `pc` après elle.
2. **Décoder** : séparer les bits du code de ceux qui nomment les registres ou donnent un nombre.
3. **Exécuter** : calculer, lire ou écrire la mémoire, ou changer `pc`.

Un `if` et une boucle n'existent pas dans la machine : ce sont des **sauts**, des instructions qui changent `pc`, toujours ou selon un
indicateur. Un appel de fonction est un saut qui note d'abord où revenir.

## L'exemple du P8

Quatre registres de 8 bits, 256 octets de mémoire, des instructions de deux octets. Le premier octet contient le code (4 bits), a
(2 bits) et b (2 bits) ; le second contient un nombre n.

```text
AJOUTER r1, r2    0101 01 10   00000000    56 00    r1 ← r1 + r2 ; z = (résultat nul)
CHARGER r3, 7     0001 11 00   00000111    1C 07    r3 ← 7
SAUTER_ZERO 14    1001 00 00   00001110    90 0E    pc ← 14 si z vaut 1
APPELER 40        1100 00 00   00101000    C0 28    r3 ← adresse suivante ; pc ← 40
```

L'**hexadécimal** écrit un octet avec deux chiffres, un par groupe de 4 bits : 0 à 9 puis A (10) à F (15). En Java, `0x56 >> 4` vaut 5,
`(0x56 >> 2) & 3` vaut 1 et `0x56 & 3` vaut 2.

## Programme et données, les mêmes octets

Les instructions sont rangées dans la mémoire, comme les données. Seul `pc` décide ce qui est exécuté. Trois conséquences :

- un programme se charge, se copie et se transforme comme n'importe quelle donnée : c'est ce qui rend possibles les compilateurs ;
- un programme peut écrire sur lui-même, exprès ou par erreur ;
- si `pc` arrive dans des données, la machine les exécute sans se poser de question.

## Les pièges

- L'adresse n n'est pas l'octet rangé à l'adresse n : `CHARGER r0, 20` et `LIRE r0, [20]` n'ont rien à voir.
- `pc` avance **avant** l'exécution : l'adresse de retour d'un appel est celle de l'instruction suivante.
- Toutes les instructions ne changent pas les indicateurs : `z` peut décrire un calcul fait plusieurs instructions plus tôt.
- Les registres rebouclent : sur 8 bits, 200 + 100 donne 44.

## Et ton ordinateur ?

Le principe est le même, avec des registres de 64 bits, des milliards d'octets et des milliards de tops par seconde. Un vrai processeur
commence plusieurs instructions à la fois et devine le résultat des sauts, mais il garantit à chaque programme l'effet d'une exécution
dans l'ordre.
