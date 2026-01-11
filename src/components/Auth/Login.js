import React, { useState } from 'react';
import serviceAuth from '../../services/authService';

/**
 * Composant FormulaireConnexion - Interface de saisie des identifiants
 */
function FormulaireConnexion() {
    const [identifiants, setIdentifiants] = useState({ email: '', password: '' });
    const [enChargement, setEnChargement] = useState(false);
    const [erreur, setErreur] = useState(null);
    const [estConnecte, setEstConnecte] = useState(false);

    const gererSaisie = (e) => {
        const { name, value } = e.target;
        setIdentifiants(prev => ({ ...prev, [name]: value }));
    };

    const validerFormulaire = async (e) => {
        e.preventDefault();
        setEnChargement(true);
        setErreur(null);

        try {
            await serviceAuth.connexion(identifiants.email, identifiants.password);
            setEstConnecte(true);
        } catch (err) {
            setErreur(err.message);
        } finally {
            setEnChargement(false);
        }
    };

    return (
        <div className="boite-connexion">
            <h2>Accès Sécurisé</h2>

            {estConnecte ? (
                <div className="alerte-succes">
                    Bienvenue ! Connexion réussie, redirection en cours...
                </div>
            ) : (
                <form onSubmit={validerFormulaire}>
                    {erreur && <div className="alerte-danger">{erreur}</div>}

                    <div className="champ-entree">
                        <label htmlFor="email">Email professionnel :</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={identifiants.email}
                            onChange={gererSaisie}
                            required
                        />
                    </div>

                    <div className="champ-entree">
                        <label htmlFor="password">Mot de passe :</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={identifiants.password}
                            onChange={gererSaisie}
                            required
                        />
                    </div>

                    <button type="submit" className="bouton-login" disabled={enChargement}>
                        {enChargement ? 'Authentification...' : 'Se connecter'}
                    </button>
                </form>
            )}
        </div>
    );
}

export default FormulaireConnexion;
