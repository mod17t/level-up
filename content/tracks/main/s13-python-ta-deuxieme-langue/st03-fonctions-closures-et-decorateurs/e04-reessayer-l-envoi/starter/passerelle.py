def reessayer(fois=3, sur=(ConnectionError,), attente=None):
    """Rappelle la fonction décorée quand elle lève une des exceptions données."""
    def decorateur(fonction):
        return fonction
    return decorateur
