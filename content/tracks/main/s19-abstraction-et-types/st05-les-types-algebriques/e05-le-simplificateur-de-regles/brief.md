- Un `switch` à motifs ouvre un record, et un motif peut en contenir un autre : `case Non(Constante(boolean valeur)) -> …`.
- `instanceof` accepte aussi un motif de record : `if (r instanceof Regle.Constante(boolean valeur)) { … }`.
- Deux records sont égaux (`equals`) quand leurs composants le sont, même si ce sont deux objets.
- Une fonction récursive sur un arbre s'appuie sur les résultats de ses parties ; on les range dans des variables pour ne pas
  les recalculer.
