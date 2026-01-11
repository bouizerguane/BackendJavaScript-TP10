import React, { useState } from 'react';
import './App.css';
import FetchBasique from './components/FetchDemo/FetchBasic';
import FetchAvance from './components/FetchDemo/FetchAdvanced';
import TelechargementFetch from './components/FetchDemo/FetchUpload';
import AxiosBasique from './components/AxiosDemo/AxiosBasic';
import AxiosAvance from './components/AxiosDemo/AxiosAdvanced';
import FormulaireConnexion from './components/Auth/Login';

/**
 * Composant Principal de l'Application
 * Orchestre la navigation entre les différentes démonstrations techniques.
 */
function App() {
  const [ongletActif, setOngletActif] = useState('fetch-basique');

  // Sélecteur de contenu basé sur l'état de l'onglet
  const afficherContenu = () => {
    switch (ongletActif) {
      case 'fetch-basique':
        return <FetchBasique />;
      case 'fetch-avance':
        return <FetchAvance />;
      case 'fetch-upload':
        return <TelechargementFetch />;
      case 'axios-basique':
        return <AxiosBasique />;
      case 'axios-avance':
        return <AxiosAvance />;
      case 'connexion':
        return <FormulaireConnexion />;
      default:
        return <div className="alerte-selection">Veuillez sélectionner une démonstration ci-dessus.</div>;
    }
  };

  return (
    <div className="application-container">
      <header className="entete-app">
        <h1>Maîtrise des Communications HTTP</h1>
        <p className="sous-titre">Exploration pratique de Fetch API et Axios</p>
      </header>

      <nav className="navigation-app">
        <div className="groupe-nav">
          <span className="label-secteur">API Fetch natif</span>
          <button
            className={ongletActif === 'fetch-basique' ? 'actif' : ''}
            onClick={() => setOngletActif('fetch-basique')}
          >
            Bases GET/POST
          </button>
          <button
            className={ongletActif === 'fetch-avance' ? 'actif' : ''}
            onClick={() => setOngletActif('fetch-avance')}
          >
            Avancé & Timeout
          </button>
          <button
            className={ongletActif === 'fetch-upload' ? 'actif' : ''}
            onClick={() => setOngletActif('fetch-upload')}
          >
            Envoi de fichiers
          </button>
        </div>

        <div className="groupe-nav">
          <span className="label-secteur">Bibliothèque Axios</span>
          <button
            className={ongletActif === 'axios-basique' ? 'actif' : ''}
            onClick={() => setOngletActif('axios-basique')}
          >
            Instance & CRUD
          </button>
          <button
            className={ongletActif === 'axios-avance' ? 'actif' : ''}
            onClick={() => setOngletActif('axios-avance')}
          >
            Annulation & Parallèle
          </button>
        </div>

        <div className="groupe-nav">
          <span className="label-secteur">Espace Membre</span>
          <button
            className={ongletActif === 'connexion' ? 'actif' : ''}
            onClick={() => setOngletActif('connexion')}
          >
            Connexion JWT
          </button>
        </div>
      </nav>

      <main className="panneau-principal">
        {afficherContenu()}
      </main>

      <footer className="footer-app">
        <p>&copy; 2024 TP10 - Architecture Client-Serveur. Tous droits réservés.</p>
      </footer>
    </div>
  );
}

export default App;
