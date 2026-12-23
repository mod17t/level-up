package silice;

/** Le P8 a lu un premier octet dont le code n'existe pas. */
public final class InstructionInconnueException extends RuntimeException {
    private final int adresse;
    private final int octet;

    public InstructionInconnueException(int adresse, int octet) {
        super(String.format("instruction inconnue 0x%02X à l'adresse %d", octet, adresse));
        this.adresse = adresse;
        this.octet = octet;
    }

    public int adresse() {
        return adresse;
    }

    public int octet() {
        return octet;
    }
}
