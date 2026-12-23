/* ==========================================================================
   CRUSH, BABY! — L'EXPOSITION VIRTUELLE
   Tout le contenu de l'exposition vit ici. La mise en page (expo.css) et le
   comportement (expo.js) n'ont jamais besoin d'être modifiés pour ajouter une œuvre.

   UNE SALLE = une liste de modules, dans l'ordre voulu, en nombre libre.
   Types de modules :
     'fragment'     court texte littéraire            { texte, place?, taille? }
     'mur'          mur de texte littéraire (long)    { titre?, texte: [paragraphes], place? }
     'oeuvre'       image + cartel                    { src, alt, cartel, place?, format? }
     'plein-ecran'  œuvre plein écran (image/vidéo)   { src, alt, video?, cartel? }
     'images'       diptyque / triptyque              { images: [{src, alt}], cartel? }
     'projection'   vidéo                             { src | embed, poster?, cartel? }
     'ecoute'       poste d'écoute                    { sc (slug SoundCloud) | src (fichier), transcription?, cartel }
     'paysage'      paysage sonore (en boucle quand on est dans la salle) { src, volume?, cartel? }
     'installation' œuvre interactive                 { url (ouverte dans un cadre) , cartel }
     'commentaire'  parole de l'artiste               { texte: [paragraphes] }
     'silence'      espace vide                       { hauteur?: 'court'|'moyen'|'long', texte? }

   Œuvre pas encore fournie : ajouter  aVenir: true  (et une ligne "prevu").
   Elle n'apparaît PAS au public. Pour voir les emplacements : ajouter ?apercu à l'adresse.

   Cartel : { titre, artiste, medium, annee, duree, texte }  (tous facultatifs)

   "place" : 'gauche' | 'droite' | 'centre' | 'decale'  — la composition de chaque salle.
   "theme" d'une salle : 'rose' | 'blanc' | 'nuit' | 'chair'
   "ambiance" : fond sonore de la salle. { genere: {...} } = ton de salle discret généré
   dans le navigateur, en attendant un vrai fichier : { src: 'medias/salle-1.mp3' }.
   ========================================================================== */
window.EXPO = {
  titre: 'CRUSH, BABY!',
  sousTitre: 'Une étude sentimentale des désordres humains.',
  signature: 'Exposition virtuelle par Madama Bitterfly.',

  entree: [
    'Il est question ici de désir.',
    'Des corps que l’on désire.\nDes êtres que l’on invente.\nDes histoires dont on ne guérit pas toujours.',
    'Venez avec vos désordres.',
  ],

  /* VERNISSAGE — date au format AAAA-MM-JJTHH:MM (heure de Paris). Vide = pas de date affichée.
     verrou: true = avant la date, l'entrée affiche le compte à rebours au lieu du bouton.  */
  vernissage: {
    date: '',
    lieu: 'En ligne',
    verrou: false,
    invitation: 'Madama Bitterfly a le plaisir de vous convier au vernissage de son exposition virtuelle.',
    introduction: [
      'CRUSH, BABY! est une étude sentimentale des désordres humains. Après l’essai et les archives sonores, le projet devient une exposition : six salles, six états du désir, traversés par des fragments littéraires, des voix, des images et des œuvres interactives.',
      'On y entre seul, de préférence la nuit, avec un casque.',
      'Après le vernissage, l’exposition reste ouverte, comme une œuvre numérique permanente.',
    ],
  },

  /* LIVRE D'OR — les messages ne sont jamais publiés automatiquement.
     envoi : adresse d'un service de formulaire (ex. Formspree) qui vous transmet les messages.
     Vide = le formulaire reste fermé.
     messages : ceux que vous avez relus et acceptés, ajoutés ici à la main.  */
  livreDor: {
    envoi: '',
    avertissement: 'Les messages laissés dans le livre d’or peuvent être publiés dans l’exposition, après relecture par l’artiste. N’y écrivez rien qui permette de vous identifier si vous ne le souhaitez pas.',
    messages: [
      // { nom: 'Anonyme', date: '2027-02-14', texte: '…' },
    ],
  },

  salles: [
    /* ------------------------------------------------------------------ I */
    {
      n: 'I', slug: 'le-desir', titre: 'Le désir', sousTitre: 'Le miroir',
      themes: ['Projection', 'Fantasme', 'Attraction', 'Identité'],
      theme: 'rose',
      ouverture: 'On devient quelqu’un d’autre dans l’attente de quelqu’un.',
      ambiance: { genere: { note: 110, souffle: 0.10, filtre: 900 } },
      modules: [
        { type: 'silence', hauteur: 'moyen' },
        { type: 'fragment', place: 'droite', taille: 'grand',
          texte: 'Nous ne désirons pas seulement quelqu’un. Nous désirons ce que cette personne rend imaginable.',
          cartel: { titre: 'Le crush, cette délicieuse perturbation', artiste: 'Madama Bitterfly', medium: 'Fragment littéraire — extrait de l’essai Anatomie du désir contemporain' } },
        { type: 'mur', place: 'gauche', titre: 'A crush is a mirror',
          texte: [
            'Nous désirons l’artiste pour sa liberté.\nL’inaccessible pour son indépendance.\nL’extravagant pour son insolence.\nL’inconnu pour sa capacité à nous réinventer.',
            'Le crush devient alors un miroir psychique dans lequel se reflètent nos aspirations, nos contradictions et nos frustrations.',
          ],
          cartel: { titre: 'A crush is a mirror', artiste: 'Madama Bitterfly', medium: 'Mur de texte — extrait de l’essai Anatomie du désir contemporain' } },
        { type: 'installation', aVenir: true, prevu: 'Œuvre interactive : A Crush Is a Mirror — tirage introspectif en trois cartes.',
          cartel: { titre: 'A Crush Is a Mirror', artiste: 'Madama Bitterfly', medium: 'Œuvre interactive' } },
        { type: 'oeuvre', aVenir: true, place: 'droite', prevu: 'Photographie ou œuvre visuelle originale.' },
        { type: 'fragment', place: 'decale',
          texte: 'Le crush est peut-être moins une rencontre avec l’autre qu’une rencontre avec une version inexplorée de soi-même.' },
        { type: 'silence', hauteur: 'court' },
      ],
    },

    /* ----------------------------------------------------------------- II */
    {
      n: 'II', slug: 'l-obsession', titre: 'L’obsession', sousTitre: 'La maladie du désir',
      themes: ['Attente', 'Incertitude', 'Fixation', 'Dépendance affective'],
      theme: 'blanc',
      ouverture: 'Il ne répondait pas.\nC’était devenu une occupation.\nOn appelait cela le désir.',
      ambiance: { genere: { note: 146.8, souffle: 0.06, filtre: 2400 } },
      modules: [
        { type: 'silence', hauteur: 'long', texte: '…' },
        { type: 'fragment', place: 'gauche', taille: 'grand',
          texte: 'Un message sans réponse.\nUn regard dont on ignore la signification.\nUne invitation qui n’arrive jamais.' },
        { type: 'fragment', place: 'droite', texte: 'Nous interprétons. Nous anticipons. Nous imaginons.' },
        { type: 'installation', aVenir: true, prevu: 'Installation : un téléphone qui sonne, du silence, des voix fragmentées.',
          cartel: { titre: 'La maladie du désir', artiste: 'Madama Bitterfly', medium: 'Installation sonore et fragment littéraire' } },
        { type: 'mur', place: 'centre',
          texte: [
            'L’alternance entre attention et absence peut renforcer notre attachement. Le plaisir des retrouvailles devient proportionnel à l’inconfort de l’attente.',
            'Nous ne sommes alors plus seulement attachés à une personne, mais au soulagement qu’elle nous procure lorsqu’elle revient.',
          ],
          cartel: { titre: 'Toxic crush, sweet poison', artiste: 'Madama Bitterfly', medium: 'Mur de texte — extrait de l’essai Anatomie du désir contemporain' } },
        { type: 'ecoute', place: 'droite', sc: 'un-vol-pour-un-crush-crush',
          cartel: { titre: 'Un vol pour un crush', artiste: 'Madama Bitterfly', medium: 'Épisode du podcast CRUSH, BABY! — texte de Madama Bitterfly retravaillé avec l’IA ; son et voix : IA', duree: '3:51' } },
        { type: 'fragment', place: 'decale', texte: 'Nous appelons parfois cela de la chimie.\nMais toute chimie n’est pas compatible avec notre équilibre.' },
      ],
    },

    /* ---------------------------------------------------------------- III */
    {
      n: 'III', slug: 'la-chair', titre: 'La chair', sousTitre: 'Les corps clandestins',
      themes: ['Érotisme', 'Pouvoir', 'Consentement', 'Vulnérabilité', 'Sexualités alternatives'],
      theme: 'chair',
      ouverture: 'Le corps ne raconte pas toujours la même histoire que la bouche.',
      ambiance: { genere: { note: 55, souffle: 0.14, filtre: 420 } },
      modules: [
        { type: 'silence', hauteur: 'court' },
        { type: 'mur', place: 'gauche',
          texte: [
            'Dans une dynamique BDSM consentie, par exemple, le pouvoir devient un langage négocié. La domination peut coexister avec la tendresse, la soumission avec l’autonomie, la douleur recherchée avec le plaisir.',
          ],
          cartel: { titre: 'Underground desire', artiste: 'Madama Bitterfly', medium: 'Mur de texte — extrait de l’essai Anatomie du désir contemporain' } },
        { type: 'images', aVenir: true, prevu: 'Triptyque photographique : corps, tension, pouvoir.' },
        { type: 'fragment', place: 'droite', taille: 'grand',
          texte: 'Le désir n’est pas toujours respectable.\nIl n’est pas toujours cohérent.\nIl n’a pas l’obligation d’être romantique.' },
        { type: 'ecoute', place: 'gauche', sc: 'skirt-club-crush-baby-fr',
          cartel: { titre: 'Skirt Club', artiste: 'Madama Bitterfly', medium: 'Épisode du podcast CRUSH, BABY! — texte de Madama Bitterfly retravaillé avec l’IA ; son et voix : IA', duree: '5:59' } },
        { type: 'ecoute', place: 'droite', sc: 'maison-pourpre-crush-baby-fr',
          cartel: { titre: 'Maison Pourpre', artiste: 'Madama Bitterfly', medium: 'Épisode du podcast CRUSH, BABY! — texte de Madama Bitterfly retravaillé avec l’IA ; son et voix : IA', duree: '4:43' } },
        { type: 'fragment', place: 'centre', texte: 'Il doit cependant pouvoir exister dans le consentement, le respect et la liberté de chacun.' },
      ],
    },

    /* ----------------------------------------------------------------- IV */
    {
      n: 'IV', slug: 'la-nuit', titre: 'La nuit', sousTitre: 'L’éternité d’une nuit',
      themes: ['Culture underground', 'Anonymat', 'Rencontres', 'Intimité fugace'],
      theme: 'nuit',
      ouverture: 'Certaines rencontres durent une nuit et nous accompagnent pendant dix ans.',
      ambiance: { genere: { note: 41.2, souffle: 0.12, filtre: 260, pulsation: 0.5 } },
      modules: [
        { type: 'projection', aVenir: true, prevu: 'Vidéo expérimentale (nuit, club, mouvement).' },
        { type: 'fragment', place: 'droite',
          texte: 'Il suffit parfois d’un regard. D’une silhouette dans un club berlinois, d’une conversation à quatre heures du matin, d’une main qui effleure la nôtre.' },
        { type: 'mur', place: 'gauche',
          texte: [
            'Les clubs underground, les espaces queer, les donjons BDSM, les communautés alternatives, les nuits anonymes et les rencontres qui ne cherchent pas nécessairement à devenir des histoires d’amour.',
            'Ces espaces constituent des laboratoires de l’intimité contemporaine.',
          ],
          cartel: { titre: 'Underground desire', artiste: 'Madama Bitterfly', medium: 'Mur de texte — extrait de l’essai Anatomie du désir contemporain' } },
        { type: 'images', aVenir: true, prevu: 'Diptyque : photographies de nuit.' },
        { type: 'ecoute', place: 'droite', sc: 'nye-berghain-crush-baby-fr',
          cartel: { titre: 'NYE Berghain', artiste: 'Madama Bitterfly', medium: 'Épisode du podcast CRUSH, BABY! — texte de Madama Bitterfly retravaillé avec l’IA ; son et voix : IA', duree: '5:41' } },
        { type: 'paysage', aVenir: true, prevu: 'Paysage sonore : fragments de nuit.' },
        { type: 'silence', hauteur: 'moyen', texte: 'D’autres durent plusieurs années et disparaissent progressivement de notre mémoire.' },
      ],
    },

    /* ------------------------------------------------------------------ V */
    {
      n: 'V', slug: 'l-absence', titre: 'L’absence', sousTitre: 'Les amants imaginaires',
      themes: ['Ghosting', 'Disparition', 'Mémoire', 'Relations inachevées'],
      theme: 'blanc',
      ouverture: 'On souffre de ce qui n’a pas eu lieu.\nEt cette souffrance, elle, a bien eu lieu.',
      ambiance: { genere: { note: 98, souffle: 0.04, filtre: 3200 } },
      modules: [
        { type: 'silence', hauteur: 'long' },
        { type: 'fragment', place: 'gauche',
          texte: 'Le ghosting devient une manière de disparaître sans avoir à affronter la complexité d’une séparation.' },
        { type: 'silence', hauteur: 'moyen' },
        { type: 'installation', place: 'centre', url: 'https://deletemycrush.crushland.fr',
          cartel: { titre: 'Delete My Crush', artiste: 'Madama Bitterfly', medium: 'Œuvre interactive — rituel numérique de détachement',
            texte: 'Écrire le message que l’on n’enverra jamais. Puis le brûler, le broyer ou l’effacer lettre à lettre. Rien ne quitte l’écran, rien n’est conservé.' } },
        { type: 'fragment', place: 'droite', taille: 'grand',
          texte: 'Il existe des amours sans avenir qui ont profondément participé à notre devenir.' },
        { type: 'fragment', place: 'decale', texte: 'L’éphémère n’est pas le contraire de l’éternel.\nParfois, il en est la forme la plus pure.' },
      ],
    },

    /* ----------------------------------------------------------------- VI */
    {
      n: 'VI', slug: 'l-intimite', titre: 'L’intimité', sousTitre: 'L’indécence d’aimer',
      themes: ['Tendresse', 'Vulnérabilité', 'Engagement', 'Être connu'],
      theme: 'rose',
      ouverture: 'Il faut apprendre à désirer ce qui existe.',
      ambiance: { genere: { note: 130.8, souffle: 0.05, filtre: 1400 } },
      modules: [
        { type: 'silence', hauteur: 'court' },
        { type: 'fragment', place: 'gauche',
          texte: 'Après les obsessions, les nuits interminables, les corps inconnus, les fantasmes et les déceptions, il existe une autre forme de vertige.' },
        { type: 'fragment', place: 'droite', taille: 'grand', texte: 'Celui d’être véritablement connu.' },
        { type: 'mur', place: 'droite',
          texte: [
            'Être désiré sans avoir à entretenir constamment le mystère. Être regardé dans sa banalité autant que dans son extravagance. Pouvoir être la diva, le monstre, l’amant, l’enfant terrible, la créature fragile.',
            'À reconnaître qu’une attraction n’est pas une promesse.\nQu’un fantasme n’est pas un contrat.\nQu’une rencontre n’est pas une dette.',
          ],
          cartel: { titre: 'My favourite crush', artiste: 'Madama Bitterfly', medium: 'Mur de texte — extrait de l’essai Anatomie du désir contemporain' } },
        { type: 'commentaire', aVenir: true, prevu: 'Commentaire de l’artiste.' },
        { type: 'fragment', place: 'centre', texte: 'D’oser aimer sans stratégie.\nD’oser être ridicule.' },
        { type: 'ecoute', aVenir: true, prevu: 'Installation sonore finale : My Favourite Crush.',
          cartel: { titre: 'My Favourite Crush', artiste: 'Madama Bitterfly', medium: 'Installation sonore' } },
      ],
    },
  ],

  fin: {
    texte: ['Vous pensiez observer le désir des autres.', 'Mais qu’avez-vous reconnu du vôtre ?'],
    signature: 'A crush is a mirror, baby.',
    artiste: 'Madama Bitterfly.',
    essai: '../fr/#/essai',
  },

  /* Lien vers les archives sonores sur SoundCloud */
  sc: 'https://soundcloud.com/madama-butterfly-384702316',
};
