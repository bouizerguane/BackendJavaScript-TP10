import apiClient from './axiosInstance';

// Clé de stockage pour le jeton de sécurité
const CLE_JETON = 'auth_token';

/**
 * Service de gestion de l'authentification
 */
const serviceAuth = {
    // Simule une connexion utilisateur
    connexion: async (email, motDePasse) => {
        try {
            // Dans un contexte réel : POST /login
            // Ici on simule une réponse de succès pour la démo
            const reponse = await apiClient.post('/users', { email, password: motDePasse });

            const jetonFactice = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.demo";
            localStorage.setItem(CLE_JETON, jetonFactice);

            return reponse.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Identifiants incorrects');
        }
    },

    // Supprime la session actuelle
    deconnexion: () => {
        localStorage.removeItem(CLE_JETON);
    },

    // Vérifie si un utilisateur est identifié
    estAuthentifie: () => {
        return !!localStorage.getItem(CLE_JETON);
    },

    // Extrait le jeton actuel
    recupererJeton: () => {
        return localStorage.getItem(CLE_JETON);
    },

    // Simule la récupération du profil
    obtenirProfil: async () => {
        try {
            const reponse = await apiClient.get('/users/1'); // On récupère l'admin par défaut
            return reponse.data;
        } catch (err) {
            throw new Error('Impossible de charger le profil');
        }
    }
};

export default serviceAuth;
