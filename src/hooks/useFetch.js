import { useState, useEffect, useCallback } from 'react';

/**
 * Hook Personnalisé useRequete - Simplifie l'utilisation de Fetch dans les composants.
 * Inclut la gestion automatique du chargement, des erreurs et de l'annulation.
 */
function useRequete(url, configurations = {}) {
    const [donnees, setDonnees] = useState(null);
    const [enChargement, setEnChargement] = useState(false);
    const [erreur, setErreur] = useState(null);
    const [controleur, setControleur] = useState(null);

    // Fonction pour abandonner la requête en cours
    const abandonner = useCallback(() => {
        if (controleur) {
            controleur.abort();
        }
    }, [controleur]);

    // Fonction principale pour exécuter l'appel API
    const executer = useCallback(async (optionsSupplementaires = {}) => {
        // Annuler toute tentative précédente
        abandonner();

        const nouveauControleur = new AbortController();
        setControleur(nouveauControleur);

        const optionsFinales = {
            ...configurations,
            ...optionsSupplementaires,
            signal: nouveauControleur.signal
        };

        setEnChargement(true);
        setErreur(null);

        try {
            const reponse = await fetch(url, optionsFinales);

            if (!reponse.ok) {
                throw new Error(`Statut HTTP non valide : ${reponse.status}`);
            }

            const resultat = await reponse.json();
            setDonnees(resultat);
            return resultat;
        } catch (err) {
            if (err.name !== 'AbortError') {
                setErreur(err.message);
                throw err;
            }
        } finally {
            setEnChargement(false);
        }
    }, [url, configurations, abandonner]);

    // Chargement automatique au montage si l'option autoCharge est active
    useEffect(() => {
        if (configurations.autoCharge) {
            executer();
        }

        // Nettoyage au démontage pour éviter les fuites de mémoire
        return abandonner;
    }, [executer, configurations.autoCharge, abandonner]);

    return { donnees, enChargement, erreur, executer, abandonner };
}

export default useRequete;
