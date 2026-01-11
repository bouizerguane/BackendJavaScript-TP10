import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import apiClient from '../../services/axiosInstance';

/**
 * Composant AxiosAvance - Utilisation des fonctionnalités puissantes d'Axios :
 * - Annulation de requêtes (CancelToken)
 * - Suivi de progression réel pour l'upload
 * - Requêtes parallèles complexes
 */
function AxiosAvance() {
    const [recherche, setRecherche] = useState('');
    const [resultats, setResultats] = useState([]);
    const [enChargement, setEnChargement] = useState(false);
    const [erreur, setErreur] = useState(null);
    const [progressionUpload, setProgressionUpload] = useState(0);
    const [statutUpload, setStatutUpload] = useState(null);
    const [fichierAEnvoyer, setFichierAEnvoyer] = useState(null);

    // Utilisation d'une référence pour garder une trace du jeton d'annulation
    const referenceAnnulation = useRef(null);

    // Nettoyage automatique au démontage du composant
    useEffect(() => {
        return () => {
            if (referenceAnnulation.current) {
                referenceAnnulation.current.cancel('Le composant a été quitté.');
            }
        };
    }, []);

    // Recherche dynamique avec annulation automatique des requêtes précédentes
    const lancerRecherche = async () => {
        if (!recherche.trim()) {
            setErreur('Entrez un sujet pour lancer la recherche.');
            return;
        }

        setEnChargement(true);
        setErreur(null);

        // Annuler la requête précédente si elle tourne encore
        if (referenceAnnulation.current) {
            referenceAnnulation.current.cancel('Nouvelle recherche initiée.');
        }

        // Créer un nouveau jeton d'annulation
        referenceAnnulation.current = axios.CancelToken.source();

        try {
            const reponse = await apiClient.get(`/posts?q=${recherche}`, {
                cancelToken: referenceAnnulation.current.token
            });
            setResultats(reponse.data);
        } catch (err) {
            if (axios.isCancel(err)) {
                console.log('Requête annulée pour laisser place à la nouvelle.');
            } else {
                setErreur(`Problème lors de la recherche : ${err.message}`);
            }
        } finally {
            setEnChargement(false);
        }
    };

    const gererSelectionFichier = (e) => {
        setFichierAEnvoyer(e.target.files[0]);
        setProgressionUpload(0);
        setStatutUpload(null);
    };

    // Téléversement avec suivi de progression réel intégré à Axios
    const effectuerTeleversement = async () => {
        if (!fichierAEnvoyer) {
            setStatutUpload('Veuillez sélectionner un fichier.');
            return;
        }

        setStatutUpload('transfert');
        const binaire = new FormData();
        binaire.append('file', fichierAEnvoyer);

        try {
            await axios.post('https://httpbin.org/post', binaire, {
                headers: { 'Content-Type': 'multipart/form-data' },
                onUploadProgress: (evenement) => {
                    const calculPourcent = Math.round((evenement.loaded * 100) / evenement.total);
                    setProgressionUpload(calculPourcent);
                }
            });

            setStatutUpload('succes');
            setTimeout(() => {
                setStatutUpload(null);
                setProgressionUpload(0);
                setFichierAEnvoyer(null);
            }, 3000);
        } catch (err) {
            setStatutUpload(`Échec : ${err.message}`);
        }
    };

    // Exécution de plusieurs requêtes en une seule attente (Parallélisme)
    const chargerToutEnParallele = async () => {
        setEnChargement(true);
        setErreur(null);

        try {
            const [reponseUtilisateurs, reponsePosts, reponseComms] = await Promise.all([
                apiClient.get('/users'),
                apiClient.get('/posts'),
                apiClient.get('/comments')
            ]);

            console.log('Utilisateurs chargés :', reponseUtilisateurs.data);
            console.log('Articles chargés :', reponsePosts.data);
            console.log('Commentaires chargés :', reponseComms.data);

            setErreur('Toutes les données ont été synchronisées (voir la console).');
        } catch (err) {
            setErreur(`Erreur de synchronisation globale : ${err.message}`);
        } finally {
            setEnChargement(false);
        }
    };

    return (
        <div className="demo-axios-avance">
            <h2>Fonctionnalités Maîtresses d'Axios</h2>

            <div className="section-recherche">
                <h3>Recherche Dynamique Interscript</h3>
                <div className="barre-outils">
                    <input
                        type="text"
                        value={recherche}
                        onChange={(e) => setRecherche(e.target.value)}
                        placeholder="Mots-clés..."
                    />
                    <button onClick={lancerRecherche} className="btn-rechercher">Lancer</button>
                    <button onClick={() => referenceAnnulation.current?.cancel('Stop manuel')} className="btn-annuler">Arrêter</button>
                </div>

                {enChargement && <p className="statut-info">Recherche en cours...</p>}

                {resultats.length > 0 && (
                    <ul className="resultats-liste">
                        {resultats.map(res => (
                            <li key={res.id}>{res.title}</li>
                        ))}
                    </ul>
                )}
            </div>

            <hr />

            <div className="section-upload">
                <h3>Envoi Massif avec Suivi</h3>
                <input type="file" onChange={gererSelectionFichier} />
                <button onClick={effectuerTeleversement} disabled={!fichierAEnvoyer || statutUpload === 'transfert'} className="btn-upload"> Envoyer </button>

                {statutUpload === 'transfert' && (
                    <div className="progression-globale">
                        <div className="barre-interne" style={{ width: `${progressionUpload}%` }}></div>
                        <p>{progressionUpload}% complété</p>
                    </div>
                )}

                {statutUpload === 'succes' && <p className="msg-valide">Document envoyé !</p>}
            </div>

            <hr />

            <div className="section-multi">
                <h3>Synchronisation Multi-Ressources</h3>
                <button onClick={chargerToutEnParallele} className="btn-synchro">Récupérer via Promise.all</button>
                {erreur && <p className="info-log">{erreur}</p>}
            </div>
        </div >
    );
}

export default AxiosAvance;
