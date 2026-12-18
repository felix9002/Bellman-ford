# Bellman-Ford — Application web (HTML, CSS et JavaScript)

## Présentation
Cette application web implémente nativement l'algorithme de Bellman-Ford pour calculer les plus courts chemins depuis un sommet source dans un graphe orienté et pondéré. Elle accepte les poids négatifs et détecte les cycles de poids négatif accessibles depuis la source.

Aucune bibliothèque externe n'est utilisée pour l'algorithme.

## Fichiers
- `index.html` : structure de la page et interface.
- `style.css` : mise en forme et adaptation mobile.
- `script.js` : lecture du graphe, algorithme, détection des cycles et affichage.

## Lancement
Aucune installation n'est nécessaire.
1. Ouvrir `index.html` dans un navigateur récent (Chrome, Firefox, Edge, Safari).
2. Saisir les arêtes ou cliquer sur « Charger l'exemple ».
3. Saisir éventuellement un nœud source. Sans source, le premier sommet rencontré est choisi.
4. Cliquer sur « Calculer les plus courts chemins ».

## Format du graphe
Une ligne par arête, avec trois éléments séparés par des espaces ou tabulations :

```text
sommet_depart sommet_arrivee poids
```

Exemple :
```text
A B 4
A C 2
B C -3
B D 2
C D 3
D B 1
```

Les noms de sommets sont des chaînes de caractères. Les poids sont des nombres entiers ou décimaux, positifs, nuls ou négatifs. Les lignes vides et les commentaires commençant par `#` sont ignorés.

## Principe de Bellman-Ford
1. Toutes les distances sont initialisées à l'infini, sauf la source initialisée à zéro.
2. Toutes les arêtes sont relaxées au maximum V−1 fois.
3. Le calcul s'arrête plus tôt si aucune distance ne change.
4. Un passage supplémentaire vérifie si une distance peut encore diminuer : si oui, un cycle négatif accessible existe.
5. Les chemins sont reconstruits à l'aide des prédécesseurs.

Les sommets atteignables depuis un cycle négatif accessible sont signalés comme affectés : leur distance minimale n'est pas définie.

## Complexité
- Relaxations : O(V × E).
- Détection du cycle : O(E).
- Propagation des sommets affectés : O(V + E).
- Mémoire : O(V + E).

La complexité temporelle dominante est O(V × E), avec V le nombre de sommets et E le nombre d'arêtes.

## Cas particuliers gérés
- Graphe vide ou contenu incorrect.
- Poids non numérique ou non fini.
- Poids négatifs.
- Cycle négatif accessible depuis la source.
- Sommets non atteignables depuis la source.
- Source saisie absente du graphe : elle est traitée comme un sommet isolé.

**Limite du format demandé :** un sommet isolé qui n'apparaît dans aucune arête ne peut pas être découvert automatiquement dans le fichier. Il peut être ajouté comme source en le saisissant dans le champ correspondant.
