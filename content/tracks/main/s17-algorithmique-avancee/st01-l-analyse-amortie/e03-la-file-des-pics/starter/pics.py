"""Pics de charge des tapis roulants, sur une fenêtre glissante."""


class FileMax:
    """File à deux piles ; chaque case est (valeur, maximum de la pile de cette case jusqu'au fond)."""

    def __init__(self):
        self.entree = []
        self.sortie = []

    def __len__(self):
        return len(self.entree) + len(self.sortie)

    def enfiler(self, valeur):
        dessous = self.entree[-1][1] if self.entree else valeur
        self.entree.append((valeur, max(valeur, dessous)))

    def defiler(self):
        """Retire et renvoie la valeur la plus ancienne."""
        raise NotImplementedError

    def maximum(self):
        """La plus grande valeur présente dans la file."""
        raise NotImplementedError


def pics_glissants(charges, k):
    """Maximum de chaque fenêtre de k relevés consécutifs."""
    raise NotImplementedError
