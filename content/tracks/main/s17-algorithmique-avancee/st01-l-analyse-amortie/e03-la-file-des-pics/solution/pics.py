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
        if not self.sortie:
            if not self.entree:
                raise IndexError("file vide")
            while self.entree:
                valeur, _ = self.entree.pop()
                dessous = self.sortie[-1][1] if self.sortie else valeur
                self.sortie.append((valeur, max(valeur, dessous)))
        return self.sortie.pop()[0]

    def maximum(self):
        """La plus grande valeur présente dans la file."""
        if self.entree and self.sortie:
            return max(self.entree[-1][1], self.sortie[-1][1])
        if self.entree:
            return self.entree[-1][1]
        if self.sortie:
            return self.sortie[-1][1]
        raise IndexError("file vide")


def pics_glissants(charges, k):
    """Maximum de chaque fenêtre de k relevés consécutifs."""
    if k < 1:
        raise ValueError("la fenêtre doit contenir au moins un relevé")
    file = FileMax()
    pics = []
    for charge in charges:
        file.enfiler(charge)
        if len(file) > k:
            file.defiler()
        if len(file) == k:
            pics.append(file.maximum())
    return pics
