import React, { useState, useEffect } from 'react';

/**
 * Composant FetchBasique - Définit les bases de l'utilisation de l'API Fetch
 * pour récupérer et envoyer des données.
 */
function FetchBasique() {
    // États pour la liste des utilisateurs, le chargement et les erreurs
    const [utilisateurs, setUtilisateurs] = useState([]);
    const [enChargement, setEnChargement] = useState(true);
    const [erreur, setErreur] = useState(null);

    // États pour le formulaire de nouvel utilisateur
    const [nouveauUtilisateur, setNouveauUtilisateur] = useState({ name: '', email: '', role: 'user' });
    const [statutAjout, setStatutAjout] = useState('');

    // Récupération des utilisateurs au montage du composant
    useEffect(() => {
        async function recupererUtilisateurs() {
            try {
                const reponse = await fetch('http://localhost:3001/users');

                if (!reponse.ok) {
                    throw new Error(`Erreur réseau: ${reponse.status}`);
                }

                const donnees = await reponse.json();
                setUtilisateurs(donnees);
                setErreur(null);
            } catch (err) {
                setErreur(`Impossible de charger les utilisateurs : ${err.message}`);
            } finally {
                setEnChargement(false);
            }
        }

        recupererUtilisateurs();
    }, []);

    // Gestion des changements dans les champs du formulaire
    const gererChangementInput = (e) => {
        const { name, value } = e.target;
        setNouveauUtilisateur(prev => ({ ...prev, [name]: value }));
    };

    // Envoi du formulaire via une requête POST
    const gererSoumission = async (e) => {
        e.preventDefault();
        setStatutAjout('en_cours');

        try {
            const reponse = await fetch('http://localhost:3001/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(nouveauUtilisateur)
            });

            if (!reponse.ok) {
                throw new Error(`Erreur lors de l'envoi: ${reponse.status}`);
            }

            const utilisateurAjoute = await reponse.json();

            // Mise à jour locale de la liste
            setUtilisateurs(derniersUtilisateurs => [...derniersUtilisateurs, utilisateurAjoute]);
            setNouveauUtilisateur({ name: '', email: '', role: 'user' });
            setStatutAjout('succes');

            // Réinitialisation du message de succès après 3 secondes
            setTimeout(() => setStatutAjout(''), 3000);
        } catch (err) {
            setStatutAjout('erreur');
            setErreur(`Erreur lors de l'ajout : ${err.message}`);
        }
    };

    if (enChargement) return <div className="chargement">Chargement des données...</div>;
    if (erreur && utilisateurs.length === 0) return <div className="alerte-erreur">{erreur}</div>;

    return (
        <div className="demo-fetch-basique">
            <h2>Liste des Utilisateurs (Fetch)</h2>

            <ul className="liste-utilisateurs">
                {utilisateurs.map(user => (
                    <li key={user.id} className="carte-utilisateur">
                        <strong>{user.name}</strong> - <span>{user.email}</span>
                        <em className="badge-role">{user.role}</em>
                    </li>
                ))}
            </ul>

            <div className="formulaire-ajout">
                <h3>Ajouter un nouvel utilisateur</h3>
                <form onSubmit={gererSoumission}>
                    <div className="champ-groupe">
                        <label htmlFor="name">Nom Complet :</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={nouveauUtilisateur.name}
                            onChange={gererChangementInput}
                            required
                        />
                    </div>
                    <div className="champ-groupe">
                        <label htmlFor="email">Adresse Email :</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={nouveauUtilisateur.email}
                            onChange={gererChangementInput}
                            required
                        />
                    </div>
                    <div className="champ-groupe">
                        <label htmlFor="role">Rôle assigné :</label>
                        <select
                            id="role"
                            name="role"
                            value={nouveauUtilisateur.role}
                            onChange={gererChangementInput}
                        >
                            <option value="user">Utilisateur Standard</option>
                            <option value="admin">Administrateur</option>
                        </select>
                    </div>

                    <button type="submit" className="bouton-action" disabled={statutAjout === 'en_cours'}>
                        {statutAjout === 'en_cours' ? 'Envoi...' : 'Ajouter au registre'}
                    </button>

                    {statutAjout === 'succes' && <p className="message-succes">Utilisateur enregistré avec succès !</p>}
                    {statutAjout === 'erreur' && <p className="message-erreur">Une erreur est survenue lors de l'ajout.</p>}
                </form>
            </div>
        </div>
    );
}

export default FetchBasique;
