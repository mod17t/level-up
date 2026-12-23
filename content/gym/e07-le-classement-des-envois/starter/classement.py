class Classement:
    """Les k envois les plus lourds reçus jusqu'ici."""

    def __init__(self, k):
        raise NotImplementedError

    def ajouter(self, poids):
        raise NotImplementedError

    def top(self):
        """Les k plus grands poids, du plus lourd au plus léger."""
        raise NotImplementedError
