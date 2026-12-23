package silice;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** Une plaquette de puces testées, de capacité limitée. */
public final class Plaquette {
    private final String reference;
    private final int capacite;
    private final List<Puce> puces = new ArrayList<>();
    private final Set<String> identifiants = new HashSet<>();

    public Plaquette(String reference, int capacite) {
        if (reference == null || reference.isBlank()) {
            throw new IllegalArgumentException("référence vide");
        }
        if (capacite <= 0) {
            throw new IllegalArgumentException("capacité invalide : " + capacite);
        }
        this.reference = reference;
        this.capacite = capacite;
    }

    public String reference() {
        return reference;
    }

    public int capacite() {
        return capacite;
    }

    public void ajouter(Puce puce) {
        if (identifiants.contains(puce.id())) {
            throw new IllegalArgumentException("puce en double : " + puce.id());
        }
        if (puces.size() == capacite) {
            throw new IllegalStateException("plaquette pleine : " + reference);
        }
        puces.add(puce);
        identifiants.add(puce.id());
    }

    public List<Puce> puces() {
        return List.copyOf(puces);
    }

    public int nombre(Categorie categorie) {
        int n = 0;
        for (Puce puce : puces) {
            if (puce.categorie() == categorie) {
                n++;
            }
        }
        return n;
    }
}
