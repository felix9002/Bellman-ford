"use strict";

const EXEMPLE = `# Exemple du sujet
A B 4
A C 2
B C -3
B D 2
C D 3
D B 1`;

const graphInput = document.getElementById("graph-input");
const sourceInput = document.getElementById("source-input");
const runButton = document.getElementById("run-button");
const sampleButton = document.getElementById("sample-button");
const errorMessage = document.getElementById("error-message");
const resultsSection = document.getElementById("results-section");
const resultsBody = document.getElementById("results-body");
const sourceDescription = document.getElementById("source-description");
const statusBadge = document.getElementById("status-badge");
const warningMessage = document.getElementById("warning-message");

sampleButton.addEventListener("click", () => {
  graphInput.value = EXEMPLE;
  sourceInput.value = "A";
  hideMessages();
});

runButton.addEventListener("click", calculerEtAfficher);

function hideMessages() {
  errorMessage.hidden = true;
  resultsSection.hidden = true;
}

function lireGraphe(texte) {
  const sommets = [];
  const connus = new Set();
  const aretes = [];

  const lignes = texte.split(/\r?\n/);
  lignes.forEach((ligne, index) => {
    const contenu = ligne.trim();
    if (!contenu || contenu.startsWith("#")) return;

    const elements = contenu.split(/\s+/);
    if (elements.length !== 3) {
      throw new Error(`Ligne ${index + 1} : 3 éléments attendus (départ, arrivée, poids).`);
    }

    const [depart, arrivee, poidsTexte] = elements;
    const poids = Number(poidsTexte);
    if (poidsTexte.trim() === "" || !Number.isFinite(poids)) {
      throw new Error(`Ligne ${index + 1} : poids invalide « ${poidsTexte} ».`);
    }

    for (const sommet of [depart, arrivee]) {
      if (!connus.has(sommet)) {
        connus.add(sommet);
        sommets.push(sommet);
      }
    }
    aretes.push({ depart, arrivee, poids });
  });

  if (aretes.length === 0) {
    throw new Error("Le graphe est vide : aucune arête valide n'a été fournie.");
  }
  return { sommets, aretes };
}

/**
 * Bellman-Ford : calcule les distances et prédécesseurs en O(V × E).
 * Les sommets atteignables depuis un cycle négatif accessible sont marqués.
 */
function bellmanFord(sommets, aretes, source) {
  const tousLesSommets = [...sommets];
  if (!tousLesSommets.includes(source)) tousLesSommets.push(source);

  const distances = new Map(tousLesSommets.map(s => [s, Infinity]));
  const predecesseurs = new Map(tousLesSommets.map(s => [s, null]));
  distances.set(source, 0);

  // Relaxation des arêtes au maximum V - 1 fois.
  for (let i = 0; i < tousLesSommets.length - 1; i++) {
    let changement = false;
    for (const { depart, arrivee, poids } of aretes) {
      const distanceDepart = distances.get(depart);
      if (distanceDepart !== Infinity && distanceDepart + poids < distances.get(arrivee)) {
        distances.set(arrivee, distanceDepart + poids);
        predecesseurs.set(arrivee, depart);
        changement = true;
      }
    }
    if (!changement) break;
  }

  // Détection des cycles négatifs accessibles depuis la source.
  const adjacence = new Map(tousLesSommets.map(s => [s, []]));
  const affectes = new Set();

  for (const { depart, arrivee, poids } of aretes) {
    adjacence.get(depart).push(arrivee);
    if (distances.get(depart) !== Infinity &&
        distances.get(depart) + poids < distances.get(arrivee)) {
      affectes.add(arrivee);
    }
  }

  const cycleNegatif = affectes.size > 0;

  // Propagation : toute destination accessible depuis ce cycle
  // n'a pas de distance minimale finie bien définie.
  const file = [...affectes];
  for (let i = 0; i < file.length; i++) {
    const courant = file[i];
    for (const voisin of adjacence.get(courant)) {
      if (!affectes.has(voisin)) {
        affectes.add(voisin);
        file.push(voisin);
      }
    }
  }

  return { sommets: tousLesSommets, distances, predecesseurs, affectes, cycleNegatif };
}

function reconstruireChemin(destination, source, predecesseurs, nombreSommets) {
  const chemin = [];
  const visites = new Set();
  let courant = destination;

  while (courant !== null && courant !== undefined) {
    if (visites.has(courant) || chemin.length > nombreSommets) return null;
    visites.add(courant);
    chemin.push(courant);
    if (courant === source) return chemin.reverse();
    courant = predecesseurs.get(courant);
  }
  return null;
}

function formaterNombre(nombre) {
  if (Number.isInteger(nombre)) return String(nombre);
  return String(Number(nombre.toFixed(10)));
}

function ajouterCellule(ligne, texte, classe = "") {
  const cellule = document.createElement("td");
  cellule.textContent = texte;
  if (classe) cellule.className = classe;
  ligne.appendChild(cellule);
}

function afficherResultats(resultat, source) {
  const { sommets, distances, predecesseurs, affectes, cycleNegatif } = resultat;
  resultsBody.replaceChildren();
  sourceDescription.textContent = `Nœud source utilisé : ${source}`;

  for (const destination of sommets) {
    const ligne = document.createElement("tr");

    if (affectes.has(destination)) {
      ajouterCellule(ligne, destination);
      ajouterCellule(ligne, "Non définie");
      ajouterCellule(ligne, "Non défini (cycle négatif)", "path");
      ajouterCellule(ligne, "Cycle négatif", "state state-warning");
    } else if (distances.get(destination) === Infinity) {
      ajouterCellule(ligne, destination);
      ajouterCellule(ligne, "∞");
      ajouterCellule(ligne, "Inaccessible");
      ajouterCellule(ligne, "Non atteignable", "state state-muted");
    } else {
      const chemin = reconstruireChemin(
        destination, source, predecesseurs, sommets.length
      );
      ajouterCellule(ligne, destination);
      ajouterCellule(ligne, formaterNombre(distances.get(destination)));
      ajouterCellule(ligne, chemin ? chemin.join(" → ") : "Non disponible", "path");
      ajouterCellule(ligne, "Calculé", "state state-good");
    }
    resultsBody.appendChild(ligne);
  }

  statusBadge.textContent = cycleNegatif ? "Cycle négatif détecté" : "Calcul terminé";
  statusBadge.className = `status-badge ${cycleNegatif ? "status-warning" : "status-ok"}`;
  warningMessage.hidden = !cycleNegatif;
  warningMessage.textContent = cycleNegatif
    ? "Attention : un cycle de poids négatif accessible depuis la source a été détecté. Les distances des sommets affectés par ce cycle ne sont pas définies."
    : "";
  resultsSection.hidden = false;
}

function calculerEtAfficher() {
  hideMessages();
  try {
    const { sommets, aretes } = lireGraphe(graphInput.value);
    const sourceSaisie = sourceInput.value.trim();
    const source = sourceSaisie || sommets[0];
    const resultat = bellmanFord(sommets, aretes, source);
    afficherResultats(resultat, source);
  } catch (erreur) {
    errorMessage.textContent = erreur.message;
    errorMessage.hidden = false;
  }
}

// Charger un exemple au premier affichage.
graphInput.value = EXEMPLE;
sourceInput.value = "A";
