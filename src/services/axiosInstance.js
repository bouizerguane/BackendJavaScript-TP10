import axios from 'axios';

/**
 * Configuration de l'instance Axios globale
 * Cette instance sera utilisée pour toutes les requêtes vers notre API factice.
 */
const instanceApi = axios.create({
  baseURL: 'http://localhost:3001', // URL de base du serveur JSON
  timeout: 8000,                   // Temps d'attente maximum (8 secondes)
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Intercepteur pour les requêtes sortantes
instanceApi.interceptors.request.use(
  (configurer) => {
    // Exemple : ajout d'un jeton d'authentification s'il existe
    const jeton = localStorage.getItem('auth_token');
    if (jeton) {
      configurer.headers.Authorization = `Bearer ${jeton}`;
    }
    
    console.log(`[Requête Axios] ${configurer.method.toUpperCase()} vers ${configurer.url}`);
    return configurer;
  },
  (erreur) => {
    console.error('[Erreur de Requête Axios]', erreur);
    return Promise.reject(erreur);
  }
);

// Intercepteur pour les réponses entrantes
instanceApi.interceptors.response.use(
  (reponse) => {
    console.log(`[Réponse Axios] Statut: ${reponse.status} de ${reponse.config.url}`);
    return reponse;
  },
  (erreur) => {
    // Gestion centralisée des erreurs de réponse
    if (erreur.response) {
      const codeStatut = erreur.response.status;
      console.error(`[Erreur Backend Axios] Code: ${codeStatut}`, erreur.response.data);
      
      switch (codeStatut) {
        case 401:
          console.warn('Utilisateur non authentifié - Redirection conseillée');
          break;
        case 403:
          console.warn('Accès refusé - Permission insuffisante');
          break;
        case 404:
          console.warn('Ressource introuvable sur le serveur');
          break;
        default:
          console.error('Une erreur inattendue est survenue');
      }
    } else if (erreur.request) {
      console.error('[Erreur Réseau Axios] Aucune réponse reçue du serveur');
    } else {
      console.error('[Erreur Configuration Axios]', erreur.message);
    }
    
    return Promise.reject(erreur);
  }
);

export default instanceApi;
