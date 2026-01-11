import React, { useState, useEffect } from 'react';
import apiClient from '../../services/axiosInstance';

/**
 * Composant AxiosBasique - Exploration du CRUD (Créer, Lire, Supprimer)
 * en utilisant une instance configurée d'Axios.
 */
function AxiosBasique() {
    const [publications, setPublications] = useState([]);
    const [enChargement, setEnChargement] = useState(true);
    const [erreur, setErreur] = useState(null);
    const [nouvellePublication, setNouvellePublication] = useState({ title: '', content: '', author: 1 });

    // Chargement initial des publications
    useEffect(() => {
        const recupererDonnees = async () => {
            try {
                // Avec Axios, le résultat est déjà au format JSON dans la propriété 'data'
                const reponse = await apiClient.get('/posts');
                setPublications(reponse.data);
            } catch (err) {
                setErreur(`Impossible de charger les publications : ${err.message}`);
            } finally {
                setEnChargement(false);
            }
        };

        recupererDonnees();
    }, []);

    const gererChangementTexte = (e) => {
        const { name, value } = e.target;
        setNouvellePublication(prev => ({ ...prev, [name]: value }));
    };

    const soumettrePublication = async (e) => {
        e.preventDefault();
        setEnChargement(true);

        try {
            // Axios sérialise automatiquement l'objet en JSON
            const reponse = await apiClient.post('/posts', nouvellePublication);

            setPublications(listeActuelle => [...listeActuelle, reponse.data]);
            setNouvellePublication({ title: '', content: '', author: 1 });
        } catch (err) {
            setErreur(`Erreur de création : ${err.message}`);
        } finally {
            setEnChargement(false);
        }
    };

    const supprimerPublication = async (id) => {
        if (!window.confirm('Voulez-vous vraiment supprimer cet article ?')) return;

        setEnChargement(true);
        try {
            await apiClient.delete(`/posts/${id}`);
            setPublications(listeActuelle => listeActuelle.filter(p => p.id !== id));
        } catch (err) {
            setErreur(`Erreur lors de la suppression : ${err.message}`);
        } finally {
            setEnChargement(false);
        }
    };

    if (enChargement && publications.length === 0) return <div className="chargement">Initialisation...</div>;
    if (erreur) return <div className="alerte-erreur">{erreur}</div>;

    return (
        <div className="demo-axios-basique">
            <h2>Gestion de Contenu avec Axios</h2>

            <section className="formulaire-blog">
                <h3>Nouvel Article</h3>
                <form onSubmit={soumettrePublication}>
                    <div className="ecriture-groupe">
                        <label htmlFor="title">Titre de l'article :</label>
                        <input
                            id="title"
                            name="title"
                            value={nouvellePublication.title}
                            onChange={gererChangementTexte}
                            required
                        />
                    </div>
                    <div className="ecriture-groupe">
                        <label htmlFor="content">Corps du message :</label>
                        <textarea
                            id="content"
                            name="content"
                            rows="4"
                            value={nouvellePublication.content}
                            onChange={gererChangementTexte}
                            required
                        />
                    </div>
                    <button type="submit" className="bouton-publier" disabled={enChargement}>
                        {enChargement ? 'Action en cours...' : 'Publier maintenant'}
                    </button>
                </form>
            </section>

            <section className="flux-articles">
                <h3>Articles récents</h3>
                {publications.length === 0 ? (
                    <p className="texte-vide">Aucun article à afficher pour le moment.</p>
                ) : (
                    <div className="grille-articles">
                        {publications.map(article => (
                            <div key={article.id} className="carte-article">
                                <h4>{article.title}</h4>
                                <p>{article.content}</p>
                                <div className="outils-article">
                                    <button
                                        onClick={() => supprimerPublication(article.id)}
                                        className="bouton-supprimer"
                                        title="Supprimer définitivement"
                                    >
                                        Effacer
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default AxiosBasique;
