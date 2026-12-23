- `throws ReglageInvalideException` fait partie du contrat de la méthode : le compilateur vérifie que chaque
  appelant traite ce cas. C'est ce qui manquait en PHP, où une `RuntimeException` pouvait remonter jusqu'au
  banc sans que personne ne l'ait prévue.
- Attraper `Exception` transformerait aussi une `NullPointerException` (un bogue) en « réglage invalide », et
  l'enquête partirait dans la mauvaise direction.
- La cause conservée apparaît dans la trace sous la forme « Caused by: java.lang.NumberFormatException… » :
  on sait exactement ce qui n'a pas pu être converti.
- `Optional` oblige l'appelant à décider quoi faire d'une clé absente : `orElse(3000)`, `orElseThrow()`…
