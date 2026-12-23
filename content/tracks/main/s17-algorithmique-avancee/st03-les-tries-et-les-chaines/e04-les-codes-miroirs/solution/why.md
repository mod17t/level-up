On cherche le code retourné dans le code lui-même, avec le même `k` que pour chercher un motif dans un
texte : après avoir lu tout le code, `k` est la longueur du plus long suffixe du code qui est aussi un préfixe
du code retourné.

Or un préfixe de longueur `k` du code retourné, c'est le suffixe de longueur `k` du code, lu à l'envers. Le
suffixe est donc égal à son propre retournement : c'est un palindrome, et le plus long possible. Les
caractères qui le précèdent sont ceux qu'il faut recopier, à l'envers, à la fin du code.

(Calculer `pi` sur `envers + séparateur + code` donne la même valeur, à condition que le séparateur ne puisse
jamais apparaître dans un code.)
