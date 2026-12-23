package silice;

/** Une sonde réservée sur le banc : on la rend en la fermant. */
public interface Sonde extends AutoCloseable {
    /** La mesure à la position de la sonde ; lève IllegalStateException si elle échoue. */
    int mesurer();

    @Override
    void close();
}
