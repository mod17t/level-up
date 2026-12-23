package silice;

/** Le P8 : quatre registres, un compteur, un indicateur et 256 octets de mémoire. Un octet est un int de 0 à 255. */
public final class P8 {
    private static final int TAILLE_MEMOIRE = 256;

    private final int[] memoire = new int[TAILLE_MEMOIRE];
    private final int[] registres = new int[4];
    private int pc;
    private boolean z;
    private boolean arretee;

    public P8(int[] programme) {
        if (programme.length > TAILLE_MEMOIRE) {
            throw new IllegalArgumentException("programme trop long : " + programme.length + " octets");
        }
        for (int i = 0; i < programme.length; i++) {
            if (programme[i] < 0 || programme[i] > 255) {
                throw new IllegalArgumentException("octet invalide à l'adresse " + i + " : " + programme[i]);
            }
            memoire[i] = programme[i];
        }
    }

    public int registre(int i) {
        return registres[i];
    }

    public int memoire(int adresse) {
        return memoire[adresse];
    }

    public int pc() {
        return pc;
    }

    public boolean z() {
        return z;
    }

    public boolean arretee() {
        return arretee;
    }

    public int executer(int limite) {
        if (limite < 0) {
            throw new IllegalArgumentException("limite négative : " + limite);
        }
        int tours = 0;
        while (!arretee && tours < limite) {
            tour();
            tours++;
        }
        return tours;
    }

    private void tour() {
        // Chercher.
        int adresse = pc;
        int octet = memoire[adresse];
        int n = memoire[octetBas(adresse + 1)];
        pc = octetBas(adresse + 2);

        // Décoder.
        int a = (octet >> 2) & 3;
        int b = octet & 3;

        // Exécuter.
        switch (octet >> 4) {
            case 0x0 -> arretee = true;
            case 0x1 -> registres[a] = n;
            case 0x2 -> registres[a] = memoire[n];
            case 0x3 -> memoire[n] = registres[a];
            case 0x4 -> registres[a] = registres[b];
            case 0x5 -> rangerCalcul(a, registres[a] + registres[b]);
            case 0x6 -> rangerCalcul(a, registres[a] - registres[b]);
            case 0x7 -> rangerCalcul(a, registres[a] & registres[b]);
            case 0x8 -> pc = n;
            case 0x9 -> {
                if (z) {
                    pc = n;
                }
            }
            case 0xA -> registres[a] = memoire[registres[b]];
            case 0xB -> memoire[registres[b]] = registres[a];
            case 0xC -> {
                registres[3] = pc;
                pc = n;
            }
            case 0xD -> pc = registres[3];
            default -> throw new InstructionInconnueException(adresse, octet);
        }
    }

    /** Range le résultat d'un calcul sur 8 bits et met z à jour. */
    private void rangerCalcul(int a, int resultat) {
        registres[a] = octetBas(resultat);
        z = registres[a] == 0;
    }

    private static int octetBas(int x) {
        return x & 255;
    }
}
