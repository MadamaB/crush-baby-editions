/* Fragments, Confessions, Expériences, Archives sonores. */
window.CB = window.CB || {};

/* FRAGMENTS — une entrée = un fragment. "ch" relie le fragment à un chapitre (facultatif). */
CB.fragments = [
  { n: '001', ch: 'le-crush', texte: 'On ne désire jamais quelqu’un tout entier. On désire la partie de lui qui nous manque.' },
  { n: '002', ch: 'l-erotisme-de-l-incertitude', texte: 'Relire un message dix fois, c’est espérer qu’il change.' },
  { n: '003', ch: 'l-ephemere-peut-il-etre-eternel', texte: 'Il y a des personnes que l’on quitte avant de les avoir eues.' },
  { n: '004', ch: 'underground-desire', texte: 'À quatre heures du matin, tout le monde dit la vérité. Personne ne s’en souvient.' },
  { n: '005', ch: 'underground-desire', texte: 'Demander « tu veux ? » est la phrase la plus érotique de la langue française. On l’oublie trop souvent.' },
  { n: '006', ch: 'my-favourite-crush', texte: 'Être connu fait plus peur qu’être désiré. C’est pour cela que c’est plus rare.' },
  { n: '007', ch: 'l-erotisme-de-l-incertitude', texte: 'Le crush est une hypothèse que l’on refuse de vérifier.' },
  { n: '008', ch: 'toxic-crush', texte: 'L’attente a une odeur : celle d’un téléphone posé face contre la table.' },
  { n: '009', ch: 'le-desir-a-l-epoque-du-capitalisme-numerique', texte: 'Le ghosting n’efface personne. Il fait seulement de l’autre un fantôme et de soi une maison hantée.' },
  { n: '010', ch: 'underground-desire', texte: 'Certains corps n’ont appris à danser que lorsqu’on a cessé de les regarder.' },
  { n: '011', ch: 'underground-desire', texte: 'Le désir n’a pas de morale. Nous, si. Toute la difficulté est de faire tenir les deux dans le même lit.' },
  { n: '012', ch: 'my-favourite-crush', texte: 'Aimer quelqu’un un mardi soir ordinaire : voilà la vraie transgression.' },
];

/* CONFESSIONS — anonymes. Ne publier ici que des textes réellement reçus, avec accord.
   Format : { n: '001', titre: '…', ch: 'slug-chapitre', texte: ['paragraphe', …] } */
CB.confessions = [];

/* EXPÉRIENCES — url vide = en préparation (aucun lien n'est affiché). */
CB.experiences = [
  {
    n: '01', titre: 'A Crush Is a Mirror',
    ligne: 'Un tirage introspectif en trois cartes.',
    texte: 'Trois cartes face cachée. Ce que l’on désire chez l’autre, ce que l’on y projette, ce que cela révèle de soi. Une lecture où le crush n’est jamais le sujet : il n’est que la surface sur laquelle on se regarde.',
    url: '', statut: 'En préparation',
  },
  {
    n: '02', titre: 'Delete My Crush',
    ligne: 'Un rituel numérique de détachement.',
    texte: 'Écrire le message que l’on n’enverra jamais. Puis le brûler, le broyer ou l’effacer lettre à lettre. Rien ne quitte l’écran, rien n’est conservé. Il reste un reçu : délivré, jamais. Clôture : auto-délivrée.',
    url: 'https://deletemycrush.crushland.fr', statut: 'En ligne',
  },
];

/* ARCHIVES SONORES — épisodes réels publiés sur SoundCloud (titres et liens d'origine).
   "description" vide = rien n'est affiché : à compléter par Madama Bitterfly. */
CB.sc = 'https://soundcloud.com/madama-butterfly-384702316';
CB.archives = [
  { n: '01', titre: 'Skirt Club', slug: 'skirt-club-crush-baby-fr', duree: '5:59', date: '2026-11-13', description: '' },
  { n: '02', titre: 'Whole Festival', slug: 'whole-festival-crush-baby-fr', duree: '5:59', date: '2026-11-13', description: '' },
  { n: '03', titre: 'Amour interdit', slug: 'amour-interdit-crush-baby-fr', duree: '4:25', date: '2026-11-13', description: '' },
  { n: '04', titre: 'Maison Pourpre', slug: 'maison-pourpre-crush-baby-fr', duree: '4:43', date: '2026-11-13', description: '' },
  { n: '05', titre: 'Cris et chuchotements', slug: 'cris-et-chuchotements-crush', duree: '5:23', date: '2026-11-13', description: '' },
  { n: '06', titre: 'NYE Berghain', slug: 'nye-berghain-crush-baby-fr', duree: '5:41', date: '2026-11-13', description: '' },
  { n: '07', titre: 'HTBX', slug: 'htbx-crush-baby', duree: '2:05', date: '2026-11-13', description: '' },
  { n: '08', titre: 'Fall Season', slug: 'fall-season-crush-baby', duree: '3:52', date: '2026-11-13', description: '' },
  { n: '09', titre: 'Un vol pour un crush', slug: 'un-vol-pour-un-crush-crush', duree: '3:51', date: '2026-11-13', description: '' },
  { n: '10', titre: 'Saison des putes', slug: 'saison-des-putes-crush-baby', duree: '5:05', date: '2026-11-13', description: '' },
];
