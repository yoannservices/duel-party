# Duels à 2 – Tête-à-tête

(ancien nom : Duel Party)

13 mini-duels qui s'enchaînent, à **deux sur le même clavier**. Aucune installation : ça se joue dans le navigateur.

**▶ Jouer : https://yoannservices.github.io/duel-party/**

## Touches

| | Bouger | Action |
|---|---|---|
| **Joueur 1** | `Z` `Q` `S` `D` | `E` |
| **Joueur 2** | `←` `↑` `↓` `→` | `Entrée` (ou `Maj` droite, ou `0` du pavé numérique) |

Les touches sont lues par leur **position** sur le clavier : ça marche en AZERTY (ZQSD) comme en QWERTY (WASD).
`Échap` / `P` : pause · `M` : son · `F` : plein écran.

## Comment ça marche

- Les duels sont tirés au hasard, sans répétition tant que tous ne sont pas passés.
- Chaque manche donne 1 point. **Toutes les 4 manches, la manche est double (×2)** pour garder le suspense.
- Le premier à 5 / 10 / 15 / 20 points gagne (ou « sans limite »). Réglable dans le menu.
- « Choisir un duel » permet de s'entraîner sur un duel précis.

## Les 13 duels

| Duel | Principe |
|---|---|
| 🔫 Arène | Tirs qui rebondissent, bonus (triple tir, bouclier, vitesse, soin), tempête qui rétrécit l'arène |
| 🥋 Sumo | Pousser l'autre hors de la plateforme qui rétrécit, parfois sur glace |
| 🪙 Chasse aux pièces | Pièces, pièce dorée ×5, mines rebondissantes, mort subite en cas d'égalité |
| 💣 Patate chaude | Bombe à retardement à refiler en touchant l'adversaire |
| 🏃 Sprint d'obstacles | Course en écran partagé : sauter, glisser, tremplins turbo |
| 🏒 Air hockey | Premier à 5 buts, smash, but en or |
| 🤠 Duel de cowboys | Réflexes : ne tire pas avant le signal (corbeau pour te piéger) |
| 🏍️ Tron | Motos lumineuses, murs de lumière, turbo |
| 👑 Roi de la colline | Zone qui bouge, bumpers, poussées |
| ☄️ Pluie de météores | Météores, lasers, scies, boucliers : dernier survivant |
| 🎨 Guerre de peinture | Peindre le plus de sol, bombe de peinture |
| 👟 Saute-tête | Plateformes, sauter sur la tête de l'autre, étoile d'invincibilité |
| 🌀 Labyrinthe | Course vers la sortie équidistante, 2 murs cassables |

## Technique

HTML5 Canvas + JavaScript pur, sans dépendance ni image : tout est dessiné par le code et les sons sont synthétisés (Web Audio). Les scores de victoires sont gardés dans le `localStorage` du navigateur.

```
index.html      page du jeu
style.css       mise en page
js/core.js      moteur : entrées, sons, musique, menus, enchaînement des manches
js/games1.js    Arène, Sumo, Pièces, Patate chaude
js/games2.js    Sprint, Air hockey, Cowboys, Tron
js/games3.js    Colline, Météores, Peinture, Saute-tête, Labyrinthe
```

Pour ajouter un duel : `DP.reg({ id, name, icon, desc, move, act, create(ctx) { return { update(dt) {}, draw(g) {} } } })`, puis `ctx.finish(0 | 1 | -1, 'message')` quand il y a un gagnant.

**Direction artistique** (passe 2, 2026-12-02) : table de jeu de club, le soir. Feutre vert sombre, bois noyer, filet laiton fin, titres en Georgia. Joueurs : pions de bois tournés sans yeux (J1 rouge brique, J2 bleu nuit). Choix des duels : 13 jetons sombres à icône au trait laiton. Accueil sobre, sans rideaux ni rayures ; pause sobre. Polices : système (Georgia pour les titres, Trebuchet MS / Segoe UI sinon), 14 px minimum pour l'interface. Les règles des duels ne sont pas modifiées.

Pour lancer en local : ouvrir `index.html`, ou depuis `web/` `npx --yes http-server . -p 5180 -c-1 -o` puis http://localhost:5180/loisirs/duels-2-joueurs-tete-a-tete/.
