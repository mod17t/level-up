- Une structure persistante renvoie une nouvelle version ; l'ancienne reste valable et partage presque tout avec
  elle.
- L'invariant de représentation dit quels états internes sont permis : le constructeur l'établit, chaque méthode le
  préserve.
- Un record compare ses composants : deux règles de même forme sont égales avec `equals`.
- `Optional.orElseThrow(() -> new X(…))` renvoie la valeur ou lève l'exception.
- Un `TreeSet` garde ses éléments triés et sans doublon.
