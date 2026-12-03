/* Langue : français ou anglais selon le navigateur, avec un bouton pour changer.
   Les textes restent écrits en français dans le code ; en anglais, ils sont traduits à l'affichage
   (texte de la page, attributs et texte dessiné sur les canevas). */
(() => {
'use strict';
let lang;
try { lang = localStorage.getItem('mj_lang'); } catch (e) {}
if (lang !== 'fr' && lang !== 'en') lang = /^fr\b/i.test(navigator.language || '') ? 'fr' : 'en';

const EN = {
// Accueil
'Mini-jeux': 'Mini Games',
'Vingt-six jeux rapides, seul, à deux ou contre des bots, rien à installer. Tes records restent enregistrés sur cet appareil.': 'Twenty-six quick games, solo, with a friend or against bots, nothing to install. Your best scores are saved on this device.',
'Les satisfaisants': 'Satisfying',
'pour se vider la tête': 'to clear your head',
'Façon .io': '.io style',
'des arènes géantes contre des bots': 'giant arenas against bots',
'À deux': 'Two players',
'sur le même écran. Morpion, Puissance 4 et Pendu ont aussi un mode à deux.': 'on the same screen. Tic-tac-toe, Four in a Row and Hangman also have a two-player mode.',
'Les classiques': 'Classics',
'pour battre tes records': 'to beat your best scores',
'← Accueil': '← Home',
'Pas encore joué': 'Not played yet',
'Mode libre': 'Free play',
'Facile': 'Easy', 'Normal': 'Normal', 'Difficile': 'Hard', 'Expert': 'Expert', 'Moyen': 'Medium', 'Difficulté': 'Difficulty',
'Record :': 'Best:', 'Record': 'Best', 'Jouer': 'Play', 'Rejouer': 'Play again', 'Reprendre': 'Resume', 'Pause.': 'Paused.',
'Nouvelle partie': 'New game', 'Score': 'Score', 'Coups': 'Moves', 'Niveau': 'Level', 'Temps': 'Time', 'Total': 'Total',
', nouveau record !': ', new best!', 'nouveau record !': 'new best!', 'Gagné !': 'You win!', 'Perdu': 'Lost', 'Victoire !': 'Victory!',
'Joueur 1': 'Player 1', 'Joueur 2': 'Player 2', 'Joueur': 'Player', 'J1': 'P1', 'J2': 'P2', 'Toi': 'You',
'Nuls': 'Draws', 'Gagnées': 'Won', 'Perdues': 'Lost', 'Match nul.': 'Draw.',
'victoire': 'win', 'victoires': 'wins', 'niveau': 'level', 'niveaux': 'levels',
// Duel de réflexes
'Sur téléphone, posez-le à plat entre vous deux. Au clavier : A pour le Joueur 1, L pour le Joueur 2.': 'On a phone, lay it flat between you. On a keyboard: A for Player 1, L for Player 2.',
'Duel de réflexes': 'Reflex Duel',
'Le premier qui touche au vert marque. Premier à 5.': 'First to tap on green scores. First to 5 wins.',
'Sur le même écran': 'On the same screen',
'Attends…': 'Wait…', 'Touche seulement au vert': 'Tap only on green', 'Touche !': 'Tap!', 'Point !': 'Point!',
"L'autre a touché trop tôt": 'The other player tapped too early', 'Plus rapide': 'Faster', 'Trop tôt !': 'Too early!', 'Trop lent': 'Too slow',
'Touchez pour une revanche': 'Tap for a rematch', 'Prêts ?': 'Ready?', 'Touchez pour lancer le duel': 'Tap to start the duel',
// Tir à la corde
'Tir à la corde': 'Tug of War',
'Tapotez le plus vite possible pour tirer la corde vers vous.': 'Tap as fast as you can to pull the rope your way.',
'Prêt': 'Ready', 'Tape !': 'Tap!', 'Le plus vite possible': 'As fast as you can', 'Touchez pour commencer': 'Tap to start',
// Pong
'Pong à deux': 'Two-player Pong',
'Une raquette chacun, premier à 7 points.': 'One paddle each, first to 7 points.',
'Premier à 7 points. Joueur 1 en haut (rouge), Joueur 2 en bas (bleu).': 'First to 7 points. Player 1 on top (red), Player 2 at the bottom (blue).',
'Sur téléphone, chacun glisse un doigt sur sa moitié. Au clavier : Q et D pour le haut, ← et → pour le bas.': 'On a phone, each player slides a finger on their half. On a keyboard: Q and D for the top, ← and → for the bottom.',
'Revanche': 'Rematch',
// Morpion
'Morpion': 'Tic-Tac-Toe',
"Aligne trois croix, contre l'ordi ou à deux.": 'Line up three crosses, against the computer or a friend.',
'Joueur 1 (croix) gagne !': 'Player 1 (crosses) wins!', 'Joueur 2 (ronds) gagne !': 'Player 2 (noughts) wins!',
'Bravo, tu as gagné !': 'Well done, you won!', "L'ordi gagne cette fois.": 'The computer wins this time.',
'Joueur 1, à toi (croix).': 'Player 1, your turn (crosses).', 'Joueur 2, à toi (ronds).': 'Player 2, your turn (noughts).',
"L'ordi réfléchit…": 'The computer is thinking…', 'À toi de jouer.': 'Your turn.',
'Joueur 1 commence avec les croix.': 'Player 1 starts with crosses.', 'Tu joues les croix. À toi de commencer.': 'You play crosses. You go first.',
'Case': 'Cell',
// Snake
'Mange les pommes sans te mordre la queue.': 'Eat the apples without biting your tail.',
'Mange les pommes, évite les murs et ta propre queue.': 'Eat the apples, avoid the walls and your own tail.',
'Flèches du clavier ou glisse ton doigt sur le plateau. Espace pour faire pause.': 'Arrow keys or swipe on the board. Space to pause.',
'Pommes': 'Apples', 'pomme': 'apple', 'pommes': 'apples', 'Perdu !': 'Game over!', '. Record :': '. Best:',
'Haut': 'Up', 'Bas': 'Down', 'Gauche': 'Left', 'Droite': 'Right',
// Memory
'Retrouve toutes les paires en un minimum de coups, de 6 à 12 paires.': 'Find all the pairs in as few moves as possible, 6 to 12 pairs.',
'Paires': 'Pairs', 'Carte': 'Card',
'Retourne deux cartes à la fois et retrouve les': 'Flip two cards at a time and find the', 'paires.': 'pairs.',
'Terminé en': 'Done in', 'coups': 'moves', 'coups.': 'moves.',
// 2048
"Fusionne les tuiles jusqu'à atteindre 2048.": 'Merge the tiles until you reach 2048.',
'Flèches du clavier ou glisse ton doigt. La partie est gardée si tu quittes.': 'Arrow keys or swipe. Your game is saved if you leave.',
'Tu as atteint 2048 ! Continue pour battre ton record.': 'You reached 2048! Keep going to beat your best.',
'Plus aucun coup possible. Score final :': 'No moves left. Final score:',
'Glisse les tuiles : deux tuiles identiques fusionnent.': 'Slide the tiles: two identical tiles merge.',
'Partie terminée. Lance-en une nouvelle !': 'Game over. Start a new one!',
"Partie reprise là où tu l'avais laissée.": 'Game resumed where you left off.',
// .io
'Bulle': 'Bubble', 'Gobe-tout': 'Gobbler', 'Tornade': 'Tornado', 'Brocoli': 'Broccoli', 'Pépite': 'Nugget', 'Ouragan': 'Hurricane',
'Biscotte': 'Biscuit', 'Comète': 'Comet', 'Moustache': 'Mustache', 'Patate': 'Potato',
'Cellules': 'Cells', 'Mange les cellules plus petites, fuis les plus grosses.': 'Eat smaller cells, flee bigger ones.',
'Record : masse': 'Best: mass',
'Dirige ta cellule bleue. Mange les points et les cellules plus petites que toi. Fuis les plus grosses !': 'Steer your blue cell. Eat the dots and the cells smaller than you. Flee the bigger ones!',
'Souris : ta cellule suit le pointeur. Téléphone : garde le doigt posé et glisse. Clavier : flèches.': 'Mouse: your cell follows the pointer. Phone: keep your finger down and slide. Keyboard: arrow keys.',
'Masse': 'Mass', 't’a mangé ! Masse max :': 'ate you! Max mass:',
'Serpents': 'Serpents', 'Grandis dans l’arène et fais foncer les autres dans ton corps.': 'Grow in the arena and make the others crash into your body.',
'Record : longueur': 'Best: length',
'Ton serpent suit ton doigt ou ta souris. Mange les points pour grandir. Si ta tête touche un autre serpent, c’est perdu.': 'Your snake follows your finger or mouse. Eat the dots to grow. If your head touches another snake, you lose.',
'Turbo : maintiens le bouton, le clic de la souris ou Espace. Il te fait perdre un peu de longueur.': 'Boost: hold the button, the mouse button or Space. It costs you a little length.',
'Turbo (maintenir)': 'Boost (hold)', 'Longueur': 'Length', 'Boum ! Longueur max :': 'Boom! Max length:',
'Territoire': 'Territory', 'Sors de ta zone, trace une boucle et capture la carte.': 'Leave your zone, draw a loop and capture the map.',
'% de la carte': '% of the map',
'Sors de ta zone en laissant une trace, puis reviens pour capturer tout ce que tu as entouré. Si quelqu’un touche ta trace, tu perds !': 'Leave your zone with a trail, then come back to capture everything you surrounded. If someone touches your trail, you lose!',
'Flèches, glisser du doigt, ou touche le côté de l’écran où tu veux aller.': 'Arrow keys, swipe, or tap the side of the screen you want to go to.',
'Trace coupée ! Tu as eu jusqu’à': 'Trail cut! You reached', '% de la carte. Record :': '% of the map. Best:',
'Trou gourmand': 'Hungry Hole', 'Avale la ville et grossis plus vite que les autres trous en 2 minutes.': 'Swallow the city and grow faster than the other holes in 2 minutes.',
'Record : taille': 'Best: size',
'Tu es un trou. Passe sous les objets plus petits que toi pour les avaler et grossir. Avale aussi les trous plus petits, mais méfie-toi des plus gros !': 'You are a hole. Slide under objects smaller than you to swallow them and grow. Swallow smaller holes too, but watch out for bigger ones!',
'Souris : le trou suit le pointeur. Téléphone : garde le doigt posé et glisse. Clavier : flèches.': 'Mouse: the hole follows the pointer. Phone: keep your finger down and slide. Keyboard: arrow keys.',
'Taille': 'Size', 'Temps écoulé ! Tu finis': "Time's up! You finish", 'avec une taille de': 'with a size of', 't’a avalé ! Taille :': 'swallowed you! Size:', 'Record :': 'Best:',
// Démineur
'Démineur': 'Minesweeper', 'Ouvre toutes les cases sans tomber sur une mine.': 'Open every cell without hitting a mine.',
'Creuser': 'Dig', 'Drapeau': 'Flag', 'Clic droit (ou mode Drapeau) pour marquer une mine.': 'Right-click (or Flag mode) to mark a mine.',
'Mines': 'Mines', 'Boum ! Tu es tombé sur une mine.': 'Boom! You hit a mine.', 'Gagné en': 'Won in',
'Le premier coup ne tombe jamais sur une mine.': 'The first click never hits a mine.',
// Puissance 4
'Puissance 4': 'Four in a Row', "Aligne quatre jetons, contre l'ordi ou à deux.": 'Line up four discs, against the computer or a friend.',
'Colonne': 'Column', 'Joueur 1 (rouge) gagne !': 'Player 1 (red) wins!', 'Joueur 2 (jaune) gagne !': 'Player 2 (yellow) wins!',
'Grille pleine : match nul.': 'Board full: draw.', 'Bravo, quatre alignés !': 'Well done, four in a row!', "L'ordi a aligné ses quatre jetons.": 'The computer lined up its four discs.',
'Joueur 1 (rouge), à toi.': 'Player 1 (red), your turn.', 'Joueur 2 (jaune), à toi.': 'Player 2 (yellow), your turn.',
'À toi : touche une colonne.': 'Your turn: tap a column.', 'Joueur 1 (rouge) commence. Touche une colonne.': 'Player 1 (red) starts. Tap a column.',
'Tu as les jetons rouges. Touche une colonne.': 'You have the red discs. Tap a column.',
// Pendu
'Pendu': 'Hangman', 'Devine le mot lettre par lettre, seul ou à deux.': 'Guess the word letter by letter, solo or with a friend.',
'mot trouvé': 'word found', 'mots trouvés': 'words found',
'Animaux': 'Animals', 'Fruits et légumes': 'Fruit and vegetables', 'Métiers': 'Jobs', 'Pays': 'Countries', 'Objets': 'Objects', 'Sports': 'Sports',
'Solo': 'Solo', 'Joueur 1, écris un mot secret. Joueur 2, ne regarde pas !': "Player 1, type a secret word. Player 2, don't look!",
'Valider le mot': 'Confirm word', 'Nouveau mot': 'New word', 'Trouvés': 'Found', 'Ratés': 'Missed', 'Série': 'Streak',
'Bravo, tu as trouvé': 'Well done, you found', 'Perdu, le mot était': 'You lost, the word was', 'Catégorie secrète': 'Secret category',
'Joueur 2, choisis une lettre.': 'Player 2, pick a letter.', 'Choisis une lettre.': 'Pick a letter.', 'Catégorie :': 'Category:',
'Il faut un mot d’au moins 3 lettres.': 'The word needs at least 3 letters.', 'Mot choisi par Joueur 1': 'Word chosen by Player 1',
'lettres': 'letters', 'erreurs possibles.': 'mistakes left.', 'erreur possible.': 'mistake left.', 'Bravo, tu as trouvé': 'Well done, you found',
// Simon
'Simon': 'Simon', "Répète la suite de couleurs qui s'allonge.": 'Repeat the growing sequence of colours.',
'Record : niveau': 'Best: level', 'Regarde la suite, puis répète-la. Le son aide !': 'Watch the sequence, then repeat it. Sound helps!',
'Regarde bien…': 'Watch closely…', 'À toi ! Répète la suite.': 'Your turn! Repeat the sequence.', 'Raté ! Tu as réussi': 'Missed! You completed',
'Bien joué !': 'Well played!', 'Vert': 'Green', 'Rouge': 'Red', 'Jaune': 'Yellow', 'Bleu': 'Blue',
// Casse-briques
'Casse-briques': 'Brick Breaker', 'Renvoie la balle et casse tous les murs.': 'Bounce the ball back and break every wall.',
'Le mur': 'The wall', 'La pyramide': 'The pyramid', 'Le damier': 'The checkerboard', 'Le diamant': 'The diamond', 'Le cœur': 'The heart',
'La forteresse': 'The fortress', 'Les envahisseurs': 'The invaders', 'Les colonnes': 'The columns', 'Le sablier': 'The hourglass', 'Les vagues': 'The waves',
'Niveau surprise': 'Surprise level',
'10 murs différents, puis des niveaux surprises. Les briques à reflet demandent deux coups, les grises sont incassables.': '10 different walls, then surprise levels. Shiny bricks take two hits, grey ones are unbreakable.',
'Bouge la souris ou ton doigt (ou ← →) pour diriger la raquette. Touche ou Espace pour lancer la balle.': 'Move the mouse or your finger (or ← →) to steer the paddle. Tap or Space to launch the ball.',
'Balles': 'Balls', 'Partie finie :': 'Game over:', 'points. Record :': 'points. Best:', 'Touche pour lancer': 'Tap to launch',
// Oiseau
'Oiseau volant': 'Flappy Flight', 'Tape pour voler entre les tuyaux.': 'Tap to fly between the pipes.',
"Touche l'écran ou Espace pour battre des ailes.": 'Tap the screen or press Space to flap.', 'Aïe !': 'Ouch!',
'tuyau': 'pipe', 'tuyaux': 'pipes', 'tuyau passé': 'pipe passed', 'tuyaux passés': 'pipes passed',
// Taquin
'Taquin': 'Sliding Puzzle', "Remets les tuiles dans l'ordre, sur 3×3, 4×4 ou 5×5.": 'Put the tiles back in order, on 3×3, 4×4 or 5×5.',
'Mélanger': 'Shuffle', 'Touche une tuile de la même ligne ou colonne que la case vide, ou utilise les flèches.': 'Tap a tile in the same row or column as the empty space, or use the arrow keys.',
'Résolu en': 'Solved in', 'Les tuiles bien placées deviennent vertes.': 'Tiles in the right place turn green.',
// Réflexes
'Réflexes': 'Reflexes', "Touche dès que l'écran passe au vert.": 'Tap as soon as the screen turns green.', 'Prêt ?': 'Ready?',
'Touche pour commencer une série de 5 essais.': 'Tap to start a set of 5 tries.',
'Attends que le rouge passe au vert, puis touche le plus vite possible. Espace marche aussi.': 'Wait for red to turn green, then tap as fast as you can. Space works too.',
'Essai': 'Try', 'Moyenne': 'Average', 'Pas encore !': 'Not yet!', 'Touche pour réessayer.': 'Tap to try again.',
'Série finie ! Moyenne :': 'Set done! Average:', 'ms. Touche pour rejouer.': 'ms. Tap to play again.', "Touche pour l'essai suivant (": 'Tap for the next try (',
// Quiz
'Quiz': 'Quiz', '10 questions de culture générale.': '10 general knowledge questions.',
"Quelle est la capitale de l'Australie ?": 'What is the capital of Australia?',
'Combien de côtés a un hexagone ?': 'How many sides does a hexagon have?',
'Quelle planète est la plus proche du Soleil ?': 'Which planet is closest to the Sun?', 'Mercure': 'Mercury', 'Vénus': 'Venus', 'La Terre': 'Earth',
'Qui a peint La Joconde ?': 'Who painted the Mona Lisa?', 'Léonard de Vinci': 'Leonardo da Vinci', 'Michel-Ange': 'Michelangelo', 'Raphaël': 'Raphael',
'Quel est le plus grand océan du monde ?': "What is the world's largest ocean?", 'Le Pacifique': 'The Pacific', "L'Atlantique": 'The Atlantic', "L'océan Indien": 'The Indian Ocean', "L'Arctique": 'The Arctic',
"Combien de joueurs d'une équipe de football sont sur le terrain ?": 'How many players from one football team are on the pitch?',
'Quel gaz les plantes absorbent-elles pour la photosynthèse ?': 'Which gas do plants absorb for photosynthesis?',
'Le dioxyde de carbone': 'Carbon dioxide', "L'oxygène": 'Oxygen', "L'azote": 'Nitrogen', "L'hélium": 'Helium',
'En quelle année a eu lieu la prise de la Bastille ?': 'In which year was the Bastille stormed?',
"Quel est le symbole chimique de l'or ?": 'What is the chemical symbol for gold?',
'Quelle langue parle-t-on principalement au Brésil ?': 'What language is mainly spoken in Brazil?',
'Le portugais': 'Portuguese', "L'espagnol": 'Spanish', "L'anglais": 'English', 'Le français': 'French',
'Quel est le plus long fleuve de France ?': 'What is the longest river in France?', 'La Loire': 'The Loire', 'La Seine': 'The Seine', 'Le Rhône': 'The Rhône', 'La Garonne': 'The Garonne',
'Qui a écrit « Les Misérables » ?': 'Who wrote "Les Misérables"?',
'Quelle est la plus haute montagne du monde ?': "What is the world's highest mountain?", "L'Everest": 'Everest', 'Le K2': 'K2', 'Le mont Blanc': 'Mont Blanc', 'Le Kilimandjaro': 'Kilimanjaro',
'Combien y a-t-il de minutes dans une journée ?': 'How many minutes are there in a day?',
'Quel est le plus grand animal du monde ?': "What is the world's largest animal?", 'La baleine bleue': 'The blue whale', "L'éléphant d'Afrique": 'The African elephant', 'Le cachalot': 'The sperm whale', 'Le requin-baleine': 'The whale shark',
'Quelle est la capitale du Canada ?': 'What is the capital of Canada?', 'Montréal': 'Montreal',
'Dans quel pays se trouve le Machu Picchu ?': 'In which country is Machu Picchu?', 'Le Pérou': 'Peru', 'La Bolivie': 'Bolivia', 'Le Chili': 'Chile', 'Le Mexique': 'Mexico',
'Combien de touches blanches a un piano standard ?': 'How many white keys does a standard piano have?',
'Quel est le plus long os du corps humain ?': 'What is the longest bone in the human body?', 'Le fémur': 'The femur', 'Le tibia': 'The tibia', "L'humérus": 'The humerus', 'Le radius': 'The radius',
'Quelle est la monnaie du Japon ?': 'What is the currency of Japan?', 'Le yen': 'The yen', 'Le won': 'The won', 'Le yuan': 'The yuan', 'Le baht': 'The baht',
'Qui a composé « La Flûte enchantée » ?': 'Who composed "The Magic Flute"?',
'Quelle est la vitesse de la lumière, environ ?': 'Roughly, what is the speed of light?', '3 millions de km/s': '3 million km/s',
"Combien d'étoiles compte le drapeau de l'Union européenne ?": 'How many stars are on the flag of the European Union?',
"Quel pays a la forme d'une botte ?": 'Which country is shaped like a boot?', "L'Italie": 'Italy', 'La Grèce': 'Greece', "L'Espagne": 'Spain', 'La Croatie': 'Croatia',
'Quel est le plus petit pays du monde ?': "What is the world's smallest country?", 'Le Vatican': 'Vatican City', 'Saint-Marin': 'San Marino', 'Le Liechtenstein': 'Liechtenstein',
'Quelle planète surnomme-t-on la planète rouge ?': 'Which planet is nicknamed the red planet?', 'Saturne': 'Saturn',
"En quelle année l'homme a-t-il marché sur la Lune pour la première fois ?": 'In which year did humans first walk on the Moon?',
'Que mange principalement le panda géant ?': 'What does the giant panda mainly eat?', 'Du bambou': 'Bamboo', "De l'eucalyptus": 'Eucalyptus', 'Du riz': 'Rice', 'Des baies': 'Berries',
'Combien de cordes a une guitare classique ?': 'How many strings does a classical guitar have?',
"Dans quelle ville se trouve le siège de l'ONU ?": 'In which city is the UN headquarters?', 'Genève': 'Geneva', 'Bruxelles': 'Brussels',
'Quel est le plus grand désert chaud du monde ?': "What is the world's largest hot desert?", 'Le Sahara': 'The Sahara', 'Le Gobi': 'The Gobi', 'Le Kalahari': 'The Kalahari', "L'Atacama": 'The Atacama',
"Combien d'os compte le squelette d'un adulte ?": 'How many bones are in an adult skeleton?',
'Qui a formulé la théorie de la relativité ?': 'Who formulated the theory of relativity?',
'Quelle est la ville fédérale (capitale) de la Suisse ?': 'What is the federal city (capital) of Switzerland?', 'Berne': 'Bern',
'Quel métal est liquide à température ambiante ?': 'Which metal is liquid at room temperature?', 'Le mercure': 'Mercury', 'Le plomb': 'Lead', "L'étain": 'Tin', 'Le zinc': 'Zinc',
'Combien de pattes a une araignée ?': 'How many legs does a spider have?',
'Dans quel sport utilise-t-on un volant ?': 'In which sport do you use a shuttlecock?', 'Le badminton': 'Badminton', 'Le tennis': 'Tennis', 'Le squash': 'Squash', 'Le tennis de table': 'Table tennis',
'Qui a écrit « Le Petit Prince » ?': 'Who wrote "The Little Prince"?',
'Quelle mer borde Marseille ?': 'Which sea borders Marseille?', 'La Méditerranée': 'The Mediterranean', 'La Manche': 'The English Channel', 'La mer du Nord': 'The North Sea', 'La mer Baltique': 'The Baltic Sea',
'Combien de temps met la Terre pour faire le tour du Soleil ?': 'How long does the Earth take to go around the Sun?',
'Environ 365 jours': 'About 365 days', 'Environ 30 jours': 'About 30 days', '24 heures': '24 hours', 'Environ 100 jours': 'About 100 days',
'Question suivante': 'Next question', 'Question': 'Question', 'Bonne réponse !': 'Correct!', 'Raté, la réponse était :': 'Wrong, the answer was:', 'Score final :': 'Final score:',
// Mot du jour
'Mot du jour': 'Word of the Day', 'Trouve le mot de 5 lettres en 6 essais.': 'Find the 5-letter word in 6 tries.', 'Mot bonus': 'Bonus word', 'Entrée': 'Enter', 'Effacer': 'Delete',
'Génial !': 'Genius!', 'Magnifique !': 'Magnificent!', 'Bravo !': 'Well done!', 'Pas mal !': 'Not bad!', 'Ouf, de justesse !': 'Phew, just in time!',
'Le mot était': 'The word was', 'Dommage, le mot était': 'Too bad, the word was', 'Reviens demain, ou essaie un mot bonus.': 'Come back tomorrow, or try a bonus word.',
'Il faut 5 lettres.': 'You need 5 letters.', 'Tu as déjà joué le mot du jour. Essaie un mot bonus !': "You've already played today's word. Try a bonus word!",
'Partie du jour reprise.': "Today's game resumed.", 'Vert : bonne place. Jaune : lettre mal placée. Gris : absente.': 'Green: right spot. Yellow: wrong spot. Grey: not in the word.',
'Un mot au hasard, autant que tu veux.': 'A random word, as many as you like.',
// Papier bulle
'Papier bulle': 'Bubble Wrap', 'Des feuilles en forme de cœur, d’étoile, de ruche… Éclate tout, niveau après niveau.': 'Sheets shaped like hearts, stars, honeycombs… Pop them all, level after level.',
'Première feuille': 'First sheet', 'Cœur': 'Heart', 'Coffre': 'Chest', 'Losange': 'Diamond', 'Ruche': 'Hive', 'Étoile': 'Star', 'Sourire': 'Smile',
'Flèche': 'Arrow', 'Damier': 'Checkerboard', 'Réaction en chaîne': 'Chain reaction', 'Sablier': 'Hourglass', 'Cœur blindé': 'Armoured heart',
'Fleur': 'Flower', 'Cible': 'Target', 'Château': 'Castle', 'Motif': 'Pattern', 'Mosaïque': 'Mosaic', 'Vitrail': 'Stained glass', 'Tapis': 'Rug',
'Constellation': 'Constellation', 'Kaléidoscope': 'Kaleidoscope',
'Touche ou glisse sur les bulles. Les foncées résistent, les dorées font éclater leurs voisines.': 'Tap or swipe over the bubbles. Dark ones resist, golden ones pop their neighbours.',
'Recommencer le niveau': 'Restart level', 'Bulles': 'Bubbles', 'bulle': 'bubble', 'bulles': 'bubbles',
'Touche ou glisse sur les bulles pour les éclater.': 'Tap or swipe over the bubbles to pop them.',
'Les foncées résistent, les dorées font éclater leurs voisines.': 'Dark ones resist, golden ones pop their neighbours.',
'terminé ! Le suivant arrive…': 'complete! Next one coming…', 'Niveau précédent': 'Previous level', 'Niveau suivant': 'Next level',
// Tri
'Tri des couleurs': 'Colour Sort', 'Verse les couleurs pour que chaque tube n’en contienne qu’une.': 'Pour the colours so each tube holds only one.',
'Annuler': 'Undo', 'Recommencer': 'Restart', 'Tube': 'Tube', 'Bravo, tout est trié en': 'Well done, all sorted in', 'coups !': 'moves!',
'Touche un tube, puis un autre pour verser la couleur du dessus.': 'Tap a tube, then another to pour the top colour.',
'Nouveau : des tubes plus hauts, 5 couches chacun !': 'New: taller tubes, 5 layers each!', 'couleurs à trier.': 'colours to sort.', 'Niveau': 'Level',
// Tour
'Tour à empiler': 'Stack Tower', 'Pose chaque bloc pile sur le précédent. Le parfait fait tinter.': 'Drop each block right on top of the last one. Perfect drops chime.',
'étage': 'floor', 'étages': 'floors', 'Étages': 'Floors',
'Touche au bon moment pour poser le bloc. Un placement parfait fait grandir la tour.': 'Tap at the right moment to drop the block. A perfect drop makes the tower grow.',
'Touche l’écran ou appuie sur Espace.': 'Tap the screen or press Space.', 'Ta tour fait': 'Your tower is', 'Parfait ×': 'Perfect ×',
// Cercle
'Balle dans le cercle': 'Ball in a Circle', 'Chaque rebond joue une note. Regarde la balle grossir, ou les balles se multiplier.': 'Every bounce plays a note. Watch the ball grow, or the balls multiply.',
'Grossir': 'Grow', 'Évasion': 'Escape', 'Rebonds': 'Bounces', 'Évasions': 'Escapes',
'Chaque rebond fait grossir la balle. Touche le cercle pour en ajouter une.': 'Every bounce makes the ball grow. Tap the circle to add one.',
"Les balles qui s'échappent par l'ouverture se dédoublent. Touche le cercle pour en ajouter.": 'Balls that escape through the gap split in two. Tap the circle to add more.',
'Rempli en': 'Filled in', 'rebonds !': 'bounces!',
// Sable
'Bac à sable': 'Sandbox', 'Fais couler du sable coloré et regarde-le s’empiler.': 'Pour coloured sand and watch it pile up.',
'Arc-en-ciel': 'Rainbow', 'Sable': 'Sand', 'Rose': 'Pink', 'Blanc': 'White', 'Gomme': 'Eraser', 'Vider': 'Clear',
'Maintiens le doigt ou la souris sur le bac pour verser.': 'Hold your finger or mouse on the box to pour.', 'Grains': 'Grains',
// Divers
'atteint': 'reached', 'balles': 'balls', 'gagne': 'wins', ' à ': ' – ', 'victoire sur': 'win out of', 'victoires sur': 'wins out of',
'Langue': 'Language', 'Changer de langue': 'Change language'
};

const DICT = lang === 'en' ? EN : null;
const keys = DICT ? Object.keys(DICT).filter(k => k.length >= 3 && /[a-zà-ÿ’' ]/.test(k)).sort((a, b) => b.length - a.length) : [];
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const RX = keys.length ? new RegExp(keys.map(k => (/^\p{L}/u.test(k) ? '(?<!\\p{L})' : '') + esc(k) + (/\p{L}$/u.test(k) ? '(?!\\p{L})' : '')).join('|'), 'gu') : null;
const cache = new Map();
function tr(s) {
  if (!DICT || typeof s !== 'string' || !s) return s;
  const hit = cache.get(s); if (hit !== undefined) return hit;
  const t = s.trim(); let out;
  if (DICT[s] !== undefined) out = DICT[s];
  else if (DICT[t] !== undefined) out = s.replace(t, DICT[t]);
  else if (RX && /[A-Za-zÀ-ÿ]/.test(s)) out = s.replace(RX, m => DICT[m]);
  else out = s;
  if (cache.size > 5000) cache.clear();
  cache.set(s, out); return out;
}
window.I18N = { lang, tr, set(l) { try { localStorage.setItem('mj_lang', l); } catch (e) {} location.reload(); } };
document.documentElement.lang = lang;
if (!DICT) return;

// Canevas
const C2 = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
if (C2) for (const f of ['fillText', 'strokeText', 'measureText']) { const o = C2[f]; C2[f] = function (t, ...a) { return o.call(this, tr(String(t)), ...a); }; }
// Page
const done = new WeakMap(), ATTR = ['aria-label', 'title', 'placeholder'];
function node(n) {
  if (n.nodeType === 3) { const pn = n.parentNode; if (!pn || pn.nodeName === 'SCRIPT' || pn.nodeName === 'STYLE' || done.get(n) === n.data) return; const v = tr(n.data); if (v !== n.data) n.data = v; done.set(n, n.data); return; }
  if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') return;
  for (const a of ATTR) { const v = n.getAttribute(a); if (v) { const t = tr(v); if (t !== v) n.setAttribute(a, t); } }
  for (let c = n.firstChild; c; c = c.nextSibling) node(c);
}
const run = () => {
  document.title = tr(document.title); node(document.body);
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') node(m.target); else if (m.type === 'attributes') node(m.target); else m.addedNodes.forEach(node); } })
    .observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR });
};
if (document.body) run(); else document.addEventListener('DOMContentLoaded', run);
})();
