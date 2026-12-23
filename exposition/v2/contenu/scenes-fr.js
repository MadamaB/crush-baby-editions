/* ==========================================================================
   CRUSH, BABY! — L'EXPOSITION · V2 IMMERSIVE
   Tout ce que l'artiste peut changer est ici : ordre des scènes, textes, sons,
   images, vidéos. Aucune reconstruction n'est nécessaire.

   UNE SCÈNE
     id, n, titre
     environnement : 'couloir' | 'miroir' | 'attente' | 'image'
        'image' = scène sans 3D : une image ou une vidéo de fond, des calques en parallaxe.
                  C'est celle à utiliser pour ajouter une nouvelle installation.
     variante      : réglage propre à l'environnement (ex. 'boucle' pour le couloir de fin)
     aVenir: true  : scène pas encore prête — invisible pour le public (?apercu pour la voir)
     prevu         : description de ce qui viendra (affichée seulement en aperçu)

     textes : [{ texte, ou, delai, apres }]
        ou     : 'mur' (sur l'architecture) | 'reflet' (n'existe que dans les reflets)
                 | 'vide' (suspendu dans l'espace) | 'interruption' (coupure plein écran)
        delai  : secondes après l'arrivée dans la scène
        apres  : un événement de la scène (ex. 'appel' = après le coup de téléphone)

     son : {
        identite : signature sonore de la scène (générée dans le navigateur)
        couches  : [{ src: 'medias/….mp3', volume: .5, boucle: true }]  fichiers de l'artiste
        voix     : { src: 'medias/….mp3' } | { sc: 'slug-soundcloud', debut: s, duree: s }
     }
     objet  : { type, action, label }   l'objet symbolique sur lequel on clique
        action : 'suivant' | 'appel' | 'recommencer'
     fond   : { image: 'medias/….jpg' } | { video: 'medias/….mp4' }   (environnement 'image')
     calques: [{ image: 'medias/….png', profondeur: .4 }]             (parallaxe)
     effets : ['poussiere', 'brume']
     transition : 'noir' | 'blanc'   couleur du passage vers la scène suivante

   Les sons « identite » sont des textures provisoires générées : à remplacer par les
   compositions de l'artiste via son.couches. Tout élément marqué aVenir est un
   emplacement de développement.
   ========================================================================== */
window.EXPO2 = {
  titre: 'CRUSH, BABY!',
  sousTitre: 'Une étude sentimentale des désordres humains.',
  signature: 'Par Madama Bitterfly.',
  label: 'Exposition virtuelle',

  /* date AAAA-MM-JJTHH:MM — vide : pas de date. verrou: true = on n'entre qu'à partir de la date. */
  vernissage: { date: '', verrou: false },

  sortie: '../../fr/',          // « Quitter l'exposition » ramène au site
  sc: 'https://soundcloud.com/madama-butterfly-384702316',

  scenes: [
    {
      id: 'seuil', n: 'I', titre: 'Le seuil', environnement: 'couloir',
      textes: [
        { texte: 'Il est question ici de désir.', ou: 'mur', delai: 2.5 },
      ],
      son: {
        identite: 'seuil',
        voix: { aVenir: true, prevu: 'La voix de Madama Bitterfly lit « Il est question ici de désir. » avant la porte.' },
      },
      objet: { type: 'porte', action: 'suivant', label: 'Ouvrir la porte' },
      effets: ['poussiere'], transition: 'noir',
    },
    {
      id: 'miroir', n: 'II', titre: 'Le miroir', environnement: 'miroir',
      textes: [
        { texte: 'Nous désirons l’artiste pour sa liberté.', ou: 'reflet', delai: 2 },
        { texte: 'L’inaccessible pour son indépendance.', ou: 'reflet', delai: 5 },
        { texte: 'L’extravagant pour son insolence.', ou: 'reflet', delai: 8 },
        { texte: 'L’inconnu pour sa capacité à nous réinventer.', ou: 'reflet', delai: 11 },
        { texte: 'Nous ne désirons pas seulement quelqu’un.\nNous désirons ce que cette personne rend imaginable.', ou: 'vide', delai: 17 },
        { texte: 'A crush is a mirror.', ou: 'interruption', delai: 30 },
      ],
      son: { identite: 'miroir' },
      objet: { type: 'miroir', action: 'suivant', label: 'Traverser le miroir' },
      transition: 'blanc',
    },
    {
      id: 'attente', n: 'III', titre: 'La salle d’attente', environnement: 'attente',
      textes: [
        { texte: 'Il ne répondait pas.', ou: 'mur', delai: 3 },
        { texte: 'C’était devenu une occupation.', ou: 'mur', delai: 8 },
        { texte: 'On appelait cela le désir.', ou: 'mur', delai: 13 },
        { texte: 'Un message sans réponse.\nUn regard dont on ignore la signification.\nUne invitation qui n’arrive jamais.', ou: 'vide', apres: 'appel' },
      ],
      son: {
        identite: 'attente',
        /* PROPOSITION à valider : un fragment d'un épisode publié, coupé net comme une conversation interrompue. */
        voix: { sc: 'un-vol-pour-un-crush-crush', debut: 32, duree: 22 },
      },
      objet: { type: 'telephone', action: 'appel', label: 'Décrocher' },
      effets: ['poussiere'], transition: 'noir',
    },
    {
      id: 'chair', n: 'IV', titre: 'La chair', environnement: 'image', aVenir: true,
      prevu: 'Chrome liquide, velours bordeaux, mouvement organique. Érotisme, pouvoir, consentement, vulnérabilité — sans image sexuelle littérale.',
      textes: [{ texte: 'Le corps ne raconte pas toujours la même histoire que la bouche.', ou: 'vide', delai: 2 }],
      son: { identite: 'nuit' }, objet: { type: 'passage', action: 'suivant', label: 'Continuer' },
    },
    {
      id: 'absence', n: 'V', titre: 'L’absence', environnement: 'image', aVenir: true,
      prevu: 'Un lit suspendu dans un espace sombre infini. Images, mots et voix apparaissent puis disparaissent.',
      textes: [{ texte: 'On souffre de ce qui n’a pas eu lieu.', ou: 'vide', delai: 2 }],
      son: { identite: 'nuit' }, objet: { type: 'passage', action: 'suivant', label: 'Continuer' },
    },
    {
      id: 'intimite', n: 'VI', titre: 'L’intimité', environnement: 'image', aVenir: true,
      prevu: 'Deux chaises face à face dans un vaste espace calme. Fragment audio de My Favourite Crush (à fournir).',
      textes: [{ texte: 'Il faut apprendre à désirer ce qui existe.', ou: 'vide', delai: 2 }],
      son: { identite: 'nuit' }, objet: { type: 'passage', action: 'suivant', label: 'Continuer' },
    },
    {
      id: 'boucle', n: 'VII', titre: 'La boucle', environnement: 'couloir', variante: 'boucle',
      textes: [
        { texte: 'Crush. Kiss. Ghost. Repeat.', ou: 'mur', delai: 2 },
      ],
      son: { identite: 'boucle' },
      objet: { type: 'porte', action: 'recommencer', label: 'Recommencer' },
      effets: ['poussiere'], transition: 'noir',
    },
  ],
};
