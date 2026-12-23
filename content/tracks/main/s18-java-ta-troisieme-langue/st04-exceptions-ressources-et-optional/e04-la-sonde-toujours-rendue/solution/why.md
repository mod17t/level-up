Continuer malgré les échecs ne concerne que les échecs **prévus** : une sonde indisponible, une mesure
impossible. Ce sont des situations normales du banc, qu'on sait traiter en les notant. Une
`NullPointerException` ou une `UnsupportedOperationException`, elle, révèle un bogue dans le code : l'avaler
avec un `catch (Exception e)` transformerait ce bogue en « échec de mesure » noté dans le résultat, et la
campagne produirait des chiffres faux sans que personne ne le sache. En laissant remonter les autres
exceptions, le bogue est visible tout de suite, et le `try` avec ressources garantit que la sonde est rendue
quand même.
