import functools


def reessayer(fois=3, sur=(ConnectionError,), attente=None):
    """Rappelle la fonction décorée quand elle lève une des exceptions données."""
    if fois < 1:
        raise ValueError("fois doit valoir au moins 1")

    def decorateur(fonction):
        @functools.wraps(fonction)
        def enveloppe(*args, **kwargs):
            for numero in range(1, fois + 1):
                enveloppe.tentatives = numero
                try:
                    return fonction(*args, **kwargs)
                except sur:
                    if numero == fois:
                        raise
                    if attente is not None:
                        attente(numero)

        enveloppe.tentatives = 0
        return enveloppe

    return decorateur
