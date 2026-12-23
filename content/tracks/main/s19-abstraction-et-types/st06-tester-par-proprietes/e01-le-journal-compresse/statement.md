## Exemple commenté : le journal compressé

La sonde note son état chaque seconde, une lettre par seconde : `AAAB`. Pour gagner de la place, on écrit chaque suite de
lettres identiques avec sa longueur : `3A1B`.

```java
static String decompresser(String code) {
    StringBuilder sortie = new StringBuilder();
    for (int i = 0; i + 1 < code.length(); i += 2) {
        int nombre = code.charAt(i) - '0';                        // '3' - '0' vaut 3
        sortie.append(code.substring(i + 1, i + 2).repeat(nombre));
    }
    return sortie.toString();
}
```

Les exemples passent : `compresser("AAAB")` donne `3A1B`, et `decompresser("3A1B")` redonne `AAAB`. Au lieu d'en ajouter un
quatrième, on écrit la propriété d'**aller-retour** : décompresser un texte compressé redonne le texte.

```java
@Test
void allerRetour() {
    Random hasard = new Random(2026);
    for (int essai = 0; essai < 1000; essai++) {
        String texte = texte(hasard, 26);
        assertEquals(texte, decompresser(compresser(texte)), "graine 2026, essai " + essai);
    }
}

/** Un texte de 0 à 40 lettres, tirées parmi les premières de l'alphabet. */
static String texte(Random hasard, int lettres) {
    StringBuilder texte = new StringBuilder();
    int longueur = hasard.nextInt(41);
    for (int i = 0; i < longueur; i++) {
        texte.append((char) ('A' + hasard.nextInt(lettres)));
    }
    return texte.toString();
}
```

1. **Premier essai, avec 26 lettres** : les 1000 textes passent.
2. **On change le générateur** : `texte(hasard, 2)`, seulement des A et des B, comme une vraie sonde. Le test échoue à
   l'essai 47, sur `ABABBABABAABABABBABBBABBBBBBBBBBBABAA`.
3. **On réduit** : on retire des lettres tant que l'échec demeure. Il reste `BBBBBBBBBB`, dix fois la lettre B ; avec neuf,
   le test passe.
4. **On lit la cause** : `compresser` donne `10B`, et `decompresser("10B")` donne `0`, au lieu des dix B.
