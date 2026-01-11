/**
 * Service de Mémoire Tampon (Cache)
 * Permet de stocker temporairement les résultats de requêtes pour limiter les appels réseau.
 */
class ServiceCache {
    constructor(dureeDeVieParDefaut = 60000) { // 1 minute par défaut
        this.stockage = new Map();
        this.ttl = dureeDeVieParDefaut;
    }

    // Récupérer un élément si présent et non expiré
    obtenir(cle) {
        const entree = this.stockage.get(cle);

        if (entree && entree.expiration > Date.now()) {
            return entree.valeur;
        }

        // Si expiré ou inexistant, on nettoie
        if (entree) this.stockage.delete(cle);
        return null;
    }

    // Enregistrer une nouvelle donnée
    enregistrer(cle, valeur, dureePersonnalisee) {
        const expiration = Date.now() + (dureePersonnalisee || this.ttl);
        this.stockage.set(cle, { valeur, expiration });
    }

    // Supprimer une entrée spécifique
    supprimer(cle) {
        this.stockage.delete(cle);
    }

    // Vider tout le cache
    toutEffacer() {
        this.stockage.clear();
    }

    // Nettoyage manuel des entrées périmées
    balayer() {
        const maintenant = Date.now();
        for (const [cle, entree] of this.stockage.entries()) {
            if (entree.expiration <= maintenant) {
                this.stockage.delete(cle);
            }
        }
    }
}

// Instance unique exportée (Singleton)
const instanceCache = new ServiceCache();

// Nettoyage automatique toutes les 10 minutes
setInterval(() => {
    instanceCache.balayer();
}, 600000);

export default instanceCache;
