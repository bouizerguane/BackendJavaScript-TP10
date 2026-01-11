import React, { useState } from 'react';

/**
 * Composant FetchAvance - Démonstration de la gestion des délais (timeout)
 * et du chargement de données liées en parallèle.
 */
function FetchAvance() {
    const [idPublication, setIdPublication] = useState('');
    const [publication, setPublication] = useState(null);
    const [enChargement, setEnChargement] = useState(false);
    const [erreur, setErreur] = useState(null);
    const [timeoutActive, setTimeoutActive] = useState(true);
    const [dureeTimeout, setDureeTimeout] = useState(3000);

    // Récupération d'une publication avec gestion de l'annulation (AbortController)
    const recupererAvecDelai = async () => {
        if (!idPublication.trim()) {
            setErreur('Veuillez saisir un identifiant de publication.');
            return;
        }

        setEnChargement(true);
        setErreur(null);
        setPublication(null);

        // Initialisation du contrôleur d'annulation
        const controleur = new AbortController();
        const { signal } = controleur;

        // Mise en place du délai d'expiration
        let identifiantMinuteur;
        if (timeoutActive) {
            identifiantMinuteur = setTimeout(() => {
                controleur.abort(); // Annule la requête fetch
            }, dureeTimeout);
        }

        try {
            const reponse = await fetch(`http://localhost:3001/posts/${idPublication}`, { signal });

            if (!reponse.ok) {
                if (reponse.status === 404) {
                    throw new Error(`La publication n°${idPublication} n'existe pas.`);
                }
                throw new Error(`Erreur HTTP: ${reponse.status}`);
            }

            const donnees = await reponse.json();
            setPublication(donnees);
        } catch (err) {
            if (err.name === 'AbortError') {
                setErreur(`La requête a expiré après ${dureeTimeout / 1000} secondes.`);
            } else {
                setErreur(`Erreur : ${err.message}`);
            }
        } finally {
            if (identifiantMinuteur) clearTimeout(identifiantMinuteur);
            setEnChargement(false);
        }
    };

    // Récupération des détails complets (auteur + commentaires) en parallèle
    const recupererDetailsComplets = async () => {
        if (!idPublication.trim()) {
            setErreur('Veuillez saisir un identifiant.');
            return;
        }

        setEnChargement(true);
        setErreur(null);
        setPublication(null);

        try {
            // 1. Récupérer d'abord la publication
            const reponsePost = await fetch(`http://localhost:3001/posts/${idPublication}`);
            if (!reponsePost.ok) throw new Error('Publication introuvable');

            const donneesPost = await reponsePost.json();

            // 2. Récupérer l'auteur et les commentaires simultanément
            const [reponseAuteur, reponseCommentaires] = await Promise.all([
                fetch(`http://localhost:3001/users/${donneesPost.author}`),
                fetch(`http://localhost:3001/comments?postId=${donneesPost.id}`)
            ]);

            const auteur = reponseAuteur.ok ? await reponseAuteur.json() : { name: 'Anonyme' };
            const commentaires = reponseCommentaires.ok ? await reponseCommentaires.json() : [];

            // 3. Fusionner les données dans l'état
            setPublication({
                ...donneesPost,
                detailsAuteur: auteur,
                listeCommentaires: commentaires
            });
        } catch (err) {
            setErreur(`Erreur lors du chargement des détails : ${err.message}`);
        } finally {
            setEnChargement(false);
        }
    };

    return (
        <div className="demo-fetch-avance">
            <h2>Exploration Avancée de Fetch</h2>

            <div className="panneau-controles">
                <div className="groupe-saisie">
                    <label htmlFor="idPublication">ID de la publication :</label>
                    <input
                        type="number"
                        id="idPublication"
                        value={idPublication}
                        onChange={(e) => setIdPublication(e.target.value)}
                        placeholder="Ex: 1"
                    />
                </div>

                <div className="options-timeout">
                    <label className="case-cocher">
                        <input
                            type="checkbox"
                            checked={timeoutActive}
                            onChange={(e) => setTimeoutActive(e.target.checked)}
                        />
                        Activer le délai d'expiration (ms)
                    </label>

                    {timeoutActive && (
                        <input
                            type="number"
                            value={dureeTimeout}
                            onChange={(e) => setDureeTimeout(Number(e.target.value))}
                            placeholder="3000"
                            className="entree-delai"
                        />
                    )}
                </div>

                <div className="actions-boutons">
                    <button onClick={recupererAvecDelai} className="bouton-secondaire">
                        Récupérer (avec Timeout)
                    </button>
                    <button onClick={recupererDetailsComplets} className="bouton-primaire">
                        Récupérer les détails complets
                    </button>
                </div>
            </div>

            {enChargement && <div className="bulle-chargement">Chargement en cours...</div>}
            {erreur && <div className="alerte-erreur">{erreur}</div>}

            {publication && (
                <article className="affichage-publication">
                    <h3>{publication.title}</h3>
                    {publication.detailsAuteur && (
                        <p className="auteur-info">Rédigé par : <strong>{publication.detailsAuteur.name}</strong></p>
                    )}
                    <p className="contenu-texte">{publication.content}</p>

                    {publication.listeCommentaires && (
                        <section className="section-commentaires">
                            <h4>Commentaires ({publication.listeCommentaires.length})</h4>
                            <ul className="liste-puces">
                                {publication.listeCommentaires.map(com => (
                                    <li key={com.id}>{com.text}</li>
                                ))}
                            </ul>
                        </section>
                    )}
                </article>
            )}
        </div>
    );
}

export default FetchAvance;
