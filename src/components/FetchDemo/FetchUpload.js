import React, { useState } from 'react';

/**
 * Composant TelechargementFetch - Simule l'envoi de fichiers vers un serveur.
 * Utilise l'API Fetch et XMLHttpRequest pour illustrer le suivi de progression.
 */
function TelechargementFetch() {
    const [fichier, setFichier] = useState(null);
    const [apercu, setApercu] = useState(null);
    const [statutEnvoi, setStatutEnvoi] = useState(null);
    const [progression, setProgression] = useState(0);

    // Gestion du choix de fichier
    const gererChangementFichier = (e) => {
        const selection = e.target.files[0];
        if (selection) {
            setFichier(selection);

            // Génération de l'aperçu si c'est une image
            if (selection.type.startsWith('image/')) {
                const lecteur = new FileReader();
                lecteur.onload = (event) => setApercu(event.target.result);
                lecteur.readAsDataURL(selection);
            } else {
                setApercu(null);
            }
        }
    };

    // Envoi via XMLHttpRequest pour profiter du suivi de progression natif
    const envoyerAvecProgression = () => {
        if (!fichier) {
            setStatutEnvoi('Veuillez d\'abord choisir un fichier.');
            return;
        }

        setStatutEnvoi('transfert');
        setProgression(0);

        const donneesFormulaire = new FormData();
        donneesFormulaire.append('fichier', fichier);
        donneesFormulaire.append('nom', fichier.name);

        const xhr = new XMLHttpRequest();

        // Écoute de l'événement de progression
        xhr.upload.addEventListener('progress', (e) => {
            if (e.lengthComputable) {
                const poucent = Math.round((e.loaded * 100) / e.total);
                setProgression(poucent);
            }
        });

        xhr.addEventListener('load', () => {
            if (xhr.status >= 200 && xhr.status < 300) {
                setStatutEnvoi('succes');
                reinitialiserApresDelai();
            } else {
                setStatutEnvoi(`Erreur : ${xhr.status}`);
            }
        });

        xhr.addEventListener('error', () => setStatutEnvoi('Erreur réseau détectée.'));

        // Simulation d'envoi vers un service de test (httpbin.org)
        xhr.open('POST', 'https://httpbin.org/post');
        xhr.send(donneesFormulaire);
    };

    // Envoi simplifié avec Fetch
    const envoyerAvecFetch = async () => {
        if (!fichier) {
            setStatutEnvoi('Veuillez d\'abord choisir un fichier.');
            return;
        }

        setStatutEnvoi('transfert');
        setProgression(0);

        const donneesFormulaire = new FormData();
        donneesFormulaire.append('fichier', fichier);

        try {
            const reponse = await fetch('https://httpbin.org/post', {
                method: 'POST',
                body: donneesFormulaire
                // Note : On ne définit surtout pas Content-Type pour un FormData
            });

            if (!reponse.ok) throw new Error(`Code HTTP: ${reponse.status}`);

            // Simulation visuelle de progression (car Fetch ne le supporte pas nativement en écriture)
            for (let i = 0; i <= 100; i += 20) {
                await new Promise(resolve => setTimeout(resolve, 200));
                setProgression(i);
            }

            setStatutEnvoi('succes');
            reinitialiserApresDelai();
        } catch (err) {
            setStatutEnvoi(`Echec : ${err.message}`);
        }
    };

    const reinitialiserApresDelai = () => {
        setTimeout(() => {
            setStatutEnvoi(null);
            setProgression(0);
            setFichier(null);
            setApercu(null);
        }, 4000);
    };

    return (
        <div className="demo-upload">
            <h2>Envoi de Fichiers (Fetch/XHR)</h2>

            <div className="zone-telechargement">
                <label className="etiquette-fichier">
                    Sélectionnez un document ou une image :
                    <input type="file" onChange={gererChangementFichier} className="input-fichier" />
                </label>

                {fichier && (
                    <div className="details-fichier">
                        <p><strong>Fichier :</strong> {fichier.name}</p>
                        <p><strong>Taille :</strong> {(fichier.size / 1024).toFixed(1)} Ko</p>
                    </div>
                )}

                {apercu && (
                    <div className="cadre-apercu">
                        <p>Aperçu image :</p>
                        <img src={apercu} alt="Aperçu" className="image-apercu" />
                    </div>
                )}

                <div className="groupe-boutons">
                    <button onClick={envoyerAvecFetch} className="bouton-envoi-simple" disabled={statutEnvoi === 'transfert'}>
                        Utiliser Fetch
                    </button>
                    <button onClick={envoyerAvecProgression} className="bouton-envoi-pro" disabled={statutEnvoi === 'transfert'}>
                        Utiliser XHR (Progression)
                    </button>
                </div>

                {statutEnvoi === 'transfert' && (
                    <div className="barre-progression-conteneur">
                        <div className="fond-barre">
                            <div className="remplissage-barre" style={{ width: `${progression}%` }}></div>
                        </div>
                        <span className="texte-progression">{progression}% transféré</span>
                    </div>
                )}

                {statutEnvoi === 'succes' && <div className="bulle-succes">Envoi réussi !</div>}
                {statutEnvoi && statutEnvoi !== 'transfert' && statutEnvoi !== 'succes' && (
                    <div className="alerte-erreur">{statutEnvoi}</div>
                )}
            </div>
        </div>
    );
}

export default TelechargementFetch;
