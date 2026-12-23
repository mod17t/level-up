`==` compare l'identité des objets. Un littéral comme `"OK"` écrit dans le code est mis en commun par la JVM :
deux littéraux identiques désignent souvent le même objet, et `==` semble marcher. Une chaîne obtenue par
`split`, lue dans un fichier ou reçue par le réseau est un **nouvel** objet, même si son texte est `OK` : `==`
répond `false`. Le bogue n'apparaît donc qu'avec de vraies données, jamais dans un essai rapide écrit à la
main. `equals` compare le contenu, et c'est la seule comparaison correcte entre deux chaînes.
