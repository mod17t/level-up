- La fonction préfixe de `aabaa` : `a` n'a pas de bord, `aa` a `a`, `aab` aucun, `aaba` a `a`, `aabaa` a `aa`.
- Se replier sur `pi[k - 1]` après une occurrence garde tout ce qui peut encore servir : c'est ce qui trouve
  les occurrences qui se chevauchent, comme `[0, 3]` dans l'exemple.
- `k` monte d'au plus 1 par caractère lu et chaque tour du `while` le fait baisser : O(n) pour le journal,
  O(m) pour la fonction préfixe.
- Ne jamais relire permet de chercher dans un flux de données, sans le garder en mémoire.
- Le motif vide est refusé : sa recherche n'a pas de sens utile, et le code lirait `motif[0]` dès le premier
  caractère du journal (IndexError).
