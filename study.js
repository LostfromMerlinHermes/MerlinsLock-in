// Study tab (Premium): Anki-style flashcards with spaced repetition, an in-app search that shows
// Wikipedia summaries, and a translator (MyMemory). Locked unless the signed-in account has
// app_metadata.premium = true (set on the server, see sync.js).
(() => {
  'use strict';
  const { $, S, t, tn, esc, save, on, emit, toast, uid, today, addDays } = ML;

  ML.addStrings({
    fr: {
      tab_study: 'Étude', st_cards: 'Flashcards', st_search: 'Recherche', st_translate: 'Traduction',
      st_locked_h: 'Laboratoire d’étude', st_locked_badge: 'Premium', st_locked_p: 'Des outils pour étudier sans quitter l’app. Cette section arrive bientôt en Premium.', st_locked_p_sale: 'Des outils pour étudier sans quitter l’app, avec Premium.',
      st_f_cards: 'Flashcards à répétition espacée, comme Anki : l’app te repose chaque carte juste avant que tu l’oublies.',
      st_f_search: 'Recherche intégrée : résumés Wikipédia directement dans l’app, à envoyer dans ton Carnet.',
      st_f_translate: 'Traducteur : traduis un mot ou un paragraphe, écoute la prononciation, transforme-le en flashcard.',
      st_f_room: 'Salles d’étude : un minuteur partagé en direct avec tes amis, et tu vois qui est concentré.',
      st_f_tools: 'Boîte à outils : dictionnaire, générateur de bibliographie (APA, MLA, ISO 690…), convertisseur d’unités, calculatrice scientifique, formules mathématiques dans le Carnet.',
      st_locked_how: 'Déjà Premium ? Connecte-toi avec ton compte, la section se débloque toute seule.',
      fc_decks: 'Mes paquets', fc_new_deck_ph: 'Nom du paquet (ex. Anglais, Histoire…)', fc_create: 'Créer', fc_due: '{n} à revoir', fc_due_one: '{n} à revoir', fc_cards_n: '{n} cartes', fc_cards_n_one: '{n} carte',
      fc_new_per: 'Nouvelles cartes par session', fc_all: 'Toutes',
      fc_review: 'Réviser', fc_open: 'Ouvrir', fc_none: 'Aucun paquet. Crée-en un pour commencer.', fc_back: '← Paquets', fc_front: 'Recto (question)', fc_backside: 'Verso (réponse)',
      fc_add: 'Ajouter la carte', fc_added: 'Carte ajoutée', fc_bulk_done: '{n} carte(s) importée(s)',
      fi_btn: 'Importer', fi_h: 'Importer des cartes', fi_file: 'Choisir un fichier', fi_drop: 'Fichier .txt, .csv, .tsv, .json ou .md (export Anki ou Quizlet accepté), ou colle le texte ci-dessous.',
      fi_ph: 'question ; réponse\nquestion ; réponse', fi_new: 'Nouveau paquet', fi_into: 'Ajouter à', fi_name: 'Nom du paquet', fi_go: 'Importer {n} carte(s)', fi_none: 'Aucune carte reconnue. Mets une question et sa réponse sur une ligne (question ; réponse), ou sur deux lignes suivies d’une ligne vide.', fi_long: 'Fichier long : il n’est pas affiché ici, mais il sera importé en entier.',
      fi_found: '{n} carte(s) trouvée(s)', fi_skip: '{n} ligne(s) ignorée(s)', fi_dup: '{n} déjà dans le paquet', fi_more: 'et {n} de plus', fi_apkg: 'Les fichiers .apkg ne sont pas lus. Dans Anki : Fichier, Exporter, « Notes en texte brut », puis importe ce fichier.', fi_big: 'Fichier trop lourd (50 Mo maximum).', fi_full: 'Trop de cartes pour la place disponible sur cet appareil. Importe un paquet plus petit.', fi_err: 'Impossible de lire ce fichier. Il faut un fichier texte (.txt, .csv, .json…).',
      fi_claude: 'Créer un paquet avec Claude', fi_claude_p: 'Copie ce message dans Claude, remplace le sujet, puis colle sa réponse ici.', fi_copy: 'Copier le message', fi_copied: 'Message copié',
      fi_prompt: 'Crée un paquet de flashcards sur : [SUJET]\n\nRéponds uniquement avec ce JSON, sans commentaire :\n{"deck":"Nom du paquet","cards":[{"front":"question","back":"réponse"}]}\n\nUne seule idée par carte, questions précises, réponses courtes.',
      fc_find: 'Chercher une carte…', fc_show_more: 'Afficher {n} de plus', fc_undo: 'Annuler la note', fc_where: 'Réviser dans', fc_in_panel: 'la section de droite', fc_in_full: 'le plein écran', fc_to_full: 'Plein écran', fc_to_panel: 'Section de droite', fc_ready: 'Minuteur', fc_running: 'Focus en cours', fc_paused: 'En pause',
      st_library: 'Bibliothèque', st_f_library: 'Bibliothèque : range tes PDF, photos et fiches, et travaille dessus sans quitter l’app.', fc_empty: 'Pas encore de cartes dans ce paquet.', fc_del_deck: 'Supprimer le paquet', fc_deck_deleted: 'Paquet supprimé',
      fc_show: 'Afficher la réponse', fc_again: 'À revoir', fc_hard: 'Difficile', fc_good: 'Bien', fc_easy: 'Facile', fc_left: '{n} restante(s)',
      fc_done_h: 'Session terminée', fc_done_p: '{n} carte(s) révisée(s). +{xp} XP', fc_nothing: 'Rien à réviser pour l’instant. Reviens plus tard ou ajoute des cartes.',
      fc_keys: 'Espace : retourner · 1 à 4 : noter', fc_todayn: 'Aujourd’hui : {n} révision(s)', fc_new: 'nouvelle', fc_edit: 'Modifier', fc_delete: 'Supprimer', fc_save: 'Enregistrer',
      fc_tr_deck: 'Traductions', fc_nb_deck: 'Carnet',
      fc_next: 'Je savais', fc_keys_s: 'Espace : retourner, puis je savais', fc_ans: 'Réponses', fc_ans_simple: 'Retourner', fc_ans_four: 'Quatre notes', fc_to_four: 'Noter en quatre', fc_to_simple: 'Retourner seulement',
      fc_sub_ph: 'Nom du sous-paquet', fc_sub_add: 'Sous-paquet', fc_subs: 'Sous-paquets', fc_in: 'Dans le paquet', fc_top: 'Aucun (premier niveau)', fc_here: '{n} ici', fc_del_hint: 'Ses sous-paquets remontent d’un niveau.',
      qz_start: 'Quiz', qz_done: 'Quiz terminé', qz_xp: '+{xp} XP', qz_fix: 'Revoir mes {n} erreur(s)', qz_type_ph: 'Ta réponse…', qz_check: 'Valider', qz_right: 'Bonne réponse !', qz_wrong: 'Raté.', qz_answer: 'Réponse', qz_next: 'Question suivante', qz_finish: 'Voir mon score',
      sr_ph: 'Chercher sur Wikipédia', sr_go: 'Chercher', sr_web: 'Recherche web complète', sr_read: 'Lire l’article', sr_to_note: 'Ajouter au Carnet', sr_noted: 'Ajouté à la page du jour du Carnet',
      sr_none: 'Aucun résultat sur Wikipédia.', sr_err: 'Recherche impossible. Vérifie ta connexion.', sr_more: 'Autres résultats', sr_hint: 'Les résumés viennent de Wikipédia. Le web complet s’ouvre dans un nouvel onglet.',
      tr_ph: 'Texte à traduire…', tr_go: 'Traduire', tr_swap: 'Inverser', tr_copy: 'Copier', tr_copied: 'Copié', tr_listen: 'Écouter', tr_to_card: 'En faire une flashcard', tr_card_ok: 'Flashcard ajoutée au paquet « {deck} »',
      tr_err: 'Traduction impossible pour l’instant (limite quotidienne ou connexion).', tr_hint_dev: 'Traduit par ton navigateur, sur cet appareil : rien n’est envoyé.', tr_hint: 'Traduction fournie par MyMemory : le texte est envoyé à leur service. Évite d’y mettre des informations personnelles.',
      lang_fr: 'Français', lang_en: 'Anglais', lang_es: 'Espagnol', lang_de: 'Allemand', lang_it: 'Italien', lang_pt: 'Portugais', lang_nl: 'Néerlandais', lang_ru: 'Russe', lang_ar: 'Arabe', lang_zh: 'Chinois', lang_ja: 'Japonais', lang_ko: 'Coréen',
    },
    en: {
      tab_study: 'Study', st_cards: 'Flashcards', st_search: 'Search', st_translate: 'Translate',
      st_locked_h: 'Study lab', st_locked_badge: 'Premium', st_locked_p: 'Tools to study without leaving the app. This section is coming soon as Premium.', st_locked_p_sale: 'Tools to study without leaving the app, with Premium.',
      st_f_cards: 'Spaced-repetition flashcards, like Anki: the app shows each card again just before you would forget it.',
      st_f_search: 'Built-in search: Wikipedia summaries right in the app, ready to send to your Notebook.',
      st_f_translate: 'Translator: translate a word or a paragraph, hear it spoken, turn it into a flashcard.',
      st_f_room: 'Study rooms: a live timer shared with your friends, and you see who is focusing.',
      st_f_tools: 'Toolbox: dictionary, bibliography generator (APA, MLA, ISO 690…), unit converter, scientific calculator, math formulas in the Notebook.',
      st_locked_how: 'Already Premium? Sign in with your account and the section unlocks by itself.',
      fc_decks: 'My decks', fc_new_deck_ph: 'Deck name (e.g. Spanish, History…)', fc_create: 'Create', fc_due: '{n} due', fc_due_one: '{n} due', fc_cards_n: '{n} cards', fc_cards_n_one: '{n} card',
      fc_new_per: 'New cards per session', fc_all: 'All',
      fc_review: 'Review', fc_open: 'Open', fc_none: 'No decks yet. Create one to start.', fc_back: '← Decks', fc_front: 'Front (question)', fc_backside: 'Back (answer)',
      fc_add: 'Add card', fc_added: 'Card added', fc_bulk_done: '{n} card(s) imported',
      fi_btn: 'Import', fi_h: 'Import cards', fi_file: 'Choose a file', fi_drop: 'A .txt, .csv, .tsv, .json or .md file (Anki and Quizlet exports work), or paste the text below.',
      fi_ph: 'question ; answer\nquestion ; answer', fi_new: 'New deck', fi_into: 'Add to', fi_name: 'Deck name', fi_go: 'Import {n} card(s)', fi_none: 'No cards found. Put a question and its answer on one line (question ; answer), or on two lines followed by an empty line.', fi_long: "Long file: it isn't shown here, but all of it will be imported.",
      fi_found: '{n} card(s) found', fi_skip: '{n} line(s) skipped', fi_dup: '{n} already in the deck', fi_more: 'and {n} more', fi_apkg: "Can't read .apkg files. In Anki: File, Export, \"Notes in Plain Text\", then import that file.", fi_big: 'File too large (50 MB at most).', fi_full: 'Too many cards for the space left on this device. Import a smaller deck.', fi_err: "Can't read this file. It needs to be a text file (.txt, .csv, .json…).",
      fi_claude: 'Make a deck with Claude', fi_claude_p: 'Copy this message into Claude, replace the topic, then paste the reply here.', fi_copy: 'Copy the message', fi_copied: 'Message copied',
      fi_prompt: 'Make a flashcard deck about: [TOPIC]\n\nReply only with this JSON, no comments:\n{"deck":"Deck name","cards":[{"front":"question","back":"answer"}]}\n\nOne idea per card, precise questions, short answers.',
      fc_find: 'Find a card…', fc_show_more: 'Show {n} more', fc_undo: 'Undo rating', fc_where: 'Review in', fc_in_panel: 'the right section', fc_in_full: 'full screen', fc_to_full: 'Full screen', fc_to_panel: 'Right section', fc_ready: 'Timer', fc_running: 'Focusing', fc_paused: 'Paused',
      st_library: 'Library', st_f_library: 'Library: keep your PDFs, photos and study sheets in order and work on them without leaving the app.', fc_empty: 'No cards in this deck yet.', fc_del_deck: 'Delete deck', fc_deck_deleted: 'Deck deleted',
      fc_show: 'Show answer', fc_again: 'Again', fc_hard: 'Hard', fc_good: 'Good', fc_easy: 'Easy', fc_left: '{n} left',
      fc_done_h: 'Session complete', fc_done_p: '{n} card(s) reviewed. +{xp} XP', fc_nothing: 'Nothing to review right now. Come back later or add cards.',
      fc_keys: 'Space: flip · 1 to 4: rate', fc_todayn: 'Today: {n} review(s)', fc_new: 'new', fc_edit: 'Edit', fc_delete: 'Delete', fc_save: 'Save',
      fc_tr_deck: 'Translations', fc_nb_deck: 'Notebook',
      fc_next: 'Got it', fc_keys_s: 'Space: flip, then got it', fc_ans: 'Answers', fc_ans_simple: 'Flip only', fc_ans_four: 'Four ratings', fc_to_four: 'Rate in four', fc_to_simple: 'Flip only',
      fc_sub_ph: 'Sub-deck name', fc_sub_add: 'Sub-deck', fc_subs: 'Sub-decks', fc_in: 'Inside the deck', fc_top: 'None (top level)', fc_here: '{n} here', fc_del_hint: 'Its sub-decks move up one level.',
      qz_start: 'Quiz', qz_done: 'Quiz complete', qz_xp: '+{xp} XP', qz_fix: 'Review my {n} mistake(s)', qz_type_ph: 'Your answer…', qz_check: 'Check', qz_right: 'Correct!', qz_wrong: 'Missed.', qz_answer: 'Answer', qz_next: 'Next question', qz_finish: 'See my score',
      sr_ph: 'Search Wikipedia', sr_go: 'Search', sr_web: 'Full web search', sr_read: 'Read the article', sr_to_note: 'Add to Notebook', sr_noted: "Added to today's Notebook page",
      sr_none: 'No Wikipedia results.', sr_err: "Can't search right now. Check your connection.", sr_more: 'More results', sr_hint: 'Summaries come from Wikipedia. The full web opens in a new tab.',
      tr_ph: 'Text to translate…', tr_go: 'Translate', tr_swap: 'Swap', tr_copy: 'Copy', tr_copied: 'Copied', tr_listen: 'Listen', tr_to_card: 'Make it a flashcard', tr_card_ok: 'Flashcard added to the "{deck}" deck',
      tr_err: "Can't translate right now (daily limit or connection).", tr_hint_dev: 'Translated by your browser, on this device: nothing is sent.', tr_hint: 'Translation by MyMemory: the text is sent to their service. Avoid personal information.',
      lang_fr: 'French', lang_en: 'English', lang_es: 'Spanish', lang_de: 'German', lang_it: 'Italian', lang_pt: 'Portuguese', lang_nl: 'Dutch', lang_ru: 'Russian', lang_ar: 'Arabic', lang_zh: 'Chinese', lang_ja: 'Japanese', lang_ko: 'Korean',
    },
  });
  ML.defaults(() => ({ study: { tool: 'cards', sub: 'dict', decks: [], cards: [], tr: { from: 'fr', to: 'en' }, day: null, reviewed: 0, bib: [], citeStyle: 'apa', unitCat: 'length', exams: [] } }));
  ML.addStrings({
    fr: {
      tl_exams: 'Examens', ex_intro: 'Donne ta date d’examen et le temps de révision voulu : l’app place des séances espacées (J-21, J-14, J-7, J-3, J-1…) dans ta Journée, et l’examen dans l’Agenda.',
      ex_name_ph: 'Matière ou examen (ex. Partiel de droit)', ex_date: 'Date', ex_hours: 'Heures de révision', ex_deck: 'Paquet de flashcards', ex_plan: 'Planifier mes révisions',
      ex_event: 'Examen : {name}', ex_block: 'Révision : {name}', ex_b_new: '{name} : {ch}', ex_b_back: '{name} : revoir {ch}', ex_b_all: '{name} : tout revoir', ex_ch_one: 'chap. {a}', ex_ch_two: 'chap. {a} et {b}', ex_ch_range: 'chap. {a} à {b}', ex_done: '{n} séance(s) de {m} ajoutée(s) dans ta Journée.', ex_none: 'Plus de place libre dans tes journées avant l’examen.', ex_sessions: '{d}/{n} séances faites', ex_deleted: 'Examen et séances supprimés',
      st_tools: 'Outils', tl_dict: 'Dictionnaire', tl_cite: 'Citations', tl_units: 'Convertisseur',
      dc_ph: 'Un mot à définir…', dc_go: 'Définir', dc_none: 'Aucune définition trouvée.', dc_err: 'Dictionnaire indisponible pour l’instant.', dc_syn: 'Synonymes', dc_card: '+ Flashcard', dc_src: 'Source : {src}',
      ct_ph: 'DOI, ISBN, titre d’article ou adresse web…', ct_go: 'Chercher', ct_pick: 'Choisis la bonne référence', ct_none: 'Rien trouvé. Remplis la fiche à la main.', ct_manual: 'Saisie manuelle',
      ct_author: 'Auteur(s) : Nom, Prénom ; Nom, Prénom', ct_title: 'Titre', ct_site: 'Site / éditeur / revue', ct_year: 'Année', ct_url: 'Adresse web', ct_add: 'Ajouter à la bibliographie',
      ct_bib: 'Ma bibliographie', ct_copy: 'Copier', ct_copy_all: 'Tout copier', ct_copied: 'Copié', ct_empty: 'Ta bibliographie est vide. Cherche une source ci-dessus.', ct_hint: 'Données : Crossref (articles, DOI) et Open Library (livres, ISBN). Vérifie toujours la référence avant de la rendre.',
      ct_online: 'en ligne', ct_seen: 'Consulté le {d}', ct_avail: 'Disponible à l’adresse',
      un_length: 'Longueur', un_mass: 'Masse', un_temp: 'Température', un_volume: 'Volume', un_area: 'Surface', un_speed: 'Vitesse', un_time: 'Durée', un_data: 'Données', un_energy: 'Énergie', un_pressure: 'Pression', un_all: 'Toutes les unités',
      tl_calc: 'Calculatrice', ca_ph: 'Ex. 2(3+4)^2, sqrt(2), sin(30)…', ca_err: 'Expression invalide', ca_hist: 'Historique', ca_clear: 'Effacer l’historique',
      ca_hint: 'Entrée = calculer · ↑ reprend le calcul précédent · la virgule marche comme le point · ans = dernier résultat.',
    },
    en: {
      tl_exams: 'Exams', ex_intro: 'Enter your exam date and how much revision you want: the app places spaced sessions (D-21, D-14, D-7, D-3, D-1…) in your Day view, and the exam in the Calendar.',
      ex_name_ph: 'Subject or exam (e.g. Law midterm)', ex_date: 'Date', ex_hours: 'Revision hours', ex_deck: 'Flashcard deck', ex_plan: 'Plan my revision',
      ex_event: 'Exam: {name}', ex_block: 'Revision: {name}', ex_b_new: '{name}: {ch}', ex_b_back: '{name}: go back over {ch}', ex_b_all: '{name}: go over everything', ex_ch_one: 'ch. {a}', ex_ch_two: 'ch. {a} and {b}', ex_ch_range: 'ch. {a} to {b}', ex_done: '{n} session(s) of {m} added to your Day view.', ex_none: 'No free time left in your days before the exam.', ex_sessions: '{d}/{n} sessions done', ex_deleted: 'Exam and sessions deleted',
      st_tools: 'Tools', tl_dict: 'Dictionary', tl_cite: 'Citations', tl_units: 'Converter',
      dc_ph: 'A word to define…', dc_go: 'Define', dc_none: 'No definition found.', dc_err: 'Dictionary unavailable right now.', dc_syn: 'Synonyms', dc_card: '+ Flashcard', dc_src: 'Source: {src}',
      ct_ph: 'DOI, ISBN, article title or web address…', ct_go: 'Search', ct_pick: 'Pick the right reference', ct_none: 'Nothing found. Fill the form by hand.', ct_manual: 'Manual entry',
      ct_author: 'Author(s): Last, First; Last, First', ct_title: 'Title', ct_site: 'Website / publisher / journal', ct_year: 'Year', ct_url: 'Web address', ct_add: 'Add to bibliography',
      ct_bib: 'My bibliography', ct_copy: 'Copy', ct_copy_all: 'Copy all', ct_copied: 'Copied', ct_empty: 'Your bibliography is empty. Search a source above.', ct_hint: 'Data: Crossref (articles, DOI) and Open Library (books, ISBN). Always check a reference before handing it in.',
      ct_online: 'online', ct_seen: 'Accessed {d}', ct_avail: 'Available at',
      un_length: 'Length', un_mass: 'Mass', un_temp: 'Temperature', un_volume: 'Volume', un_area: 'Area', un_speed: 'Speed', un_time: 'Time', un_data: 'Data', un_energy: 'Energy', un_pressure: 'Pressure', un_all: 'All units',
      tl_calc: 'Calculator', ca_ph: 'E.g. 2(3+4)^2, sqrt(2), sin(30)…', ca_err: 'Invalid expression', ca_hist: 'History', ca_clear: 'Clear history',
      ca_hint: 'Enter = calculate · ↑ brings back the previous calculation · a comma works as a decimal point · ans = last result.',
    },
  });
  // 3.91: the deck list (today's review, subjects, one line per deck), filters inside a deck, the tools out of Cards
  ML.addStrings({
    fr: {
      fc_newdeck_btn: '+ Paquet', fc_opts: 'Options', fc_today_h: 'Révision du jour', fc_n_decks: '{n} paquets', fc_n_decks_one: '{n} paquet', fc_about: 'environ {m} min',
      fc_all_due: 'Tout réviser', fc_alldone: 'Rien à revoir aujourd’hui.', fc_uptodate: 'À jour', fc_nosubj: 'Sans matière',
      fc_exam_in: 'Examen dans {n} j', fc_exam_tom: 'Examen demain', fc_exam_today: 'Examen aujourd’hui', fc_subs_n: '{n} sous-paquets', fc_subs_n_one: '{n} sous-paquet',
      fc_seen_today: 'revu aujourd’hui', fc_seen_yday: 'revu hier', fc_seen_wd: 'revu {d}', fc_seen_ago: 'revu il y a {n} j',
      fc_subject: 'Matière', fc_subject_none: 'Aucune', fc_subject_new: 'Nouvelle matière…', st_tools_in: 'Dictionnaire, calcul…',
      fc_f_all: 'Toutes', fc_f_due: 'À revoir', fc_f_new: 'Nouvelles', fc_f_miss: 'Souvent ratées', fc_f_none: 'Aucune carte ici.',
      fc_sort: 'Trier', fc_s_new: 'Les plus récentes', fc_s_old: 'Les plus anciennes', fc_s_miss: 'Les plus ratées',
      fc_missed: 'Ratée {n} fois', fc_missed_one: 'Ratée 1 fois', fc_never_missed: 'Jamais ratée', fc_new_card: 'Nouvelle',
      fc_due_now: 'À revoir', fc_in_tom: 'Demain', fc_in_d: 'Dans {n} j', fc_in_w: 'Dans {n} semaines', fc_in_m: 'Dans {n} mois', fc_review_these: 'Réviser celles-ci',
      hb_tools: 'Recherche, traduction, calculatrice…',
    },
    en: {
      fc_newdeck_btn: '+ Deck', fc_opts: 'Options', fc_today_h: 'Today’s review', fc_n_decks: '{n} decks', fc_n_decks_one: '{n} deck', fc_about: 'about {m} min',
      fc_all_due: 'Review all', fc_alldone: 'Nothing to review today.', fc_uptodate: 'Up to date', fc_nosubj: 'No subject',
      fc_exam_in: 'Exam in {n} d', fc_exam_tom: 'Exam tomorrow', fc_exam_today: 'Exam today', fc_subs_n: '{n} sub-decks', fc_subs_n_one: '{n} sub-deck',
      fc_seen_today: 'reviewed today', fc_seen_yday: 'reviewed yesterday', fc_seen_wd: 'reviewed {d}', fc_seen_ago: 'reviewed {n} d ago',
      fc_subject: 'Subject', fc_subject_none: 'None', fc_subject_new: 'New subject…', st_tools_in: 'Dictionary, maths…',
      fc_f_all: 'All', fc_f_due: 'Due', fc_f_new: 'New', fc_f_miss: 'Often missed', fc_f_none: 'No cards here.',
      fc_sort: 'Sort', fc_s_new: 'Newest', fc_s_old: 'Oldest', fc_s_miss: 'Most missed',
      fc_missed: 'Missed {n} times', fc_missed_one: 'Missed once', fc_never_missed: 'Never missed', fc_new_card: 'New',
      fc_due_now: 'Due', fc_in_tom: 'Tomorrow', fc_in_d: 'In {n} d', fc_in_w: 'In {n} weeks', fc_in_m: 'In {n} months', fc_review_these: 'Review these',
      hb_tools: 'Search, translate, calculator…',
    },
  });

  ML.isPremium = () => !!(ML.auth && ML.auth.user && (ML.auth.user.premium || ML.auth.user.owner));
  ML.isOwner = () => !!(ML.auth && ML.auth.user && ML.auth.user.owner); // the app's author: owner-only shop items
  const ST = () => S.study;
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ICONS = {
    cards: '<rect x="3" y="6" width="13" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v13"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    translate: '<path d="M4 5h9M8.5 3v2M6 5c.6 3 2.6 5.6 5.5 7M11 5c-.8 3.6-3.4 6.6-7 8"/><path d="M13 21l4-9 4 9M14.4 18h5.2"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    tools: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
  };
  ICONS.room = '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2.5 20c.5-3.5 2.8-5.5 5.5-5.5s5 2 5.5 5.5M11 15.5c1-.7 2.8-1 5-1 2.7 0 5 2 5.5 5.5"/>';
  ICONS.library = '<path d="M5 3.5h4v17H5zM10.5 3.5h4v17h-4z"/><path d="M16.2 4.6l3.8-1 3 16-3.8 1z" transform="translate(-1.2 .3)"/>';
  const TOOLS = ['cards', 'search', 'translate', 'tools']; // Room has its own tab, free, since 3.58
  const FEATS = ['cards', 'library', 'search', 'translate', 'tools']; // Library has its own tab since 3.55, same Premium page
  const multiline = s => esc(s).replace(/\n/g, '<br>');

  /* ---------- Rendering ---------- */
  function render() {
    const root = $('study'); if (!root) return;
    $('study-lock').style.display = ML.isPremium() ? 'none' : '';
    if (!ML.isPremium()) { root.innerHTML = lockedHtml(); return; }
    if (!TOOLS.includes(ST().tool)) ST().tool = 'cards';
    const tool = ST().tool;
    // C6 (3.91): Cards only show cards; Search, Translate and Tools are one place of their own (Tools in the Study column / home)
    root.innerHTML = `${tool === 'cards' ? '' : `<div class="st-tools" role="group">${TOOLS.filter(k => k !== 'cards').map(k =>
      `<button type="button" data-tool="${k}" aria-pressed="${tool === k}">${icon(ICONS[k])}<span>${esc(t(k === 'tools' ? 'st_tools_in' : 'st_' + k))}</span></button>`).join('')}</div>`}
      <div class="st-body" id="st-body"></div>`;
    renderTool(); markTools();
  }
  function markTools() {
    const on = S.tab === 'study', cards = ST().tool === 'cards', a = $('t-study'), b = $('t-stools');
    if (a) a.setAttribute('aria-selected', on && cards);
    if (b) b.setAttribute('aria-selected', on && !cards);
  }
  ML.openStudyTools = k => {
    ST().tool = TOOLS.includes(k) && k !== 'cards' ? k : TOOLS.includes(ST().lastTool) ? ST().lastTool : 'search'; save();
    if (S.tab === 'study') render(); else ML.setTab('study');
  };
  // The Cards entry of the column always lands on the cards
  { const a = $('t-study'); if (a) a.addEventListener('click', () => { if (ST().tool !== 'cards') { ST().tool = 'cards'; save(); if (S.tab === 'study') render(); } }, true); }
  { const b = $('t-stools'); if (b) b.addEventListener('click', () => ML.openStudyTools()); }
  function renderTool() {
    const mode = stageMode(), changed = syncStage(mode);
    if (mode) {
      stage.innerHTML = stageHtml(mode);
      const focusEl = $('qz-in') || (view.kind === 'quiz' ? stage.querySelector('[data-qznext]') : $('fc-card')) || stage.querySelector('[data-fc-back]');
      if (focusEl && fineMouse()) focusEl.focus({ preventScroll: true });
      if (!changed) return; // the page behind only changes when the panel opens
    }
    const el = $('st-body'); if (!el) return;
    const tool = ST().tool;
    el.innerHTML = tool === 'search' ? searchHtml() : tool === 'translate' ? translateHtml() : tool === 'tools' ? toolsHtml() : cardsHtml();
    if (tool === 'search' && !sres) { const i = $('sr-q'); if (i && innerWidth >= 900) i.focus(); }
  }
  function lockedHtml() {
    return `<div class="st-locked">
      <div class="st-lock-badge">${icon(ICONS.lock)}<span>${esc(t('st_locked_badge'))}</span></div>
      <h3>${esc(t('st_locked_h'))}</h3>
      <p class="hint">${esc(t(ML.premiumSale && ML.premiumSale() ? 'st_locked_p_sale' : 'st_locked_p'))}</p>
      <ul class="st-feats">${FEATS.map(k => `<li>${icon(ICONS[k])}<div><b>${esc(t('st_' + k))}</b><span>${esc(t('st_f_' + k))}</span></div></li>`).join('')}</ul>
      ${ML.premiumSale && ML.premiumSale() ? ML.premiumCta()
        : ML.auth && ML.auth.enabled && !ML.auth.user ? `<p class="hint">${esc(t('st_locked_how'))}</p>` : ''}
    </div>`;
  }

  /* ---------- Flashcards (spaced repetition, Anki-style) ---------- */
  let view = { kind: 'decks' }; // { kind: 'decks' } | { kind: 'deck', id } | { kind: 'review', id, queue, shown, done, editing }
  const deckCards = id => ST().cards.filter(c => c.deck === id);
  /* Sub-decks (3.85, F1): a deck may sit in another one (d.parent). Old decks have no parent: nothing to migrate. A parent
     that is gone, or a loop made by two devices, reads as the first level. Reviewing a deck takes its sub-decks' cards too. */
  const deckById = id => ST().decks.find(d => d.id === id);
  const dParent = d => {
    if (!d.parent || !deckById(d.parent)) return '';
    const seen = new Set([d.id]);
    for (let x = deckById(d.parent); x; x = x.parent && deckById(x.parent)) { if (seen.has(x.id)) return ''; seen.add(x.id); }
    return d.parent;
  };
  const dKids = pid => ST().decks.filter(d => dParent(d) === (pid || '')).sort((a, b) => (a.order ?? 1e9) - (b.order ?? 1e9));
  const dTree = (pid = '', depth = 0) => (depth > 20 ? [] : dKids(pid).flatMap(d => [{ d, depth }, ...dTree(d.id, depth + 1)]));
  const dUnder = id => new Set([id, ...dTree(id).map(x => x.d.id)]);
  const allCards = id => { const u = dUnder(id); return u.size === 1 ? deckCards(id) : ST().cards.filter(c => u.has(c.deck)); };
  const simple = () => ST().simple !== false; // flip, then next: the four ratings are a choice
  const isDue = c => !c.due || c.due <= today();
  const NEW_PER_SESSION = 20, NEW_PER_CHOICES = [10, 20, 30, 50, 100, 0]; // 0 = all, kept per deck in d.newPer
  const newPerOf = id => { const d = ST().decks.find(x => x.id === id), n = d && d.newPer; return n === 0 || n > 0 ? n : NEW_PER_SESSION; };
  function queueFor(id) {
    const cs = allCards(id).filter(isDue), lim = newPerOf(id);
    const fresh = cs.filter(c => !c.reps).slice(0, lim || Infinity), old = cs.filter(c => c.reps);
    return [...old.sort((a, b) => (a.due || '').localeCompare(b.due || '')), ...fresh].map(c => c.id);
  }
  // Next interval in days for each answer (1 Again, 2 Hard, 3 Good, 4 Easy)
  function schedule(c, q) {
    const ease = c.ease || 2.5, ivl = c.ivl || 0, isNew = !c.reps;
    if (q === 1) return { ivl: 0, ease: isNew ? ease : Math.max(1.3, ease - 0.2), lapse: !isNew };
    if (isNew) return { ivl: q === 2 ? 1 : q === 3 ? 1 : 4, ease: q === 4 ? ease + 0.15 : ease };
    if (q === 2) return { ivl: Math.max(1, Math.round(ivl * 1.2)), ease: Math.max(1.3, ease - 0.15) };
    if (q === 3) return { ivl: Math.max(ivl + 1, Math.round(ivl * ease)), ease };
    return { ivl: Math.max(ivl + 2, Math.round(ivl * ease * 1.3)), ease: ease + 0.15 };
  }
  const ivlLabel = d => {
    const en = S.lang === 'en';
    if (d === 0) return '<10 min';
    if (d < 30) return d + (en ? ' d' : ' j');
    if (d < 365) return Math.round(d / 30) + (en ? ' mo' : ' mois');
    return (d / 365).toFixed(1) + (en ? ' y' : ' an');
  };
  function cardsHtml() {
    const sess = inSession();
    if (sess && !stageMode()) return view.kind === 'review' ? reviewHtml() : quizHtml();
    if (view.kind === 'import') return importHtml();
    if ((view.kind === 'deck' || sess) && ST().decks.some(d => d.id === view.id)) return deckHtml(view.id);
    if (view.kind === 'folder' && folderById(view.id)) return folderHtml(view.id);
    if (sess && String(view.id || '').startsWith('f:') && folderById(view.id.slice(2))) return folderHtml(view.id.slice(2));
    if (!sess && view.kind !== 'decks') view = { kind: 'decks' }; // keep the list's own flags (form open, options open)
    return decksHtml();
  }
  /* ---------- The deck list (3.91, C1 C2 C3 C5): today's review on top, decks under their subject, one line per deck, the
     settings behind the ··· button. Sub-decks stay inside their parent (the parent's line counts them). ---------- */
  const DAY = 864e5;
  const subjects = () => S.subjects || [];
  const subjOf = d => (d.subject && subjects().find(x => x.id === d.subject)) || null;
  const safeCol = c => (/^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([\d\s.,%]+\))$/i.test(String(c || '')) ? c : 'var(--line-2)');
  const daysFromToday = key => Math.round((new Date(key + 'T00:00') - new Date(today() + 'T00:00')) / DAY);
  function seenOf(id) { // when this deck (or one of its sub-decks) was last reviewed
    let ts = 0; dUnder(id).forEach(k => { const d = deckById(k); if (d && d.seen > ts) ts = d.seen; });
    if (!ts) allCards(id).forEach(c => { if (c.reps && c.updated > ts) ts = c.updated; }); // decks reviewed before 3.91
    return ts;
  }
  function seenTxt(ts) {
    if (!ts) return '';
    const n = -daysFromToday(ML.dayKey ? ML.dayKey(new Date(ts)) : new Date(ts).toISOString().slice(0, 10));
    if (n <= 0) return t('fc_seen_today');
    if (n === 1) return t('fc_seen_yday');
    if (n < 7) return t('fc_seen_wd', { d: new Date(ts).toLocaleDateString(S.lang === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'long' }) });
    return t('fc_seen_ago', { n });
  }
  function examFor(subjId, ids) {
    const td = today();
    return (ST().exams || []).filter(x => x.date >= td && ((subjId && x.subject === subjId) || (x.deckId && ids.has(x.deckId)))).sort((a, b) => a.date.localeCompare(b.date))[0] || null;
  }
  const examTxt = x => { const n = daysFromToday(x.date); return n <= 0 ? t('fc_exam_today') : n === 1 ? t('fc_exam_tom') : t('fc_exam_in', { n }); };
  // C1: every due card of every deck in one review. Most overdue first; cards due the same day are shuffled, so subjects mix.
  // Each deck keeps its own limit of new cards, and its new cards come last, taken in turn from each deck.
  function queueAllCards(only) { // only: a Set of deck ids (a folder), else every deck
    const old = [], fresh = [];
    ST().decks.forEach(d => {
      if (only && !only.has(d.id)) return;
      const cs = deckCards(d.id).filter(isDue), lim = newPerOf(d.id);
      cs.forEach(c => { if (c.reps) old.push(c); });
      fresh.push(cs.filter(c => !c.reps).slice(0, lim || Infinity));
    });
    shuffle(old).sort((a, b) => (a.due || '').localeCompare(b.due || ''));
    const out = old.slice();
    while (fresh.some(x => x.length)) fresh.forEach(x => { const c = x.shift(); if (c) out.push(c); });
    return out;
  }
  ML.studyDueAll = () => { const q = queueAllCards(); return { n: q.length, decks: new Set(q.map(c => c.deck)).size }; };
  /* X3 (3.115): due and new cards counted apart (« 10 à revoir · 18 nouvelles »); the queue still takes new cards up to the limit */
  const countsOf = id => { const q = queueFor(id), cs = new Map(allCards(id).map(c => [c.id, c])); let nw = 0; q.forEach(k => { const c = cs.get(k); if (c && !c.reps) nw++; }); return { due: q.length - nw, nw, all: q.length }; };
  const countTxt = n => [n.due ? tn('fc_due', n.due) : '', n.nw ? tn('fc_new_n', n.nw) : ''].filter(Boolean).join(' · ');
  // X2: one filled button per screen (Review all); a row's Review is quiet and says how many
  const quietRev = (id, n) => (n ? `<button type="button" class="small fc-qrev" data-fc-review="${esc(id)}">${esc(t('fc_review'))} <span>${n}</span></button>` : '');
  // B3: the Arrange mode shows a grip and up / down arrows on each row
  const ARR_ICON = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const GRIP = '<span class="og-grip" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></svg></span>';
  const arrBtns = (key, i, n) => `<span class="og-ud"><button type="button" class="icon-btn" data-fc-mv="${esc(key)}" data-dir="-1" aria-label="${esc(t('fc_up'))}"${i ? '' : ' disabled'}>${ARR_ICON('M6 15l6-6 6 6')}</button><button type="button" class="icon-btn" data-fc-mv="${esc(key)}" data-dir="1" aria-label="${esc(t('fc_down'))}"${i < n - 1 ? '' : ' disabled'}>${ARR_ICON('M6 9l6 6 6-6')}</button></span>`;
  /* 3.129 (Cards v2, option A): a row is one button (name, one line, the count of today's cards on the right, a chevron);
     Review lives in the deck. The Arrange mode keeps its grip and arrows. */
  const nTag = n => `<span class="fc2-n${n ? '' : ' z'}">${n || '–'}</span>`;
  function rowHtml(d, i, n, o = {}) {
    const all = allCards(d.id), cn = countsOf(d.id), kids = dKids(d.id).length, arr = !!view.arrange;
    const line = o.line || [all.length ? (countTxt(cn) || t('fc_uptodate')) : '', tn('fc_cards_n', all.length), kids ? tn('fc_subs_n', kids) : '', seenTxt(seenOf(d.id))].filter(Boolean).join(' · ');
    return `<li class="fc-row fc2-row${d.color ? ' og-c' : ''}${arr ? ' og-arr' : ''}${o.sub ? ' fc-sub' : ''}" data-og-id="k:${d.id}" style="${o.sub ? `--dep:${o.depth || 0};` : ''}${d.color ? `--pc:${ML.colorVar(d.color)}` : ''}">${arr ? GRIP : ''}<button type="button" class="fc2-open" data-fc-open="${d.id}"><span class="fc2-tx"><b>${esc(d.name)}</b><small>${esc(line)}</small></span>${arr ? '' : nTag(cn.all) + CHEV}</button>${arr ? arrBtns('k:' + d.id, i, n) : ''}</li>`;
  }
  /* ---------- Folders (3.115, A2): free folders of decks, like the Library's, with a colour and an order. S.study.folders
     [{ id, name, color, order }], a top-level deck says where it is with d.folder (sub-decks follow their parent). A folder
     that is gone reads as « no folder ». ---------- */
  const folders = () => (Array.isArray(ST().folders) ? ST().folders : (ST().folders = []));
  const folderById = id => folders().find(f => f.id === id);
  const fSorted = () => folders().slice().sort((a, b) => (a.order ?? 1e9) - (b.order ?? 1e9) || a.name.localeCompare(b.name, S.lang === 'fr' ? 'fr' : 'en'));
  const folderOf = d => (d.folder && folderById(d.folder) ? d.folder : '');
  const fDecks = fid => dKids('').filter(d => folderOf(d) === fid);
  const fUnder = fid => new Set(fDecks(fid).flatMap(d => [...dUnder(d.id)]));
  const fCount = fid => { const u = fUnder(fid), q = queueAllCards(u); return q.length; };
  const FOLDER_ICON = '<svg class="fc-ficon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/></svg>';
  const CHEV = '<svg class="fc-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  function folderMeta(f) {
    const ds = fDecks(f.id), subs = ds.reduce((a, d) => a + dTree(d.id).length, 0), ex = examFor(null, fUnder(f.id)) || ds.map(d => d.subject && examFor(d.subject, new Set())).filter(Boolean).sort((a, b) => a.date.localeCompare(b.date))[0];
    let seen = 0; ds.forEach(d => { const s = seenOf(d.id); if (s > seen) seen = s; });
    return [ds.length ? tn('fc_fdecks', ds.length) : t('fc_fempty_s'), subs ? tn('fc_subs_n', subs) : '', ex ? examTxt(ex) : seenTxt(seen)].filter(Boolean).join(' · ');
  }
  function folderRow(f, i, n) {
    const c = fCount(f.id), arr = !!view.arrange, col = ML.colorVar(f.color);
    return `<li class="fc-frow fc2-row${arr ? ' og-arr' : ''}" data-og-id="f:${f.id}"${col ? ` style="--pc:${col}"` : ''}>${arr ? GRIP : ''}<button type="button" class="fc2-open" data-fc-fopen="${f.id}">${FOLDER_ICON}<span class="fc2-tx"><b>${esc(f.name)}</b><small>${esc(folderMeta(f))}</small></span>${arr ? '' : nTag(c) + CHEV}</button>${arr ? arrBtns('f:' + f.id, i, n) : ''}</li>`;
  }
  const newFolderHtml = () => (view.fNew ? `<form class="fc-newdeck fc-fform" id="fc-newfolder" autocomplete="off"><input type="text" maxlength="40" placeholder="${esc(t('fc_fname_ph'))}" aria-label="${esc(t('fc_fname_ph'))}" required><button type="submit" class="small primary">${esc(t('fc_create'))}</button></form>`
    : `<button type="button" class="ghost small fc-fnew" data-fc-fnew>${esc(t('fc_fnew'))}</button>`);
  const arrHead = () => (view.arrange ? `<div class="og-arrbar"><span>${esc(t('fc_arr_hint'))}</span><button type="button" class="small primary" data-fc-arrange>${esc(t('fc_arr_done'))}</button></div>` : '');
  /* 3.129 (Cards v2, option A « La file d'abord »): what to review comes first (Review all + the three decks that press
     most), then every folder and deck as quiet rows with today's count on the right. One « + » menu holds New deck, New
     folder, Import, Arrange and the two review options; « Find a deck » filters every deck at any depth. */
  const topOf = d => { let x = d; for (let k = 0; k < 20 && dParent(x); k++) x = deckById(dParent(x)); return x; };
  const tintOf = d => { if (d.color) return ML.colorVar(d.color); const top = topOf(d), f = folderById(folderOf(top)); if (top.color) return ML.colorVar(top.color); if (f && f.color) return ML.colorVar(f.color); const s = subjOf(top); return s ? safeCol(s.color) : ''; };
  const whereOf = d => { const top = topOf(d), f = folderById(folderOf(top)), s = subjOf(top); return [top !== d ? top.name : '', f ? f.name : s ? s.name : ''].filter(Boolean).join(' › '); };
  function urgentDecks(q) {
    const by = new Map(); q.forEach(c => { const e = by.get(c.deck) || { n: 0, due: '9', nw: 0 }; e.n++; if (!c.reps) e.nw++; else if ((c.due || '') < e.due) e.due = c.due || ''; by.set(c.deck, e); });
    const exOf = new Map();
    by.forEach((e, id) => { const d = deckById(id); if (!d) { by.delete(id); return; } const top = topOf(d); exOf.set(id, examFor(top.subject, dUnder(top.id))); });
    return [...by.entries()].map(([id, e]) => ({ d: deckById(id), ex: exOf.get(id), ...e }))
      .sort((a, b) => ((a.ex ? a.ex.date : '9') .localeCompare(b.ex ? b.ex.date : '9')) || (a.nw === a.n) - (b.nw === b.n) || a.due.localeCompare(b.due) || b.n - a.n);
  }
  const DOC_ICON = '<svg class="fc2-dic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/></svg>';
  function findHtml() {
    const q = norm(view.dq || ''); if (!q) return '';
    const hits = dTree().map(x => x.d).filter(d => norm(d.name).includes(q) || norm(whereOf(d)).includes(q));
    return hits.length ? `<ul class="fc-decks fc2-list">${hits.slice(0, 60).map((d, i) => rowHtml(d, i, hits.length, { line: [whereOf(d), countTxt(countsOf(d.id)) || t('fc_uptodate')].filter(Boolean).join(' · ') })).join('')}</ul>` : `<p class="hint">${esc(t('fc2_find_none'))}</p>`;
  }
  function decksHtml() {
    const D = ST(), tops = dKids(''), q = queueAllCards();
    const nDecks = new Set(q.map(c => c.deck)).size, mins = Math.max(1, Math.round(q.length * 20 / 60)); // about 20 s a card
    const head = `<div class="fc-head fc2-head"><h3 class="fc-title">${esc(t('tab_cards'))}</h3><button type="button" class="icon-btn fc2-plus" data-fc-plus aria-haspopup="menu" aria-label="${esc(t('fc2_new'))}" title="${esc(t('fc2_new'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>`;
    const form = view.newOpen || !D.decks.length ? `<form class="fc-newdeck" id="fc-newdeck" autocomplete="off"><input type="text" maxlength="60" placeholder="${esc(t('fc_new_deck_ph'))}" aria-label="${esc(t('fc_new_deck_ph'))}" required><button type="submit" class="primary small">${esc(t('fc_create'))}</button></form>` : '';
    const ff = view.fNew ? newFolderHtml() : '';
    if (!D.decks.length) return `${head}${form}${ff}<p class="hint">${esc(t('fc_none'))}</p>`;
    let today = '';
    if (q.length) {
      const urg = urgentDecks(q), top3 = urg.slice(0, 3), more = urg.length - top3.length;
      today = `<section class="fc2-today"><h4 class="fc2-lab">${esc(t('fc2_today'))}</h4>
        <div class="fc2-big"><b>${esc(tn('fc_cards_n', q.length))}</b><small>${esc(t('fc_about', { m: mins }) + ' · ' + tn('fc_n_decks', nDecks))}</small></div>
        <button type="button" class="primary fc2-go" data-fc-review="*">${esc(t('fc_all_due'))}</button>
        <ul class="fc-decks fc2-list fc2-urg">${top3.map(u => { const col = tintOf(u.d);
          const line = [whereOf(u.d), u.ex ? examTxt(u.ex) : u.nw === u.n ? tn('fc_new_n', u.nw) : seenTxt(seenOf(u.d.id))].filter(Boolean).join(' · ');
          return `<li class="fc2-row"${col ? ` style="--pc:${col}"` : ''}><button type="button" class="fc2-open" data-fc-open="${u.d.id}"><i class="fc2-dot"></i><span class="fc2-tx"><b>${esc(u.d.name)}</b><small>${esc(line)}</small></span>${nTag(u.n)}${CHEV}</button></li>`; }).join('')}</ul>
        ${more > 0 ? `<p class="fc2-note">${esc(tn('fc2_more_n', more))}</p>` : ''}</section>`;
    } else today = `<p class="hint fc-alldone">${esc(t('fc_alldone'))}</p>`;
    const sorted = arr => arr.slice().sort((a, b) => (a.order ?? 1e9) - (b.order ?? 1e9) || a.name.localeCompare(b.name, S.lang === 'fr' ? 'fr' : 'en'));
    const ul = arr => { const s = sorted(arr); return `<ul class="fc-decks fc2-list">${s.map((d, i) => rowHtml(d, i, s.length)).join('')}</ul>`; };
    const fs = fSorted(), loose = tops.filter(d => !folderOf(d));
    // X5: the drag hint shows until the first arrangement, then lives in the Arrange mode
    const hint = !D.arranged && !view.arrange && tops.length > 1 ? `<p class="og-hint">${esc(t('og_drag_hint'))}</p>` : '';
    const finding = view.findOpen && !view.arrange;
    const lh = `<div class="fc-lh fc2-lh"><h4 class="fc2-lab">${esc(t('fc2_all'))}</h4>${view.arrange ? '' : `<button type="button" class="link fc2-findbtn" data-fc-find aria-expanded="${!!finding}">${esc(t(finding ? 'cancel' : 'fc2_find'))}</button>`}</div>
      ${finding ? `<input type="search" id="fc-dfind" maxlength="60" placeholder="${esc(t('fc2_find'))}" aria-label="${esc(t('fc2_find'))}" value="${esc(view.dq || '')}" autocomplete="off">` : ''}${arrHead()}${hint}`;
    let list;
    if (fs.length) list = `<ul class="fc-folders fc2-list">${fs.map((f, i) => folderRow(f, i, fs.length)).join('')}</ul>`
      + (loose.length ? `${view.arrange ? `<h4 class="fc2-lab" data-drop-into="f:">${esc(t('fc_nofolder'))}</h4>` : ''}<div data-drop-into="f:">${ul(loose)}</div>` : view.arrange ? `<p class="hint fc-dropnote" data-drop-into="f:">${esc(t('fc_fdrop'))}</p>` : '');
    else list = ul(tops);
    return `${head}${form}${ff}${today}<section class="fc2-all">${lh}<div id="fc-dlist">${finding && view.dq ? findHtml() : list}</div></section>`;
  }
  // The « + » menu of the deck list
  function plusItems() {
    const tops = dKids(''), fs = folders(), bySubj = !fs.length && tops.some(d => subjOf(d));
    return [
      { label: t('fc2_m_deck'), fn: () => { view.newOpen = true; renderTool(); const i = root.querySelector('#fc-newdeck input'); if (i) i.focus(); } },
      { label: t('fc2_m_folder'), fn: () => { view.fNew = true; renderTool(); const i = root.querySelector('#fc-newfolder input'); if (i) i.focus(); } },
      bySubj ? { label: t('fc_ffrom'), fn: () => foldersFromSubjects() } : null,
      { label: t('fc2_m_import'), fn: () => { view = { kind: 'import', deckId: null, target: 'new', text: '', parsed: null }; renderTool(); } },
      tops.length + fs.length > 1 ? { label: t('fc_arrange'), fn: () => { view.arrange = true; view.findOpen = false; renderTool(); } } : null,
      { sep: true },
      narrow() ? null : { label: t(reviewMode() === 'full' ? 'fc2_rev_panel' : 'fc2_rev_full'), fn: () => { ST().reviewMode = reviewMode() === 'full' ? 'panel' : 'full'; save(); } },
      { label: t(simple() ? 'fc_to_four' : 'fc_to_simple'), fn: () => { ST().simple = !simple(); save(); } },
    ];
  }
  // One folder opened: its decks with their sub-decks, Review the folder, + Deck in this folder
  function folderHtml(fid) {
    const f = folderById(fid), ds = fDecks(fid), c = fCount(fid), arr = !!view.arrange;
    const rows = ds.map((d, i) => rowHtml(d, i, ds.length) + (arr ? '' : dTree(d.id).map(x => { const k = x.d;
      return rowHtml(k, 0, 1, { sub: true, depth: x.depth, line: [countTxt(countsOf(k.id)) || t('fc_uptodate'), tn('fc_cards_n', allCards(k.id).length)].join(' · ') }); }).join(''))).join('');
    return `<div class="fc-head fc-fhead fc2-dhead"><button type="button" class="ghost small" data-fc-back data-drop-into="f:">‹ ${esc(t('tab_cards'))}</button><span class="fc2-sp"></span>
        <button type="button" class="small ghost fc-optsbtn" data-og-id="f:${fid}" data-fc-menu aria-label="${esc(t('fc_opts'))}" title="${esc(t('fc_opts'))}">···</button></div>
      ${view.fRen ? `<form id="fc-fren" class="fc-renform" autocomplete="off"><input type="text" maxlength="40" value="${esc(f.name)}" aria-label="${esc(t('fc_c_ren'))}" required><button type="submit" class="small primary">OK</button></form>`
        : `<h3 class="fc-ftitle fc2-title"${f.color ? ` style="--pc:${ML.colorVar(f.color)}"` : ''}>${FOLDER_ICON}<span>${esc(f.name)}</span></h3>`}
      <small class="fc2-line">${esc(folderMeta(f))}</small>
      ${c ? `<button type="button" class="primary fc2-go" data-fc-review="f:${fid}">${esc(t('fc_frev'))} · ${c}</button>` : ''}
      ${arrHead()}
      ${ds.length ? `<ul class="fc-decks fc-ftree fc2-list">${rows}</ul>` : `<p class="hint">${esc(t('fc_fempty'))}</p>`}
      ${ds.length > 1 && !arr ? `<button type="button" class="link fc2-arrlink" data-fc-arrange>${esc(t('fc_arrange'))}</button>` : ''}
      ${arr ? '' : view.newOpen ? `<form class="fc-newdeck" id="fc-newdeck" autocomplete="off"><input type="text" maxlength="60" placeholder="${esc(t('fc_new_deck_ph'))}" aria-label="${esc(t('fc_new_deck_ph'))}" required><button type="submit" class="primary small">${esc(t('fc_create'))}</button></form>`
        : `<button type="button" class="ghost small fc-fnew" data-fc-new>${esc(t('fc_fadd'))}</button>`}`;
  }
  function deckHtml(id) {
    const d = ST().decks.find(x => x.id === id), cs = deckCards(id), due = queueFor(id).length, up = deckById(dParent(d)), kids = dKids(id), mine = dUnder(id);
    const dest = dTree().filter(x => !mine.has(x.d.id)), total = allCards(id).length, fo = !up && folderById(folderOf(d));
    const backTo = up ? '← ' + esc(up.name) : fo ? '← ' + esc(fo.name) : esc(t('fc_back'));
    // X6 (3.115): the actions on top, the forms open on demand, the deck's settings behind ···
    const set = view.set ? `<div class="fc-setpanel" id="fc-setpanel">
        ${!up ? `<label class="fc-newper"><span>${esc(t('fc_folder'))}</span><select id="fc-folder"><option value="">${esc(t('fc_folder_none'))}</option>${fSorted().map(f => `<option value="${esc(f.id)}" ${folderOf(d) === f.id ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}<option value="__new">${esc(t('fc_fnew_opt'))}</option></select></label>` : ''}
        ${!up ? `<label class="fc-newper"><span>${esc(t('fc_subject'))}</span><select id="fc-subj"><option value="">${esc(t('fc_subject_none'))}</option>${subjects().map(s => `<option value="${esc(s.id)}" ${d.subject === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}<option value="__new">${esc(t('fc_subject_new'))}</option></select></label>` : ''}
        ${ST().decks.length > 1 ? `<label class="fc-newper"><span>${esc(t('fc_in'))}</span><select id="fc-move"><option value="">${esc(t('fc_top'))}</option>${dest.map(x => `<option value="${esc(x.d.id)}" ${up === x.d ? 'selected' : ''}>${'   '.repeat(x.depth)}${esc(x.d.name)}</option>`).join('')}</select></label>` : ''}
        ${allCards(id).some(c => !c.reps) ? `<label class="fc-newper"><span>${esc(t('fc_new_per'))}</span><select id="fc-newper">${NEW_PER_CHOICES.map(n => `<option value="${n}" ${n === newPerOf(id) ? 'selected' : ''}>${n ? n : esc(t('fc_all'))}</option>`).join('')}</select></label>` : ''}
        <div class="fc-swatches" role="group" aria-label="${esc(t('og_color'))}"><span>${esc(t('og_color'))}</span>${['', ...ML.COLORS].map(c => `<button type="button" class="og-sw${c ? '' : ' og-none'}" data-fc-color="${c}" aria-pressed="${(d.color || '') === c}" aria-label="${esc(c ? t('og_color') + ' ' + c.slice(3) : t('og_nocolor'))}"${c ? ` style="--sw:var(--${c})"` : ''}></button>`).join('')}</div>
        ${docFieldHtml(d)}
        <div class="fc-setacts"><button type="button" class="small ghost" data-fc-subopen aria-expanded="${!!view.subOpen}">${esc(t('fc_add_sub'))}</button><button type="button" class="small ghost" data-fi-open="${id}">${esc(t('fi_btn'))}</button><button type="button" class="small ghost" data-fc-ren>${esc(t('fc_c_ren'))}</button>${ML.Rooms && ML.Rooms.active() ? `<button type="button" class="small ghost" data-room-deck="${id}">${esc(t('rm_share_in'))}</button>` : ''}
          <button type="button" class="small ghost danger" id="fc-del-deck"${kids.length ? ` title="${esc(t('fc_del_hint'))}"` : ''}>${esc(t('fc_del_deck'))}</button></div></div>` : '';
    // 3.129 (Cards v2): back and ··· on top, the deck's name and counts, where its cards come from, one big Review, then Quiz and + Card
    const cn = countsOf(id);
    return `<div class="fc-head fc2-dhead"><button type="button" class="ghost small" data-fc-back>${backTo}</button><span class="fc2-sp"></span>
        <button type="button" class="small ghost fc-optsbtn" data-fc-set aria-expanded="${!!view.set}" aria-label="${esc(t('fc_settings'))}" title="${esc(t('fc_settings'))}">···</button></div>
      ${view.ren ? `<form id="fc-ren" class="fc-renform" autocomplete="off"><input type="text" maxlength="60" value="${esc(d.name)}" aria-label="${esc(t('fc_c_ren'))}" required><button type="submit" class="small primary">OK</button></form>` : `<h3 class="fc2-title">${d.color ? `<i class="og-dot" style="--pc:${ML.colorVar(d.color)}"></i>` : ''}<span>${esc(d.name)}</span></h3>`}
      <small class="fc2-line">${esc([countTxt(cn) || (total ? t('fc_uptodate') : ''), tn('fc_cards_n', total)].filter(Boolean).join(' · '))}</small>
      ${srcHtml(d)}
      ${set}
      ${due ? `<button type="button" class="primary fc2-go" data-fc-review="${id}">${esc(t('fc_review'))} · ${due}</button>` : ''}
      <div class="fc2-two"><button type="button" class="small" data-qzstart="${id}" ${total >= 2 ? '' : 'disabled'}>${esc(t('qz_start'))}</button><button type="button" class="small" data-fc-addopen aria-expanded="${!!view.addOpen}">${esc(t('fc_add_card'))}</button></div>
      ${view.subOpen ? `<form class="fc-newdeck fc-subform" id="fc-subdeck" autocomplete="off"><input type="text" maxlength="60" placeholder="${esc(t('fc_sub_ph'))}" aria-label="${esc(t('fc_sub_ph'))}" required><button type="submit" class="small primary">${esc(t('fc_create'))}</button></form>` : ''}
      ${view.addOpen ? `<form class="fc-add" id="fc-add" autocomplete="off">
        <textarea name="front" rows="2" maxlength="${FRONT_MAX}" placeholder="${esc(t('fc_front'))}" required></textarea>
        <textarea name="back" rows="2" maxlength="${BACK_MAX}" placeholder="${esc(t('fc_backside'))}" required></textarea>
        <div class="fc-row"><button type="button" class="small ghost" data-fc-addopen>${esc(t('cancel'))}</button><button type="submit" class="primary small">${esc(t('fc_add'))}</button></div>
      </form>` : ''}
      ${kids.length ? `<h4 class="fc-h">${esc(t('fc_subs'))}</h4><ul class="fc-decks">${kids.map(k => { const n = allCards(k.id).length, cn = countsOf(k.id); return `<li data-og-id="k:${k.id}"${k.color ? ` class="og-c" style="--pc:${ML.colorVar(k.color)}"` : ''}><button type="button" class="fc-deck-name" data-fc-open="${k.id}"><b>${esc(k.name)}</b><small>${esc([countTxt(cn), tn('fc_cards_n', n)].filter(Boolean).join(' · '))}</small></button>${CHEV}</li>`; }).join('')}</ul>` : ''}
      ${kids.length && cs.length ? `<h4 class="fc-h">${esc(tn('fc_in_this', cs.length))}</h4>` : ''}
      ${cs.length ? filterHtml(cs) : ''}
      ${cs.length > 12 ? `<input type="search" id="fc-find" maxlength="80" placeholder="${esc(t('fc_find'))}" value="${esc(view.find || '')}" autocomplete="off">` : ''}
      ${cs.length || !kids.length ? `<div id="fc-list-box">${cardListHtml(id)}</div>` : ''}`;
  }
  // A long deck shows in pages, so an import of thousands of cards stays fast
  const LIST_STEP = 60;
  /* C4 (3.91): inside a deck, filter by state and sort; « Often missed » = missed twice or more */
  const FILTERS = { all: () => true, due: c => c.reps && isDue(c), new: c => !c.reps, miss: c => (c.lapses || 0) >= 2 };
  function filterHtml(cs) {
    const f = FILTERS[view.filter] ? view.filter : 'all', n = k => cs.filter(FILTERS[k]).length, miss = n('miss');
    // 3.129: the four filters are one « Show » menu; the sort only shows on long decks
    return `<div class="fc-sortrow fc2-show"><label class="fc-newper"><span>${esc(t('fc2_show'))}</span><select id="fc-show">${Object.keys(FILTERS).map(k => `<option value="${k}" ${f === k ? 'selected' : ''}>${esc(t('fc_f_' + k))} · ${n(k)}</option>`).join('')}</select></label>
      ${cs.length > 12 ? `<label class="fc-newper"><select id="fc-sort" aria-label="${esc(t('fc_sort'))}">${['new', 'old', 'miss'].map(k => `<option value="${k}" ${(view.sort || 'new') === k ? 'selected' : ''}>${esc(t('fc_s_' + k))}</option>`).join('')}</select></label>` : ''}
      ${f === 'miss' && miss ? `<button type="button" class="small primary" data-fc-these>${esc(t('fc_review_these'))} · ${miss}</button>` : ''}</div>`;
  }
  function dueTxt(c) {
    if (!c.reps) return t('fc_new_card');
    if (isDue(c)) return t('fc_due_now');
    const n = daysFromToday(c.due);
    return n === 1 ? t('fc_in_tom') : n < 14 ? t('fc_in_d', { n }) : n < 60 ? t('fc_in_w', { n: Math.round(n / 7) }) : t('fc_in_m', { n: Math.round(n / 30) });
  }
  function listed(id) {
    const q = norm(view.find || ''), f = FILTERS[view.filter] || FILTERS.all;
    const all = deckCards(id).reverse().filter(c => f(c) && (!q || norm(c.front + ' ' + c.back).includes(q)));
    if (view.sort === 'old') all.reverse();
    else if (view.sort === 'miss') all.sort((a, b) => (b.lapses || 0) - (a.lapses || 0));
    return all;
  }
  function cardListHtml(id) {
    const all = listed(id), lim = view.limit || LIST_STEP, rest = all.length - lim;
    if (!all.length) return `<p class="hint">${esc(t(deckCards(id).length ? 'fc_f_none' : 'fc_empty'))}</p>`;
    return `<ul class="fc-list">${all.slice(0, lim).map(c => view.editing === c.id
      ? `<li class="editing"><form class="fc-edit" data-fc-edit="${c.id}"><textarea name="front" rows="2" maxlength="${FRONT_MAX}" required>${esc(c.front)}</textarea><textarea name="back" rows="2" maxlength="${BACK_MAX}" required>${esc(c.back)}</textarea>
          <div class="fc-row"><button type="button" class="small ghost" data-fc-cancel>${esc(t('cancel'))}</button><button type="submit" class="small primary">${esc(t('fc_save'))}</button></div></form></li>`
      // X7 (3.115): a tap on the card edits it; Delete waits behind its ··· (right-click / long press opens the same menu)
      : `<li class="fc-cardrow" data-fc-card="${c.id}"><button type="button" class="fc-cardtap" data-fc-edit-open="${c.id}" aria-label="${esc(t('fc_edit'))}"><span class="fc-q">${multiline(c.front)}</span><span class="fc-a">${multiline(c.back)}</span></button>
          <div class="fc-meta"><small>${esc(dueTxt(c))}${c.reps ? ' · ' + esc(c.lapses ? tn('fc_missed', c.lapses) : t('fc_never_missed')) : ''}</small>
          <button type="button" class="icon-btn fc-cmore" data-fc-cmenu aria-label="${esc(t('fc_card_menu'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg></button></div></li>`).join('')}</ul>
      ${rest > 0 ? `<button type="button" class="small ghost fc-more" data-fc-more>${esc(t('fc_show_more', { n: Math.min(rest, LIST_STEP) }))}</button>` : ''}`;
  }
  /* ---------- Where a review happens: a half-screen panel on phones and in the side panel; on a computer the right section or full screen, by choice ---------- */
  const stage = document.createElement('div');
  stage.id = 'fc-stage'; stage.hidden = true; stage.setAttribute('role', 'dialog'); stage.setAttribute('aria-modal', 'true');
  document.body.appendChild(stage);
  const htmlEl = document.documentElement, narrow = () => htmlEl.classList.contains('mnav-on') || innerWidth < 900;
  const inSession = () => view.kind === 'review' || view.kind === 'quiz';
  const reviewMode = () => (ST().reviewMode === 'full' ? 'full' : 'panel');
  // view.over: started from the document reader, which covers the right section
  const stageMode = () => (!inSession() ? null : narrow() ? 'sheet' : view.over || reviewMode() === 'full' ? 'full' : null);
  let stageOn = null, stageRelease = null, stageFrom = null;
  function syncStage(mode) {
    if (mode === stageOn) return false;
    if (!stageOn) { stageFrom = document.activeElement; stageRelease = ML.backClose(() => { stageRelease = null; leaveSession(); }); }
    stageOn = mode; stage.hidden = !mode; stage.className = 'fc-stage fc-m-' + (mode || 'off');
    htmlEl.classList.toggle('fc-stage-on', !!mode); htmlEl.classList.toggle('fc-full', mode === 'full');
    if (!mode) { if (stageRelease) stageRelease(); stageRelease = null; if (stageFrom && stageFrom.isConnected) stageFrom.focus({ preventScroll: true }); stageFrom = null; }
    return true;
  }
  function leaveSession() {
    clearTimeout(turning); turning = 0;
    const was = view;
    const fid = String(was.id || '').startsWith('f:') && folderById(was.id.slice(2)) ? was.id.slice(2) : '';
    view = fid ? { kind: 'folder', id: fid } : was.kind === 'review' && was.done === 0 && was.queue.length && ST().decks.some(d => d.id === was.id) ? { kind: 'deck', id: was.id } : { kind: 'decks' };
    renderTool(); emit('study:closed');
  }
  const clockHtml = () => {
    const run = ML.running && ML.running(), rem = ML.remainingNow ? ML.remainingNow() : 0, started = run || rem < (S.total || 0) - .5;
    return `<span id="fc-tstate">${esc(t(run ? 'fc_running' : started ? 'fc_paused' : 'fc_ready'))}</span><b id="fc-tclock">${esc(($('clock') || {}).textContent || '')}</b><button type="button" class="small ghost" data-fc-timer>${esc(t(run ? 'pause' : started ? 'resume' : 'lock_in'))}</button>`;
  };
  const stageHtml = mode => {
    const body = view.kind === 'review' ? reviewHtml() : quizHtml();
    return mode === 'sheet'
      ? `<div class="fc-clockbar">${clockHtml()}</div><div class="fc-sheet" id="fc-sheet"><div class="fc-grab" data-fc-grab></div>${body}</div>`
      : `<div class="fc-full-in"><div class="fc-clockbar">${clockHtml()}</div>${body}</div>`;
  };
  const refreshClock = () => { const bar = stageOn && stage.querySelector('.fc-clockbar'); if (bar) bar.innerHTML = clockHtml(); };
  on('tick', refreshClock); on('timer', refreshClock);
  on('session', () => { if (stageOn) leaveSession(); }); // the end of a session needs the screen
  // Drag the panel down to close it
  let drag = null;
  stage.addEventListener('pointerdown', e => { if (e.target.closest('[data-fc-grab]')) { drag = { y: e.clientY, el: $('fc-sheet') }; e.target.setPointerCapture(e.pointerId); } });
  stage.addEventListener('pointermove', e => { if (drag && drag.el) drag.el.style.transform = `translateY(${Math.max(0, e.clientY - drag.y)}px)`; });
  const dragEnd = e => { if (!drag) return; const dy = e.clientY - drag.y, el = drag.el; drag = null; if (el) el.style.transform = ''; if (dy > 80) leaveSession(); };
  stage.addEventListener('pointerup', dragEnd); stage.addEventListener('pointercancel', () => { if (drag && drag.el) drag.el.style.transform = ''; drag = null; });
  addEventListener('resize', () => { if (inSession() && stageMode() !== stageOn) renderTool(); });
  const modeBtn = () => (stageOn === 'sheet' || narrow() || view.over ? '' : `<button type="button" class="small ghost fc-modebtn" data-fc-mode>${esc(t(reviewMode() === 'full' ? 'fc_to_panel' : 'fc_to_full'))}</button>`);
  function reviewHtml() {
    const id = view.queue[0], c = id && ST().cards.find(x => x.id === id);
    if (!c) {
      return `<div class="fc-review fc-done"><h3>${esc(t('fc_done_h'))}</h3><p>${view.done ? esc(t('fc_done_p', { n: view.done, xp: view.xp || 0 })) : esc(t('fc_nothing'))}</p>
        <button type="button" class="primary small" data-fc-back>${esc(t('fc_back'))}</button></div>`;
    }
    const opts = [1, 2, 3, 4].map(q => ({ q, s: schedule(c, q) })), left = view.queue.length, pct = view.total ? Math.max(0, 1 - left / view.total) * 100 : 0;
    // Both sides are always in the page: flipping only changes a class, so nothing is redrawn and nothing jumps
    return `<div class="fc-review ${view.shown ? 'shown' : ''}" id="fc-review">
      <div class="fc-top"><button type="button" class="ghost small" data-fc-back>${esc(t('fc_back'))}</button><i class="fc-prog"><em style="width:${pct.toFixed(1)}%"></em></i><span class="chip">${esc(t('fc_left', { n: left }))}</span>${modeBtn()}</div>
      <div class="fc-card" id="fc-card" data-fc-flip role="button" tabindex="0" aria-label="${esc(t('fc_show'))}"><div class="fc-turn">
        <div class="fc-side fc-side-q"><div class="fc-face">${multiline(c.front)}</div></div>
        <div class="fc-side fc-side-a"><div class="fc-face fc-q-mini">${multiline(c.front)}</div><hr><div class="fc-face fc-answer">${multiline(c.back)}</div></div>
      </div></div>
      <div class="fc-acts">
        <button type="button" class="primary fc-show" data-fc-show>${esc(t('fc_show'))}</button>
        ${simple() ? `<div class="fc-rate fc-rate-one"><button type="button" class="primary" data-fc-rate="3"><b>${esc(t('fc_next'))}</b></button></div>` : ''}
        <div class="fc-rate"${simple() ? ' hidden' : ''}>${opts.map(({ q, s }) => `<button type="button" class="r${q}" data-fc-rate="${q}"><b>${esc(t(['', 'fc_again', 'fc_hard', 'fc_good', 'fc_easy'][q]))}</b><small>${esc(ivlLabel(s.ivl))}</small></button>`).join('')}</div>
      </div>
      <div class="fc-foot"><p class="hint fc-keys">${esc(t(simple() ? 'fc_keys_s' : 'fc_keys'))}</p>${simple() ? `<button type="button" class="link fc-miss" data-fc-rate="1">${esc(t('fc_again'))}</button>` : ''}<button type="button" class="link" data-fc-simple="${simple() ? 0 : 1}">${esc(t(simple() ? 'fc_to_four' : 'fc_to_simple'))}</button>${view.last ? `<button type="button" class="link" data-fc-undo>${esc(t('fc_undo'))}</button>` : ''}</div>
    </div>`;
  }

  /* ---------- Import: a file or pasted text (Anki and Quizlet exports, CSV, Markdown tables, Q:/A: blocks, JSON from Claude) ---------- */
  const HTML_RE = /<\/?(br|div|p|span|b|i|u|img|ul|ol|li|sub|sup|a|font|strong|em|table|tr|td)\b[^>]*>|&(nbsp|amp|lt|gt|quot|#\d+);/i;
  // DOMParser, not innerHTML: a file's <img onerror> must never run
  const htmlText = s => new DOMParser().parseFromString(s.replace(/<br\s*\/?>|<\/(div|p|li|tr)>/gi, '\n'), 'text/html').body.textContent;
  const cleanSide = v => { let s = v == null ? '' : String(v); if (HTML_RE.test(s)) s = htmlText(s); return s.replace(/\[sound:[^\]]*\]/g, '').replace(/\n{3,}/g, '\n\n').trim(); };
  const toCards = list => (list || []).map(x => {
    const o = Array.isArray(x) ? { f: x[0], b: x[1] } : x && typeof x === 'object' ? { f: x.front ?? x.q ?? x.question ?? x.term ?? x.recto ?? x.prompt, b: x.back ?? x.a ?? x.answer ?? x.definition ?? x.verso ?? x.response } : {};
    return { front: cleanSide(o.f), back: cleanSide(o.b) };
  }).filter(c => c.front && c.back);
  function decksFromJson(j) {
    const named = o => ({ name: String(o.deck || o.name || o.title || '').slice(0, 60), cards: toCards(o.cards || o.flashcards) });
    if (Array.isArray(j)) return j[0] && (j[0].cards || j[0].flashcards) ? j.map(named) : [{ name: '', cards: toCards(j) }];
    if (!j || typeof j !== 'object') return null;
    if (Array.isArray(j.decks)) return j.decks.map(named);
    if (j.cards || j.flashcards) return [named(j)];
    const vals = Object.entries(j);
    return vals.length && vals.every(([, v]) => typeof v === 'string') ? [{ name: '', cards: toCards(vals) }] : null;
  }
  function jsonIn(text) { // a reply from Claude may wrap the JSON in a code fence or a sentence
    const fence = /```[\w-]*\s*\n([\s\S]*?)```/.exec(text), raw = fence ? fence[1] : text;
    const a = raw.search(/[[{]/), b = Math.max(raw.lastIndexOf(']'), raw.lastIndexOf('}'));
    if (a < 0 || b <= a || !/^\s*["{[\]]/.test(raw.slice(a + 1))) return null;
    try { return JSON.parse(raw.slice(a, b + 1).replace(/,\s*([}\]])/g, '$1')); } catch (e) { return null; }
  }
  // A quote only opens a field if it closes right before a separator or a line end, so a lone " can't swallow the lines after it
  const closesField = (text, i, sep) => { for (let j = i + 1; j < text.length; j++) if (text[j] === '"') { if (text[j + 1] === '"') j++; else { const n = text[j + 1]; return n === undefined || n === sep || n === '\n' || n === '\r'; } } return false; };
  function csvRows(text, sep) { // quoted fields may hold the separator and line breaks (Anki does this)
    const rows = []; let row = [], cur = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
      else if (ch === '"' && !cur.trim() && closesField(text, i, sep)) { q = true; cur = ''; }
      else if (ch === sep) { row.push(cur); cur = ''; }
      else if (ch === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else if (ch !== '\r') cur += ch;
    }
    row.push(cur); rows.push(row);
    return rows.filter(r => r.some(c => c.trim()));
  }
  const HEAD_RE = /^(question|questions|front|recto|term|terme|q|prompt)$/i;
  function parseDeck(text0, ext) {
    const text = text0.replace(/^\uFEFF/, '').replace(/\0/g, '').replace(/\r\n?/g, '\n').trim();
    if (!text) return { decks: [], skipped: 0, total: 0 };
    const done = (decks, skipped = 0) => { decks = decks.filter(d => d.cards.length); return { decks, skipped, total: decks.reduce((n, d) => n + d.cards.length, 0) }; };
    if (ext === 'json' || /^\s*[[{]|```/.test(text)) { const j = jsonIn(text), ds = j && decksFromJson(j); if (ds && ds.some(d => d.cards.length)) return done(ds); }
    // Anki's file headers
    let sep = null, deck = ''; const drop = new Set(), body = [];
    const SEPS = { tab: '\t', comma: ',', semicolon: ';', pipe: '|', space: ' ' };
    text.split('\n').forEach(l => {
      let m;
      if ((m = /^#separator:(.+)$/i.exec(l))) sep = SEPS[m[1].trim().toLowerCase()] || m[1];
      else if ((m = /^#deck:(.+)$/i.exec(l))) deck = m[1].trim();
      else if ((m = /^#(?:guid|notetype|deck|tags) column:(\d+)/i.exec(l))) drop.add(+m[1] - 1);
      else if (!/^#\w[\w ]*:/.test(l)) body.push(l);
    });
    let src = body.join('\n'), lines = body.filter(l => l.trim());
    // Q: … / A: … blocks, numbered or not, the answer on its own line or on the question's
    const QRE = /^\s*(?:[-*]\s*)?\*{0,2}(?:Q\s*\d*|Question\s*\d*|Recto|Front|Terme?)\*{0,2}\s*[:.)]\*{0,2}\s*/i, ARE = /^\s*(?:[-*]\s*)?\*{0,2}(?:A\s*\d*|R\s*\d*|Answer\s*\d*|R[ée]ponse\s*\d*|Verso|Back|D[ée]finition)\*{0,2}\s*[:.)]\*{0,2}\s*/i;
    const INLINE_A = /\s(?=(?:A\d*|R|Answer|Réponse|Reponse|Verso|Back)\s*:\s)/; // case-sensitive: "il y a : trois" stays in the question
    const qa = lines.flatMap(l => (QRE.test(l) ? l.split(INLINE_A) : [l]));
    if (qa.some(l => QRE.test(l)) && qa.some(l => ARE.test(l))) {
      const out = []; let cur = null, side = '';
      qa.forEach(l => {
        if (QRE.test(l)) { cur = { front: l.replace(QRE, ''), back: '' }; out.push(cur); side = 'front'; }
        else if (ARE.test(l) && cur) { cur.back = l.replace(ARE, ''); side = 'back'; }
        else if (cur) cur[side] += '\n' + l.trim();
      });
      const cards = toCards(out);
      return done([{ name: deck, cards }], out.length - cards.length);
    }
    // Quizlet can put every card on one line, with ; between them
    if (!sep && lines.length === 1 && (src.match(/;/g) || []).length >= 2) { lines = src.split(';').filter(l => l.trim()); src = lines.join('\n'); }
    // Markdown table
    if (lines.filter(l => /^\s*\|.*\|\s*$/.test(l)).length >= lines.length * .6) {
      const rows = lines.filter(l => /\|/.test(l) && !/^[\s|:-]+$/.test(l)).map(l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()));
      if (rows[0] && HEAD_RE.test(rows[0][0])) rows.shift();
      const cards = toCards(rows);
      return done([{ name: deck, cards }], rows.length - cards.length);
    }
    // Lines with a separator: quoted CSV for tab, comma and semicolon; the first occurrence for the others, so an answer may contain it
    const share = s => lines.filter(l => l.includes(s)).length / lines.length;
    const tabs = lines.filter(l => l.trim().includes('\t')).length / lines.length; // lower bar: a Quizlet answer may run over several lines
    if (!sep) sep = tabs >= .3 ? '\t' : ext === 'csv' && share(';') > share(',') ? ';' : ext === 'csv' ? ',' : share(';') >= .6 ? ';' : ['::', ' | ', '->', '→', ' = ', ' – ', ' — ', ' - ', ': '].find(s => share(s) >= .6) || null;
    if (!sep) {
      // Blocks split by an empty line: the first line is the question, the rest the answer
      const blocks = src.split(/\n\s*\n/).map(b => b.split('\n').map(l => l.trim()).filter(Boolean)).filter(b => b.length);
      if (blocks.length >= 2 && blocks.filter(b => b.length >= 2 && b[0].length <= 300).length >= blocks.length * .8) {
        const cards = toCards(blocks.map(b => [b[0], b.slice(1).join('\n')]));
        return done([{ name: deck, cards }], blocks.length - cards.length);
      }
      if (lines.filter(l => l.split(',').length === 2).length >= lines.length * .8) sep = ',';
    }
    if (!sep) return done([], lines.length);
    let rows;
    if (sep === '\t' || sep === ',' || (sep === ';' && ext === 'csv')) {
      rows = csvRows(src, sep);
      // Quizlet doesn't quote: a line without a tab carries on the answer above
      if (sep === '\t') rows = rows.reduce((out, r) => { const p = out[out.length - 1]; if (r.length === 1 && p && p.length > 1) p[p.length - 1] += '\n' + r[0]; else out.push(r); return out; }, []);
      rows = rows.map(r => r.filter((_, i) => !drop.has(i)));
    } else {
      const bullet = /^\s*(?:[-*•]|\d+[.)])\s+/;
      rows = lines.map(l => { const s = l.replace(bullet, ''), i = s.indexOf(sep); return i < 0 ? [s] : [s.slice(0, i), s.slice(i + sep.length)]; });
    }
    if (rows[0] && HEAD_RE.test((rows[0][0] || '').trim())) rows.shift();
    const cards = toCards(rows);
    return done([{ name: deck, cards }], rows.length - cards.length);
  }
  ML.parseDeck = parseDeck;
  const cardKey = c => norm(c.front) + '\n' + norm(c.back);
  function importHtml() {
    const V = view;
    return `<div class="fc-head"><button type="button" class="ghost small" data-fc-back>${esc(t('fc_back'))}</button><h3>${esc(t('fi_h'))}</h3></div>
      <div class="fi-zone" id="fi-zone">
        <label class="fi-file"><input type="file" id="fi-input" accept=".txt,.csv,.tsv,.json,.md,.apkg,text/*,application/json"><span>${esc(t('fi_file'))}</span></label>
        <small>${esc(V.fileName || t('fi_drop'))}</small>
      </div>
      ${V.big ? `<p class="hint">${esc(t('fi_long'))}</p>` : `<textarea id="fi-text" rows="6" spellcheck="false" placeholder="${esc(t('fi_ph'))}">${esc(V.text || '')}</textarea>`}
      <div id="fi-preview">${importPreview()}</div>
      <details class="fi-claude"><summary>${esc(t('fi_claude'))}</summary>
        <p class="hint">${esc(t('fi_claude_p'))}</p>
        <pre>${esc(t('fi_prompt'))}</pre>
        <button type="button" class="small" data-fi-copy>${esc(t('fi_copy'))}</button>
      </details>`;
  }
  function importPreview() {
    const V = view, P = V.parsed;
    if (V.err) return `<p class="hint fi-err">${esc(V.err)}</p>`;
    if (!P || !(V.text || '').trim()) return '';
    if (!P.total) return `<p class="hint fi-err">${esc(t('fi_none'))}</p>`;
    const one = P.decks.length === 1, D = ST(), tgt = V.target || 'new', first = P.decks[0].cards;
    const inDeck = one && tgt !== 'new' ? new Set(deckCards(tgt).map(cardKey)) : null, dup = inDeck ? first.filter(c => inDeck.has(cardKey(c))).length : 0, n = P.total - dup;
    const facts = [t('fi_found', { n: P.total }), P.skipped ? t('fi_skip', { n: P.skipped }) : '', dup ? t('fi_dup', { n: dup }) : ''].filter(Boolean).join(' · ');
    return `<div class="fi-sum"><p class="fi-facts">${esc(facts)}</p>
      <ul class="fi-sample">${first.slice(0, 3).map(c => `<li><b>${esc(c.front.slice(0, 90))}</b><span>${esc(c.back.slice(0, 90))}</span></li>`).join('')}</ul>
      ${P.total > 3 ? `<small class="fi-more">${esc(t('fi_more', { n: P.total - Math.min(3, first.length) }))}</small>` : ''}
      ${one ? `<div class="fi-target"><label><span>${esc(t('fi_into'))}</span><select id="fi-target"><option value="new" ${tgt === 'new' ? 'selected' : ''}>${esc(t('fi_new'))}</option>${D.decks.map(d => `<option value="${d.id}" ${tgt === d.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select></label>
        ${tgt === 'new' ? `<label><span>${esc(t('fi_name'))}</span><input type="text" id="fi-name" maxlength="60" value="${esc(V.name || '')}"></label>` : ''}</div>`
      : `<ul class="fi-decks">${P.decks.map(d => `<li><b>${esc(d.name || t('fi_new'))}</b><small>${esc(tn('fc_cards_n', d.cards.length))}</small></li>`).join('')}</ul>`}
      <button type="button" class="primary" data-fi-go ${n ? '' : 'disabled'}>${esc(t('fi_go', { n }))}</button></div>`;
  }
  const importRefresh = () => { const el = $('fi-preview'); if (el) el.innerHTML = importPreview(); };
  function importParse() {
    const V = view; V.err = '';
    V.parsed = parseDeck(V.text || '', V.ext || '');
    const P = V.parsed; if (P.decks.length === 1 && !V.nameEdited) V.name = P.decks[0].name || V.fileBase || '';
    importRefresh();
  }
  // Text files come in UTF-8, UTF-16 (Notepad's "Unicode") or Windows-1252 (older Windows and Excel, where accents break if read as UTF-8)
  async function readText(file) {
    const b = new Uint8Array(await file.arrayBuffer()), dec = (enc, o) => new TextDecoder(enc, o).decode(b);
    const head = b.subarray(0, 4096); let odd = 0, even = 0;
    head.forEach((x, i) => { if (!x) { if (i % 2) odd++; else even++; } });
    const bom16 = b[0] === 0xFF && b[1] === 0xFE ? 'utf-16le' : b[0] === 0xFE && b[1] === 0xFF ? 'utf-16be' : odd > head.length * .3 ? 'utf-16le' : even > head.length * .3 ? 'utf-16be' : '';
    if (bom16) return dec(bom16);
    if (b.includes(0)) { const e = new Error('not text'); e.name = 'NotText'; throw e; } // a PDF or Word file renamed or dropped here
    try { return dec('utf-8', { fatal: true }); } catch (e) { return dec('windows-1252'); }
  }
  ML.readText = readText;
  const FILE_MAX = 50e6, SHOW_MAX = 200000; // only what becomes cards is kept, and a long text would freeze the text box
  async function importFile(file) {
    if (!file || view.kind !== 'import') return;
    const V = view, ext = (/\.(\w+)$/.exec(file.name) || [])[1] || '';
    V.err = ''; V.fileName = file.name; V.big = false;
    if (ext.toLowerCase() === 'apkg') { V.err = t('fi_apkg'); V.text = ''; V.parsed = null; return renderTool(); }
    if (file.size > FILE_MAX) { V.err = t('fi_big'); V.text = ''; V.parsed = null; return renderTool(); }
    try { V.text = await readText(file); } catch (e) { V.err = t('fi_err'); V.text = ''; V.parsed = null; return renderTool(); }
    if (view !== V) return;
    V.big = V.text.length > SHOW_MAX;
    V.ext = ext.toLowerCase(); V.fileBase = file.name.replace(/\.\w+$/, '').slice(0, 60); V.nameEdited = false;
    importParse(); renderTool();
  }
  function importCommit() {
    const V = view, P = V.parsed, D = ST(); if (!P || !P.total) return;
    const size = P.decks.reduce((a, d) => a + d.cards.reduce((b, c) => b + c.front.length + c.back.length + 130, 0), 0);
    if (!roomFor(size)) { toast(t('fi_full'), { ms: 6000 }); return; }
    const one = P.decks.length === 1; let n = 0, last = null;
    P.decks.forEach(pd => {
      const name = (one ? (V.name || '').trim() : '') || pd.name || t('fi_new');
      let deck = one && V.target && V.target !== 'new' ? D.decks.find(d => d.id === V.target) : D.decks.find(d => d.name === name);
      if (!deck) { deck = { id: uid(), name: name.slice(0, 60), created: Date.now() }; D.decks.push(deck); }
      const seen = new Set(deckCards(deck.id).map(cardKey));
      pd.cards.forEach(c => { const k = cardKey(c); if (seen.has(k)) return; seen.add(k); addCard(deck.id, c.front, c.back); n++; });
      last = deck;
    });
    save(); view = one ? { kind: 'deck', id: last.id } : { kind: 'decks' };
    renderTool(); toast(t('fc_bulk_done', { n }));
  }
  /* ---------- Quiz mode: multiple choice (other cards' answers as distractors) and typed answers ---------- */
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  function lev(a, b) { // edit distance, so a small typo still counts
    const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  const closeEnough = (given, want) => { const a = norm(given), b = norm(want); if (!a) return false; return a === b || lev(a, b) <= Math.max(1, Math.floor(b.length * 0.2)); };
  ML.answerMatches = closeEnough;
  const shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const ansKind = s => (/\b(1\d|20)\d\d\b/.test(s) ? 'year' : /^[^\p{L}]*\d/u.test(s) ? 'num' : 'text');
  function startQuiz(id) {
    const cs = allCards(id); if (cs.length < 2) return;
    // Weak and due cards first, then the rest, 10 questions at most
    const pool = shuffle(cs.slice()).sort((a, b) => ((b.lapses || 0) + (isDue(b) ? 1 : 0)) - ((a.lapses || 0) + (isDue(a) ? 1 : 0))).slice(0, 10);
    const qs = pool.map(c => {
      // 3.95: wrong choices of the same kind as the right one (a year with years, a number with numbers, a close length), never twice the same
      const seen = new Set([norm(c.back)]), cands = shuffle(cs.slice()).filter(x => { const k = norm(x.back); if (x.id === c.id || !k || seen.has(k)) return false; seen.add(k); return true; });
      const far = x => (ansKind(x.back) !== ansKind(c.back) ? 10 : 0) + Math.abs(Math.log((x.back.length + 1) / (c.back.length + 1)));
      const others = shuffle(cands.map(x => ({ x, f: far(x) })).sort((a, b) => a.f - b.f).slice(0, 5)).slice(0, 3).map(o => o.x.back);
      const mcq = others.length >= 2 && c.back.length <= 160 && Math.random() < 0.7;
      return { cardId: c.id, type: mcq ? 'mcq' : 'type', options: mcq ? shuffle([c.back, ...others]) : null };
    });
    view = { kind: 'quiz', id, qs, pos: 0, score: 0, answered: null, wrong: [], over: view.over }; renderTool();
  }
  function quizHtml() {
    const V = view, q = V.qs[V.pos];
    if (!q) {
      return `<div class="fc-review fc-done"><h3>${esc(t('qz_done'))}</h3><p class="qz-score"><b>${V.score}</b> / ${V.qs.length}</p><p>${esc(t('qz_xp', { xp: V.xp || 0 }))}</p>
        ${V.wrong.length ? `<button type="button" class="small" data-qzfix>${esc(t('qz_fix', { n: V.wrong.length }))}</button>` : ''}
        <button type="button" class="primary small" data-fc-back>${esc(t('fc_back'))}</button></div>`;
    }
    const c = ST().cards.find(x => x.id === q.cardId), A = V.answered;
    return `<div class="fc-review">
      <div class="fc-top"><button type="button" class="ghost small" data-fc-back>${esc(t('fc_back'))}</button><span class="chip">${V.pos + 1}/${V.qs.length} · ${V.score} ✓</span>${modeBtn()}</div>
      <div class="fc-card fc-still"><div class="fc-turn"><div class="fc-side"><div class="fc-face">${multiline(c.front)}</div></div></div></div>
      ${q.type === 'mcq' ? `<div class="qz-opts">${q.options.map((o, i) => `<button type="button" data-qzopt="${i}" class="${A ? (o === c.back ? 'ok' : A.chosen === i ? 'ko' : '') : ''}" ${A ? 'disabled' : ''}>${multiline(o)}</button>`).join('')}</div>`
        : `<form class="sr-form" id="qz-type" autocomplete="off"><input type="text" id="qz-in" maxlength="300" placeholder="${esc(t('qz_type_ph'))}" ${A ? 'disabled' : ''} value="${A ? esc(A.given) : ''}"><button type="submit" class="primary small" ${A ? 'disabled' : ''}>${esc(t('qz_check'))}</button></form>`}
      ${A ? `<p class="qz-verdict ${A.ok ? 'ok' : 'ko'}">${esc(A.ok ? t('qz_right') : t('qz_wrong'))}${!A.ok || q.type === 'type' ? `<br><small>${esc(t('qz_answer'))} : ${multiline(c.back)}</small>` : ''}</p>
        <button type="button" class="primary" data-qznext>${esc(V.pos + 1 < V.qs.length ? t('qz_next') : t('qz_finish'))}</button>` : ''}
    </div>`;
  }
  function quizAnswer(ok, extra) {
    const V = view, q = V.qs[V.pos];
    V.answered = Object.assign({ ok }, extra);
    if (ok) V.score++; else V.wrong.push(q.cardId);
    if (ML.sfx) ML.sfx(ok ? 'sub' : 'abandon');
    renderTool();
    if (view.qs[view.pos].type === 'type') { const n = document.querySelector('[data-qznext]'); if (n) n.focus(); }
  }
  function quizNext() {
    const V = view; V.pos++; V.answered = null;
    if (V.pos >= V.qs.length) { V.xp = Math.min(20, V.score * 2); if (V.xp) ML.addXp(V.xp); if (ML.sfx) ML.sfx('quest'); }
    renderTool();
    const i = $('qz-in'); if (i) i.focus();
  }
  // id '*' = every deck (C1); ids = a chosen set of cards (« Review these » on Often missed)
  function startReview(id, over, ids) { const queue = ids || (id === '*' ? queueAllCards().map(c => c.id) : String(id).startsWith('f:') ? queueAllCards(fUnder(id.slice(2))).map(c => c.id) : queueFor(id)); view = { kind: 'review', id, queue, total: queue.length, shown: false, done: 0, xp: 0, over: !!over || (view.over && inSession()) }; renderTool(); }
  function undoRate() {
    const L = view.last; if (!L || turning || view.kind !== 'review') return;
    const c = ST().cards.find(x => x.id === L.id); if (c) Object.assign(c, L.snap);
    const D = ST(); D.day = L.day; D.reviewed = L.reviewed;
    view.queue = L.queue; view.done = L.done; view.shown = true; view.last = null;
    save(); renderTool();
  }
  let turning = 0; // the short moment the rated card leaves
  function flip(to) {
    if (turning || view.kind !== 'review') return;
    const was = view.shown;
    view.shown = to == null ? !view.shown : to;
    const r = $('fc-review'); if (r) r.classList.toggle('shown', view.shown);
    // V2: a heavy world could leave the turning card blank, so the world holds still (app-covered) for the half second of the turn
    if (was !== view.shown && htmlEl.classList.contains('fc-3d') && !htmlEl.classList.contains('rd-on')) {
      htmlEl.classList.add('app-covered'); clearTimeout(flip.t);
      flip.t = setTimeout(() => { if (!htmlEl.classList.contains('rd-on')) htmlEl.classList.remove('app-covered'); }, 520);
    }
  }
  const set3d = () => htmlEl.classList.toggle('fc-3d', !ML.reducedMotion() && !(ML.sober && ML.sober()));
  set3d(); on('motion', set3d); on('started', set3d); on('render', set3d);
  // One answer on one card: its next date, the deck's « seen », today's count (the review here and the column beside a document)
  function applyRate(c, q) {
    const s = schedule(c, q);
    c.ease = s.ease; c.ivl = s.ivl; c.due = addDays(today(), s.ivl); c.updated = Date.now();
    { const dk = deckById(c.deck); if (dk) dk.seen = c.updated; } // « reviewed yesterday » on the deck's line
    if (s.lapse) c.lapses = (c.lapses || 0) + 1;
    if (q === 1) c.reps = c.reps || 0; else c.reps = (c.reps || 0) + 1;
    const D = ST(); if (D.day !== today()) { D.day = today(); D.reviewed = 0; }
    D.reviewed++;
  }
  function rate(q) {
    if (turning || view.kind !== 'review') return;
    const queue0 = view.queue.slice(), D0 = ST();
    const id = view.queue.shift(), c = ST().cards.find(x => x.id === id); if (!c) { renderTool(); return; } // a card deleted on another device: skip it
    view.last = { id, queue: queue0, done: view.done, day: D0.day, reviewed: D0.reviewed, snap: { ease: c.ease, ivl: c.ivl, due: c.due, reps: c.reps, lapses: c.lapses } };
    applyRate(c, q);
    if (q === 1) view.queue.splice(Math.min(view.queue.length, 3), 0, id); // see it again in a few cards
    view.done++;
    view.shown = false;
    if (!view.queue.length) { const xp = Math.min(40, view.done); view.xp = xp; if (xp) ML.addXp(xp); emit('study:session', view.done); if (ML.sfx) ML.sfx('quest'); }
    save();
    const card = $('fc-card');
    if (!view.queue.length || !card || ML.reducedMotion()) { renderTool(); return; }
    card.classList.add(q === 1 ? 'out-back' : 'out-next');
    turning = setTimeout(() => { turning = 0; if (view.kind === 'review') renderTool(); }, 150);
  }
  const FRONT_MAX = 2000, BACK_MAX = 4000;
  // Cards live in S, so in localStorage (about 5 million characters per site). save() frees restore points when it must; the sync base is a second copy of S that grows too
  function roomFor(size) {
    let other = 0, hasBase = false;
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('mli-sync-base:')) hasBase = true; if (k !== ML.storageKey() && !/^mli-(snaps|corrupt):/.test(k)) other += k.length + localStorage.getItem(k).length; } } catch (e) {}
    return JSON.stringify(S).length + size + other + (hasBase ? size : 0) <= 4.5e6;
  }
  function addCard(deck, front, back) {
    const c = { id: uid(), deck, front: front.trim().slice(0, FRONT_MAX), back: back.trim().slice(0, BACK_MAX), due: today(), ivl: 0, ease: 2.5, reps: 0, lapses: 0, created: Date.now() };
    ST().cards.push(c); return c;
  }
  // A deck shared in a Room: only what a copy needs, never the review progress (rooms.js). The copy is always a new deck.
  ML.studyDeckExport = id => { const d = ST().decks.find(x => x.id === id); return d ? { name: d.name, cards: deckCards(id).slice(0, 2000).map(c => ({ front: c.front, back: c.back })) } : null; };
  ML.studyImportDeck = (name, cards) => {
    const size = cards.reduce((a, c) => a + String(c.front).length + String(c.back).length + 130, 0);
    if (!roomFor(size)) { toast(t('fi_full'), { ms: 6000 }); return null; }
    const deck = { id: uid(), name: String(name).slice(0, 60) || t('fi_new'), created: Date.now() };
    ST().decks.push(deck); cards.forEach(c => addCard(deck.id, String(c.front), String(c.back))); save();
    return deck;
  };
  // A shared subject's deck changed upstream (share.js, 3.111): the copy takes the new list of cards. A card whose front
  // is unchanged keeps its review progress; removed cards go, new ones are added as new.
  ML.studySyncDeck = (deckId, name, cards) => {
    const d = ST().decks.find(x => x.id === deckId); if (!d) return null;
    if (name) d.name = String(name).slice(0, 60);
    const old = deckCards(deckId), byFront = new Map(old.map(c => [c.front, c])), keep = new Set();
    cards.slice(0, 2000).forEach(c => {
      const f = String(c.front).trim().slice(0, FRONT_MAX), b = String(c.back).trim().slice(0, BACK_MAX), was = byFront.get(f);
      if (was && !keep.has(was.id)) { was.back = b; keep.add(was.id); } else keep.add(addCard(deckId, f, b).id);
    });
    ST().cards = ST().cards.filter(c => c.deck !== deckId || keep.has(c.id));
    save(); return d;
  };
  // Used by the Notebook ("highlight → flashcard") and the translator
  ML.studyDecks = () => ST().decks.map(d => ({ id: d.id, name: d.name }));
  ML.studyDeckInfo = id => ({ cards: deckCards(id).slice().reverse(), due: queueFor(id).length, exists: ST().decks.some(d => d.id === id) });
  ML.studyReview = id => startReview(id, true);
  ML.studyReviewAll = () => { ST().tool = 'cards'; startReview('*', true); };
  // Android's back button closes the panel on top instead of leaving the app
  const backStack = []; let backSkip = 0;
  addEventListener('popstate', () => { if (backSkip) { backSkip--; return; } const f = backStack.pop(); if (f) f(); });
  ML.backClose = fn => {
    try { history.pushState({ mli: 1 }, ''); } catch (e) {}
    backStack.push(fn);
    return () => { const i = backStack.indexOf(fn); if (i < 0) return; backStack.splice(i, 1); backSkip++; try { history.back(); } catch (e) { backSkip--; } };
  };
  ML.studyAddCard = (deckIdOrName, front, back) => {
    const D = ST();
    let deck = D.decks.find(d => d.id === deckIdOrName || d.name === deckIdOrName);
    if (!deck) { deck = { id: uid(), name: String(deckIdOrName || t('fc_nb_deck')).slice(0, 60), created: Date.now() }; D.decks.push(deck); }
    addCard(deck.id, front, back); save();
    return deck;
  };

  /* ---------- Search (Wikipedia summaries) ---------- */
  let sq = '', sres = null, sloading = false;
  const wikiLang = () => (S.lang === 'en' ? 'en' : 'fr');
  async function wikiSummary(lang, title) {
    try { const r = await tfetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`); return r.ok ? await r.json() : null; } catch (e) { return null; }
  }
  async function search(q) {
    sq = q; sloading = true; renderTool();
    const lang = wikiLang();
    try {
      const r = await tfetch(`https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=7&format=json&origin=*`).then(x => x.json());
      const hits = ((r.query && r.query.search) || []).map(h => ({ title: h.title, snippet: textOf(h.snippet) }));
      const top = hits[0] ? await wikiSummary(lang, hits[0].title) : null;
      sres = { q, lang, hits, top };
    } catch (e) { sres = { q, error: true }; }
    sloading = false;
    if (ST().tool === 'search') renderTool();
  }
  const textOf = html => { const d = document.createElement('div'); d.innerHTML = html || ''; return d.textContent || ''; };
  function searchHtml() {
    const R = sres, top = R && R.top;
    const web = q => `<a class="small-link" href="https://duckduckgo.com/?q=${encodeURIComponent(q)}" target="_blank" rel="noopener">DuckDuckGo ↗</a><a class="small-link" href="https://www.google.com/search?q=${encodeURIComponent(q)}" target="_blank" rel="noopener">Google ↗</a>`;
    return `<form class="sr-form" id="sr-form" autocomplete="off" role="search"><input type="search" id="sr-q" maxlength="200" placeholder="${esc(t('sr_ph'))}" value="${esc(sq)}"><button type="submit" class="primary small">${esc(t('sr_go'))}</button></form>
      ${sloading ? `<div class="sr-loading"><i></i><i></i><i></i></div>` : ''}
      ${R && !sloading ? (R.error ? `<p class="hint">${esc(t('sr_err'))}</p>` : !R.hits.length ? `<p class="hint">${esc(t('sr_none'))}</p>` : `
        ${top ? `<article class="sr-top">
          ${top.thumbnail ? `<img src="${esc(top.thumbnail.source)}" alt="" loading="lazy">` : ''}
          <div><h3>${esc(top.title)}</h3>${top.description ? `<p class="sr-desc">${esc(top.description)}</p>` : ''}
          <p>${esc(top.extract || '')}</p>
          <div class="sr-actions">
            ${top.content_urls ? `<a class="small-link" href="${esc(top.content_urls.desktop.page)}" target="_blank" rel="noopener">${esc(t('sr_read'))} ↗</a>` : ''}
            <button type="button" class="small" id="sr-note">✎ ${esc(t('sr_to_note'))}</button>
          </div></div>
        </article>` : ''}
        ${R.hits.length > 1 ? `<p class="label">${esc(t('sr_more'))}</p><ul class="sr-hits">${R.hits.filter(h => !top || h.title !== top.title).map(h => `<li><button type="button" data-sr-hit="${esc(h.title)}"><b>${esc(h.title)}</b><span>${esc(h.snippet)}…</span></button></li>`).join('')}</ul>` : ''}`) : ''}
      ${sq ? `<div class="sr-web"><span class="label">${esc(t('sr_web'))}</span>${web(sq)}</div>` : ''}
      <p class="hint">${esc(t('sr_hint'))}</p>`;
  }

  /* ---------- Translator (MyMemory, 500-character chunks) ---------- */
  const LANGS = ['fr', 'en', 'es', 'de', 'it', 'pt', 'nl', 'ru', 'ar', 'zh', 'ja', 'ko'];
  let trIn = '', trOut = '', trBusy = false, trErr = false;
  function chunks(text) {
    const parts = text.match(/[^.!?\n]+[.!?\n]*|\s+/g) || [text], out = [];
    let cur = '';
    parts.forEach(p => { if ((cur + p).length > 450 && cur) { out.push(cur); cur = ''; } cur += p; });
    if (cur.trim()) out.push(cur);
    return out.flatMap(c => (c.length > 450 ? c.match(/[\s\S]{1,450}/g) : [c]));
  }
  // 3.95: the browser's own translator (Chrome, Edge on a computer) when the language pair is already on the device: nothing is sent.
  // A pair the browser could download is fetched in the background for the next time; this time, and everywhere else, MyMemory.
  // The text never goes to MyMemory after the screen said « on this device »: a failure there is shown as an error.
  const trDev = {}; // 'fr|en' → 'available' | 'downloadable' | 'no'
  const within = (p, ms, fallback) => Promise.race([p, new Promise(r => setTimeout(() => r(fallback), ms))]);
  async function trProbe(from, to) {
    const k = from + '|' + to; if (trDev[k]) return trDev[k];
    let v = 'no';
    try { if ('Translator' in self && from !== to) { const a = await within(self.Translator.availability({ sourceLanguage: from, targetLanguage: to }), 3000, 'no'); v = a === 'available' ? 'available' : a === 'downloadable' || a === 'downloading' ? 'downloadable' : 'no'; } } catch (e) {}
    return (trDev[k] = v);
  }
  async function deviceTranslate(text, from, to) {
    const tr = await self.Translator.create({ sourceLanguage: from, targetLanguage: to }), out = [];
    try { for (const line of text.split('\n')) out.push(line.trim() ? await tr.translate(line) : ''); } finally { try { tr.destroy(); } catch (e) {} }
    return out.join('\n').trim();
  }
  ML.translateOnDevice = (from, to) => trDev[from + '|' + to] === 'available';
  async function translateText(text, from, to) {
    const dev = await trProbe(from, to);
    if (dev === 'available') return deviceTranslate(text, from, to);
    if (dev === 'downloadable') { const k = from + '|' + to; trDev[k] = 'no'; try { self.Translator.create({ sourceLanguage: from, targetLanguage: to }).then(x => { delete trDev[k]; try { x.destroy(); } catch (e) {} }, () => {}); } catch (e) {} }
    const res = [];
    for (const c of chunks(text)) {
      if (!c.trim()) { res.push(c); continue; }
      const r = await tfetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(c)}&langpair=${from}|${to}`).then(x => x.json());
      if (!r || !r.responseData || (r.responseStatus && +r.responseStatus !== 200)) throw new Error('tr');
      res.push(textOf(r.responseData.translatedText));
    }
    return res.join(' ').replace(/\s+\n/g, '\n').trim();
  }
  ML.translateText = translateText;
  async function translate() {
    const text = trIn.trim(); if (!text) return;
    const { from, to } = ST().tr;
    trBusy = true; trErr = false; renderTool();
    try { trOut = await translateText(text, from, to); } catch (e) { trErr = true; }
    trBusy = false;
    if (ST().tool === 'translate') renderTool();
  }
  function translateHtml() {
    const { from, to } = ST().tr, pk = from + '|' + to;
    if (!trDev[pk]) trProbe(from, to).then(v => { if (v === 'available' && ST().tool === 'translate' && ST().tr.from === from && ST().tr.to === to && !trBusy) { const r = $('tr-in'); if (r) ML.keepInputs(r.parentNode, renderTool); } });
    const sel = (id, cur) => `<select id="${id}">${LANGS.map(l => `<option value="${l}" ${l === cur ? 'selected' : ''}>${esc(t('lang_' + l))}</option>`).join('')}</select>`;
    return `<div class="tr-langs">${sel('tr-from', from)}<button type="button" class="ghost icon-only" id="tr-swap" aria-label="${esc(t('tr_swap'))}" title="${esc(t('tr_swap'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h12l-3-3M17 17H5l3 3"/></svg></button>${sel('tr-to', to)}</div>
      <textarea id="tr-in" rows="4" maxlength="3000" placeholder="${esc(t('tr_ph'))}">${esc(trIn)}</textarea>
      <button type="button" class="primary" id="tr-go" ${trBusy ? 'disabled' : ''}>${trBusy ? '…' : esc(t('tr_go'))}</button>
      ${trErr ? `<p class="hint">${esc(t('tr_err'))}</p>` : ''}
      ${trOut ? `<div class="tr-out" lang="${to}">${multiline(trOut)}</div>
        <div class="tr-actions"><button type="button" class="small" id="tr-copy">${esc(t('tr_copy'))}</button>
        ${'speechSynthesis' in window ? `<button type="button" class="small" id="tr-say">🔊 ${esc(t('tr_listen'))}</button>` : ''}
        <button type="button" class="small" id="tr-card">+ ${esc(t('tr_to_card'))}</button></div>` : ''}
      <p class="hint">${esc(t(trDev[pk] === 'available' ? 'tr_hint_dev' : 'tr_hint'))}</p>`;
  }

  /* ---------- Toolbox: dictionary, citations, unit converter ---------- */
  function toolsHtml() {
    const sub = ST().sub && ST().sub !== 'exams' ? ST().sub : 'dict'; // exams moved to the Subjects tab (3.58)
    return `<div class="seg-toggle st-sub" role="group">${['dict', 'cite', 'units', 'calc'].map(k => `<button type="button" data-stsub="${k}" aria-pressed="${sub === k}">${esc(t('tl_' + k))}</button>`).join('')}</div>
      ${sub === 'cite' ? citeHtml() : sub === 'units' ? unitsHtml() : sub === 'calc' ? calcHtml() : dictHtml()}`;
  }

  // Exam planner: an exam date + hours of revision → spaced revision blocks in the Day planner and the exam in the calendar
  const OFFSETS = [21, 14, 10, 7, 5, 3, 2, 1];
  const daysTo = k => Math.round((ML.parseDay(k) - ML.parseDay(today())) / 864e5);
  // 3.95: with a number of chapters, each session says what to do: new chapters in the first two thirds, then going back over them,
  // and everything the last time. n sessions from the farthest (i = 0) to the eve of the exam.
  function examTitles(name, n, chapters) {
    const C = Math.max(0, Math.min(60, Math.round(+chapters || 0)));
    if (!C || n < 1) return Array(n).fill(t('ex_block', { name }));
    const span = (a, b) => (a >= b ? t('ex_ch_one', { a }) : b === a + 1 ? t('ex_ch_two', { a, b }) : t('ex_ch_range', { a, b }));
    if (n === 1) return [t('ex_b_all', { name })];
    const learn = Math.min(C, Math.max(1, n - Math.max(1, Math.round(n / 3)))), rev = n - learn - 1, out = [];
    for (let i = 0; i < learn; i++) out.push(t('ex_b_new', { name, ch: span(Math.floor(i * C / learn) + 1, Math.floor((i + 1) * C / learn)) }));
    for (let i = 0; i < rev; i++) out.push(t('ex_b_back', { name, ch: span(Math.floor(i * C / rev) + 1, Math.floor((i + 1) * C / rev)) }));
    out.push(t('ex_b_all', { name }));
    return out;
  }
  function planExam(name, date, hours, deckId, subject, chapters) {
    const left = daysTo(date); if (left < 1) return { n: 0 };
    const id = uid(), ex = { id, name, date, hours, deckId: deckId || null, subject: subject || null, created: Date.now(), blocks: [], eventId: uid() };
    S.events.push({ id: ex.eventId, title: t('ex_event', { name }), date, start: '', mins: 60, cat: 'deadline', repeat: 'none', remind: 1440, notes: '' });
    let days = hours > 0 ? OFFSETS.filter(o => o <= left) : []; // without hours: only the date and the countdown
    const maxSessions = Math.max(1, Math.round(hours * 60 / 30));
    if (days.length > maxSessions) days = days.slice(days.length - maxSessions); // keep the ones closest to the exam
    const per = days.length ? Math.min(180, Math.max(30, Math.round(hours * 60 / days.length / 15) * 15)) : 0;
    const titles = examTitles(name, days.length, chapters); if (+chapters > 0) ex.chapters = Math.round(+chapters);
    days.forEach((o, i) => { const b = ML.planBlock ? ML.planBlock(addDays(date, -o), per, titles[i], { color: 8, exam: id }) : null; if (b) ex.blocks.push(b.id); });
    ST().exams = ST().exams || []; ST().exams.push(ex);
    save(); emit('events'); if (ML.renderAll) ML.renderAll();
    return { n: ex.blocks.length, per };
  }
  function removeExam(id) {
    const ex = (ST().exams || []).find(x => x.id === id); if (!ex) return;
    S.blocks = S.blocks.filter(b => b.exam !== id); S.events = S.events.filter(e => e.id !== ex.eventId);
    ST().exams = ST().exams.filter(x => x.id !== id); save(); emit('events'); if (ML.renderAll) ML.renderAll();
  }
  ML.planExam = planExam; ML.removeExam = removeExam; // the form and the list are in the Subjects tab (subjects.js)

  // fetch with a time limit, so a slow service never leaves a spinner forever
  const tfetch = (url, ms = 8000) => { const c = new AbortController(), tm = setTimeout(() => c.abort(), ms); return fetch(url, { signal: c.signal }).finally(() => clearTimeout(tm)); };
  // Dictionary: French from the French Wiktionary (wikitext parsed), English from the English Wiktionary
  let dq = '', dres = null, dbusy = false, dlang = null;
  const cleanWiki = s => s
    .replace(/\{\{(?:lien|l|w|lien web|nom w pc)\|([^|}]+)[^{}]*\}\}/g, '$1')
    .replace(/\{\{([^|{}]+)\|fr\}\}/g, '($1)')
    .replace(/\{\{[^{}]*\}\}/g, '').replace(/\{\{[^{}]*\}\}/g, '')
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]+)\]\]/g, '$1').replace(/'''?/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  async function dictFr(word) {
    const r = await tfetch(`https://fr.wiktionary.org/w/api.php?action=parse&page=${encodeURIComponent(word)}&prop=wikitext&format=json&redirects=1&origin=*`).then(x => x.json());
    if (!r.parse) return { senses: [] };
    const sec = ('\n' + r.parse.wikitext['*']).split(/\n==\s*\{\{langue\|/).find(s => s.startsWith('fr}}')) || '';
    const senses = []; let cur = null;
    sec.split('\n').forEach(line => {
      const h = /^===\s*\{\{S\|([^|}]+)\|fr/.exec(line);
      if (h) { cur = { pos: h[1], defs: [] }; senses.push(cur); return; }
      if (/^===/.test(line)) { cur = null; return; }
      if (!cur) return;
      if (/^#(?![*:#])/.test(line)) { const d = cleanWiki(line.replace(/^#\s*/, '')); if (d) cur.defs.push({ d, ex: '' }); }
      else if (/^#\*/.test(line) && cur.defs.length && !cur.defs[cur.defs.length - 1].ex) {
        const raw = line.replace(/^#\*\s*/, ''), m = /\{\{exemple\s*\|\s*([^|}]+)/.exec(raw); // {{exemple|the sentence|source…|lang=fr}}
        const ex = m ? cleanWiki(m[1]) : raw.includes('{{') ? '' : cleanWiki(raw);
        if (ex && !/^lang=/.test(ex)) cur.defs[cur.defs.length - 1].ex = ex.slice(0, 200);
      }
    });
    return { senses: senses.filter(s => s.defs.length).map(s => ({ pos: s.pos, defs: s.defs.slice(0, 6) })), src: 'Wiktionnaire', url: 'https://fr.wiktionary.org/wiki/' + encodeURIComponent(word) };
  }
  async function dictEn(word) { // English Wiktionary's definition API
    const r = await tfetch(`https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(word.replace(/ /g, '_'))}`);
    if (r.status === 404) return { senses: [] };
    const j = await r.json();
    return { src: 'Wiktionary', url: 'https://en.wiktionary.org/wiki/' + encodeURIComponent(word),
      senses: (j.en || []).map(m => ({ pos: m.partOfSpeech, defs: m.definitions.map(d => ({ d: textOf(d.definition).trim(), ex: d.examples && d.examples[0] ? textOf(d.examples[0]).trim().slice(0, 200) : '' })).filter(d => d.d).slice(0, 5) })).filter(s => s.defs.length) };
  }
  async function define(word) {
    dq = word; dbusy = true; renderTool();
    const lang = dlang || (S.lang === 'en' ? 'en' : 'fr');
    try { dres = Object.assign({ word, lang }, await (lang === 'en' ? dictEn(word) : dictFr(word))); }
    catch (e) { dres = { word, lang, error: true, senses: [] }; }
    dbusy = false; if (ST().tool === 'tools') renderTool();
  }
  function dictHtml() {
    const lang = dlang || (S.lang === 'en' ? 'en' : 'fr'), R = dres;
    return `<form class="sr-form" id="dc-form" autocomplete="off"><input type="search" id="dc-q" maxlength="60" placeholder="${esc(t('dc_ph'))}" value="${esc(dq)}" lang="${lang}"><button type="submit" class="primary small">${esc(t('dc_go'))}</button></form>
      <div class="chips">${['fr', 'en'].map(l => `<button type="button" class="chip-btn" data-dclang="${l}" aria-pressed="${l === lang}">${esc(t('lang_' + l))}</button>`).join('')}</div>
      ${dbusy ? '<div class="sr-loading"><i></i><i></i><i></i></div>' : ''}
      ${R && !dbusy ? (R.error ? `<p class="hint">${esc(t('dc_err'))}</p>` : !R.senses.length ? `<p class="hint">${esc(t('dc_none'))}</p>` : `<article class="dc-entry">
        <div class="dc-word"><h3>${esc(R.word)}</h3>${R.phon ? `<span class="mono">${esc(R.phon)}</span>` : ''}${'speechSynthesis' in window ? `<button type="button" class="ghost small" data-dcsay>🔊</button>` : ''}</div>
        ${R.senses.map((s, si) => `<div class="dc-sense"><span class="label">${esc(s.pos)}</span><ol>${s.defs.map((d, di) => `<li><span>${esc(d.d)}</span>${d.ex ? `<em>« ${esc(d.ex)} »</em>` : ''}
          <button type="button" class="link" data-dccard="${si}:${di}">${esc(t('dc_card'))}</button></li>`).join('')}</ol>
          ${s.syn && s.syn.length ? `<small class="hint">${esc(t('dc_syn'))} : ${s.syn.map(esc).join(', ')}</small>` : ''}</div>`).join('')}
        <small class="hint">${R.url ? `<a class="small-link" href="${esc(R.url)}" target="_blank" rel="noopener">${esc(t('dc_src', { src: R.src }))} ↗</a>` : esc(t('dc_src', { src: R.src }))}</small>
      </article>`) : ''}`;
  }

  // Citations: look a source up (Crossref for DOIs/articles, Open Library for ISBNs), then format it in a citation style
  let cq = '', cres = null, cbusy = false, cmanual = null;
  const STYLES = { apa: 'APA 7', mla: 'MLA 9', iso: 'ISO 690', chicago: 'Chicago' };
  const nameSplit = s => { const [family, given] = s.includes(',') ? s.split(',').map(x => x.trim()) : [s.trim().split(/\s+/).slice(-1)[0], s.trim().split(/\s+/).slice(0, -1).join(' ')]; return { family: family || '', given: given || '' }; };
  const fromCrossref = w => ({
    type: /book/.test(w.type) ? 'book' : 'article',
    authors: (w.author || []).map(a => ({ family: a.family || a.name || '', given: a.given || '' })),
    title: (w.title || [''])[0], container: (w['container-title'] || [''])[0], publisher: w.publisher || '',
    year: ((w.issued || w.published || {})['date-parts'] || [[null]])[0][0] || '', volume: w.volume || '', issue: w.issue || '', pages: w.page || '',
    doi: w.DOI || '', url: w.DOI ? 'https://doi.org/' + w.DOI : (w.URL || ''),
  });
  async function citeLookup(q) {
    cq = q; cbusy = true; cres = null; cmanual = null; renderTool();
    try {
      const doi = /10\.\d{4,9}\/[^\s"<>]+/.exec(q), isbn = q.replace(/[-\s]/g, '').match(/^(97[89])?\d{9}[\dXx]$/);
      if (doi) {
        const r = await tfetch('https://api.crossref.org/works/' + encodeURIComponent(doi[0])).then(x => x.json());
        cres = [fromCrossref(r.message)];
      } else if (isbn) {
        const key = 'ISBN:' + isbn[0], r = await tfetch(`https://openlibrary.org/api/books?bibkeys=${key}&format=json&jscmd=data`).then(x => x.json()), b = r[key];
        cres = b ? [{ type: 'book', authors: (b.authors || []).map(a => nameSplit(a.name)), title: b.title + (b.subtitle ? ' : ' + b.subtitle : ''), publisher: ((b.publishers || [])[0] || {}).name || '', year: (String(b.publish_date || '').match(/\d{4}/) || [''])[0], isbn: isbn[0], url: '' }] : [];
      } else if (/^https?:\/\//i.test(q)) {
        cmanual = { type: 'web', authors: [], title: '', container: (() => { try { return new URL(q).hostname.replace(/^www\./, ''); } catch (e) { return ''; } })(), year: String(new Date().getFullYear()), url: q, accessed: today() };
      } else {
        const r = await tfetch(`https://api.crossref.org/works?rows=5&query.bibliographic=${encodeURIComponent(q)}`).then(x => x.json());
        cres = ((r.message && r.message.items) || []).map(fromCrossref);
      }
    } catch (e) { cres = []; }
    if (cres && !cres.length && !cmanual) cmanual = { type: 'web', authors: [], title: q, container: '', year: '', url: '', accessed: today() };
    cbusy = false; if (ST().tool === 'tools') renderTool();
  }
  // Formatting: returns HTML (titles in <i>); plain text is derived from it for copying
  const ini = g => g.split(/[\s-]+/).filter(Boolean).map(x => x[0].toUpperCase() + '.').join(' ');
  function authorsFmt(A, style) {
    if (!A.length) return '';
    if (style === 'apa') { const n = A.map(a => a.family + (a.given ? ', ' + ini(a.given) : '')); return n.length === 1 ? n[0] : n.slice(0, -1).join(', ') + ', & ' + n[n.length - 1]; }
    if (style === 'iso') return A.slice(0, 3).map(a => a.family.toUpperCase() + (a.given ? ', ' + a.given : '')).join(', ') + (A.length > 3 ? ' et al.' : '');
    const first = A[0].family + (A[0].given ? ', ' + A[0].given : '');
    if (A.length === 1) return first;
    if (style === 'mla' && A.length > 2) return first + ', et al.';
    const rest = A.slice(1).map(a => (a.given ? a.given + ' ' : '') + a.family);
    return first + (rest.length > 1 ? ', ' + rest.slice(0, -1).join(', ') + ',' : '') + ' and ' + rest[rest.length - 1];
  }
  function formatRef(r, style) {
    const au = authorsFmt(r.authors || [], style), y = r.year || 'n.d.', T = esc(r.title || ''), C = esc(r.container || ''), url = r.doi ? 'https://doi.org/' + r.doi : r.url || '';
    const end = s => (s && !/[.?!]$/.test(s) ? s + '.' : s);
    const fr = S.lang !== 'en';
    if (style === 'apa') {
      if (r.type === 'article') return `${esc(end(au))} (${y}). ${end(T)} <i>${C}</i>${r.volume ? `, <i>${esc(r.volume)}</i>` : ''}${r.issue ? `(${esc(r.issue)})` : ''}${r.pages ? `, ${esc(r.pages)}` : ''}.${url ? ' ' + esc(url) : ''}`;
      if (r.type === 'book') return `${esc(end(au))} (${y}). <i>${end(T)}</i> ${esc(end(r.publisher || ''))}`;
      return `${au ? esc(end(au)) + ' ' : ''}(${y}). <i>${T}</i>. ${C ? end(C) + ' ' : ''}${esc(url)}`;
    }
    if (style === 'mla') {
      if (r.type === 'article') return `${au ? esc(end(au)) + ' ' : ''}“${end(T)}” <i>${C}</i>${r.volume ? `, vol. ${esc(r.volume)}` : ''}${r.issue ? `, no. ${esc(r.issue)}` : ''}, ${y}${r.pages ? `, pp. ${esc(r.pages)}` : ''}.${url ? ' ' + esc(url.replace(/^https?:\/\//, '')) + '.' : ''}`;
      if (r.type === 'book') return `${au ? esc(end(au)) + ' ' : ''}<i>${end(T)}</i> ${esc(r.publisher || '')}, ${y}.`;
      return `${au ? esc(end(au)) + ' ' : ''}“${end(T)}” <i>${C}</i>, ${y}, ${esc(url.replace(/^https?:\/\//, ''))}.`;
    }
    if (style === 'iso') {
      const seen = r.accessed ? ` [${fr ? 'Consulté le' : 'Accessed'} ${esc(new Date(r.accessed).toLocaleDateString(ML.locale(), { day: 'numeric', month: 'long', year: 'numeric' }))}]` : '';
      if (r.type === 'article') return `${au ? esc(end(au)) + ' ' : ''}${end(T)} <i>${C}</i>. ${y}${r.volume ? `, vol. ${esc(r.volume)}` : ''}${r.issue ? `, n<sup>o</sup> ${esc(r.issue)}` : ''}${r.pages ? `, p. ${esc(r.pages)}` : ''}.${r.doi ? ' DOI ' + esc(r.doi) + '.' : ''}`;
      if (r.type === 'book') return `${au ? esc(end(au)) + ' ' : ''}<i>${end(T)}</i> ${esc(r.publisher || '')}, ${y}.${r.isbn ? ' ISBN ' + esc(r.isbn) + '.' : ''}`;
      return `${au ? esc(end(au)) + ' ' : ''}<i>${T}</i> [${fr ? 'en ligne' : 'online'}]. ${C ? end(C) + ' ' : ''}${y}.${seen}. ${fr ? 'Disponible à l’adresse' : 'Available at'} : ${esc(url)}`;
    }
    // Chicago author-date
    if (r.type === 'article') return `${au ? esc(end(au)) + ' ' : ''}${y}. “${end(T)}” <i>${C}</i>${r.volume ? ' ' + esc(r.volume) : ''}${r.issue ? ` (${esc(r.issue)})` : ''}${r.pages ? `: ${esc(r.pages)}` : ''}.${url ? ' ' + esc(url) + '.' : ''}`;
    if (r.type === 'book') return `${au ? esc(end(au)) + ' ' : ''}${y}. <i>${end(T)}</i> ${esc(end(r.publisher || ''))}`;
    return `${au ? esc(end(au)) + ' ' : ''}${y}. “${end(T)}” ${C ? end(C) + ' ' : ''}${esc(url)}.`;
  }
  const sortKey = r => ((r.authors && r.authors[0] && r.authors[0].family) || r.title || '').toLowerCase();
  function citeHtml() {
    const style = ST().citeStyle || 'apa', bib = ST().bib.slice().sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
    const M = cmanual;
    return `<form class="sr-form" id="ct-form" autocomplete="off"><input type="search" id="ct-q" maxlength="300" placeholder="${esc(t('ct_ph'))}" value="${esc(cq)}"><button type="submit" class="primary small">${esc(t('ct_go'))}</button></form>
      <div class="chips">${Object.entries(STYLES).map(([k, n]) => `<button type="button" class="chip-btn" data-ctstyle="${k}" aria-pressed="${k === style}">${n}</button>`).join('')}
        <button type="button" class="chip-btn ghosty" data-ctmanual>${esc(t('ct_manual'))}</button></div>
      ${cbusy ? '<div class="sr-loading"><i></i><i></i><i></i></div>' : ''}
      ${cres && cres.length && !cbusy ? `<p class="label">${esc(t('ct_pick'))}</p><ul class="sr-hits">${cres.map((r, i) => `<li><button type="button" data-ctadd="${i}"><span class="ct-ref">${formatRef(r, style)}</span></button></li>`).join('')}</ul>` : ''}
      ${M ? `<form class="fc-add" id="ct-manual" autocomplete="off">
        ${cres && !cres.length ? `<p class="hint">${esc(t('ct_none'))}</p>` : ''}
        <input name="authors" placeholder="${esc(t('ct_author'))}" value="${esc((M.authors || []).map(a => a.family + (a.given ? ', ' + a.given : '')).join(' ; '))}">
        <input name="title" placeholder="${esc(t('ct_title'))}" value="${esc(M.title || '')}" required>
        <div class="t-edit-row"><input name="container" placeholder="${esc(t('ct_site'))}" value="${esc(M.container || '')}"><input name="year" placeholder="${esc(t('ct_year'))}" value="${esc(M.year || '')}" inputmode="numeric" maxlength="4"></div>
        <input name="url" type="url" placeholder="${esc(t('ct_url'))}" value="${esc(M.url || '')}">
        <button type="submit" class="primary small">${esc(t('ct_add'))}</button></form>` : ''}
      <div class="fc-head"><h3>${esc(t('ct_bib'))}</h3>${bib.length ? `<button type="button" class="small" data-ctcopyall>${esc(t('ct_copy_all'))}</button>` : ''}</div>
      ${bib.length ? `<ol class="ct-bib">${bib.map(r => `<li><span class="ct-ref">${formatRef(r, style)}</span><span class="ct-acts"><button type="button" class="link" data-ctcopy="${r.id}">${esc(t('ct_copy'))}</button><button type="button" class="link danger" data-ctdel="${r.id}">✕</button></span></li>`).join('')}</ol>` : `<p class="hint">${esc(t('ct_empty'))}</p>`}
      <p class="hint">${esc(t('ct_hint'))}</p>`;
  }
  async function copyRich(html) {
    const text = textOf(html);
    try {
      if (window.ClipboardItem && navigator.clipboard.write) await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]);
      else await navigator.clipboard.writeText(text);
      toast(t('ct_copied'));
    } catch (e) { try { await navigator.clipboard.writeText(text); toast(t('ct_copied')); } catch (e2) {} }
  }

  // Unit converter (factors to a base unit; temperature is converted by formula)
  const UNITS = {
    length: { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344, nmi: 1852 },
    mass: { mg: 1e-6, g: 0.001, kg: 1, t: 1000, oz: 0.028349523125, lb: 0.45359237, st: 6.35029318 },
    temp: { '°C': 1, '°F': 1, K: 1 },
    volume: { mL: 0.001, cL: 0.01, L: 1, 'm³': 1000, tsp: 0.00492892, tbsp: 0.0147868, cup: 0.2365882365, 'fl oz': 0.0295735, pt: 0.473176, gal: 3.785411784 },
    area: { 'cm²': 1e-4, 'm²': 1, ha: 1e4, 'km²': 1e6, 'ft²': 0.09290304, acre: 4046.8564224 },
    speed: { 'm/s': 1, 'km/h': 1 / 3.6, mph: 0.44704, kn: 0.514444 },
    time: { s: 1, min: 60, h: 3600, d: 86400, wk: 604800, yr: 31557600 },
    data: { B: 1, KB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12, KiB: 1024, MiB: 1048576, GiB: 1073741824 },
    energy: { J: 1, kJ: 1000, cal: 4.184, kcal: 4184, Wh: 3600, kWh: 3.6e6, eV: 1.602176634e-19 },
    pressure: { Pa: 1, kPa: 1000, bar: 1e5, atm: 101325, psi: 6894.757, mmHg: 133.322 },
  };
  let uv = '1', uFrom = null, uTo = null;
  function convert(cat, v, from, to) {
    if (cat === 'temp') { const c = from === '°C' ? v : from === '°F' ? (v - 32) * 5 / 9 : v - 273.15; return to === '°C' ? c : to === '°F' ? c * 9 / 5 + 32 : c + 273.15; }
    return v * UNITS[cat][from] / UNITS[cat][to];
  }
  const fmtNum = n => (!isFinite(n) ? '—' : Math.abs(n) >= 1e9 || (Math.abs(n) < 1e-4 && n !== 0) ? n.toExponential(4) : (+n.toPrecision(8)).toLocaleString(ML.locale(), { maximumFractionDigits: 6 }));
  function unitsHtml() {
    const cat = ST().unitCat || 'length', us = Object.keys(UNITS[cat]);
    if (!us.includes(uFrom)) uFrom = us[cat === 'temp' ? 0 : Math.min(2, us.length - 1)];
    if (!us.includes(uTo) || uTo === uFrom) uTo = us.find(u => u !== uFrom);
    const v = parseFloat(String(uv).replace(',', '.')), res = isNaN(v) ? NaN : convert(cat, v, uFrom, uTo);
    const sel = (id, cur) => `<select id="${id}">${us.map(u => `<option ${u === cur ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select>`;
    return `<div class="chips">${Object.keys(UNITS).map(c => `<button type="button" class="chip-btn" data-ucat="${c}" aria-pressed="${c === cat}">${esc(t('un_' + c))}</button>`).join('')}</div>
      <div class="un-row"><input type="text" id="un-v" inputmode="decimal" value="${esc(uv)}">${sel('un-from', uFrom)}<button type="button" class="ghost icon-only" id="un-swap" aria-label="${esc(t('tr_swap'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h12l-3-3M17 17H5l3 3"/></svg></button>${sel('un-to', uTo)}</div>
      <div class="un-res" id="un-res"><b>${fmtNum(res)}</b> ${esc(uTo)}</div>
      <p class="label">${esc(t('un_all'))}</p>
      <ul class="un-all" id="un-all">${us.filter(u => u !== uFrom).map(u => `<li><span>${esc(u)}</span><b>${isNaN(v) ? '—' : fmtNum(convert(cat, v, uFrom, u))}</b></li>`).join('')}</ul>`;
  }
  function updateUnits() { // live update without re-rendering the input (keeps the cursor)
    const cat = ST().unitCat || 'length', us = Object.keys(UNITS[cat]), v = parseFloat(String(uv).replace(',', '.'));
    const r = $('un-res'); if (r) r.innerHTML = `<b>${isNaN(v) ? '—' : fmtNum(convert(cat, v, uFrom, uTo))}</b> ${esc(uTo)}`;
    const a = $('un-all'); if (a) a.innerHTML = us.filter(u => u !== uFrom).map(u => `<li><span>${esc(u)}</span><b>${isNaN(v) ? '—' : fmtNum(convert(cat, v, uFrom, u))}</b></li>`).join('');
  }

  // Scientific calculator. A small recursive-descent parser (extension pages forbid eval):
  // + - * / ^ ! %, implicit multiplication (2π, 3(1+2), 2sin(30)), functions, π e ans, degrees or radians.
  // Only the angle mode is saved; the history lives in memory for this session.
  const FNS = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
    sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, sqrt: Math.sqrt, cbrt: Math.cbrt, ln: Math.log, log: Math.log10,
    exp: Math.exp, abs: Math.abs, floor: Math.floor, ceil: Math.ceil, round: Math.round,
  };
  const NAMES = [...Object.keys(FNS), 'pi', 'ans', 'e'].sort((a, b) => b.length - a.length);
  function fact(n) { if (n < 0 || n !== Math.floor(n) || n > 170) return NaN; let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }
  function calc(src, deg, ans) {
    const s = String(src).toLowerCase().replace(/\*\*/g, '^').replace(/×/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/,/g, '.').replace(/\s+/g, '');
    const toks = [];
    for (let i = 0; i < s.length;) {
      const num = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/.exec(s.slice(i));
      if (num) { toks.push(+num[0]); i += num[0].length; continue; }
      if ('+-*/^()!%'.includes(s[i])) { toks.push(s[i++]); continue; }
      const name = NAMES.find(n => s.startsWith(n, i)); // letters split into known names: "2pisin" → 2 pi sin
      if (!name) throw new Error('token');
      toks.push(name); i += name.length;
    }
    if (!toks.length) throw new Error('empty');
    let p = 0;
    const peek = () => toks[p], startsValue = k => typeof k === 'number' || k === '(' || NAMES.includes(k);
    const toRad = x => (deg ? x * Math.PI / 180 : x), fromRad = x => (deg ? x * 180 / Math.PI : x);
    function expr() { let v = term(); while (peek() === '+' || peek() === '-') { const o = toks[p++], r = term(); v = o === '+' ? v + r : v - r; } return v; }
    function term() {
      let v = unary();
      for (;;) {
        const k = peek();
        if (k === '*' || k === '/') { p++; const r = unary(); v = k === '*' ? v * r : v / r; }
        else if (k !== undefined && startsValue(k)) v *= unary(); // implicit multiplication
        else return v;
      }
    }
    function unary() { if (peek() === '-') { p++; return -unary(); } if (peek() === '+') { p++; return unary(); } return power(); }
    function power() { const b = postfix(); if (peek() === '^') { p++; return Math.pow(b, unary()); } return b; }
    function postfix() { let v = primary(); while (peek() === '!' || peek() === '%') v = toks[p++] === '!' ? fact(v) : v / 100; return v; }
    function primary() {
      const k = toks[p++];
      if (typeof k === 'number') return k;
      if (k === '(') { const v = expr(); if (peek() === ')') p++; else if (p < toks.length) throw new Error('paren'); return v; } // a missing ")" at the end is forgiven
      if (k === 'pi') return Math.PI;
      if (k === 'e') return Math.E;
      if (k === 'ans') return ans;
      if (FNS[k]) {
        const x = peek() === '(' ? primary() : postfix();
        if (['sin', 'cos', 'tan'].includes(k)) return FNS[k](toRad(x));
        if (['asin', 'acos', 'atan'].includes(k)) return fromRad(FNS[k](x));
        return FNS[k](x);
      }
      throw new Error('syntax');
    }
    const v = expr();
    if (p < toks.length) throw new Error('syntax');
    return Math.abs(v) < 1e-13 ? 0 : +v.toPrecision(12); // sin(180°) gives 1.2e-16: show 0
  }
  ML.calc = calc;
  let caExpr = '', caPos = 0, caAns = 0, caHist = [];
  const caTry = src => { try { const v = calc(src, ST().calcDeg !== false, caAns); return isNaN(v) ? null : v; } catch (e) { return null; } };
  const caFmt = v => (v === Infinity ? '∞' : v === -Infinity ? '−∞' : fmtNum(v));
  const caPlain = v => String(v).replace('.', ML.locale().startsWith('fr') ? ',' : '.'); // back into the input, without digit grouping
  const CA_FN = [['sin', 'sin('], ['cos', 'cos('], ['tan', 'tan('], ['sin⁻¹', 'asin('], ['cos⁻¹', 'acos('], ['tan⁻¹', 'atan('],
    ['ln', 'ln('], ['log', 'log('], ['√', '√('], ['x²', '^2'], ['xʸ', '^'], ['n!', '!'], ['π', 'π'], ['e', 'e'], ['%', '%'], ['ans', 'ans']];
  const CA_KEYS = ['AC', '(', ')', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', ',', '⌫', '='];
  function calcHtml() {
    const deg = ST().calcDeg !== false, prev = caTry(caExpr);
    return `<div class="ca">
      <div class="ca-screen">
        <input type="text" id="ca-in" class="ca-in" value="${esc(caExpr)}" placeholder="${esc(t('ca_ph'))}" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="none">
        <div class="ca-out" id="ca-out">${prev == null || !caExpr ? '&nbsp;' : '= ' + esc(caFmt(prev))}</div>
      </div>
      <div class="ca-fns"><button type="button" class="ca-mode" data-camode aria-pressed="${deg}">${deg ? 'DEG' : 'RAD'}</button>${CA_FN.map(([l, ins]) => `<button type="button" data-cains="${esc(ins)}">${esc(l)}</button>`).join('')}</div>
      <div class="ca-keys">${CA_KEYS.map(k => `<button type="button" data-cakey="${esc(k)}" class="${k === '=' ? 'primary' : /[÷×−+()]/.test(k) ? 'op' : k === 'AC' || k === '⌫' ? 'fx' : ''}">${esc(k)}</button>`).join('')}</div>
      ${caHist.length ? `<div class="ca-hist"><div class="ca-hist-head"><span class="label">${esc(t('ca_hist'))}</span><button type="button" class="ghost small" data-caclear>${esc(t('ca_clear'))}</button></div>
        <ul>${caHist.map((h, i) => `<li><button type="button" data-cahist="${i}"><span>${esc(h.expr)}</span><b>= ${esc(caFmt(h.v))}</b></button></li>`).join('')}</ul></div>` : ''}
      <p class="hint">${esc(t('ca_hint'))}</p>
    </div>`;
  }
  const fineMouse = () => matchMedia('(pointer: fine)').matches; // don't pop the phone keyboard for keypad taps
  function caSet(v, pos = v.length) {
    caExpr = v; caPos = pos; caJustEq = false;
    const i = $('ca-in'); if (i) { i.value = v; if (fineMouse()) { i.focus(); i.setSelectionRange(pos, pos); } }
    const o = $('ca-out'), r = caTry(v); if (o) o.innerHTML = r == null || !v ? '&nbsp;' : '= ' + esc(caFmt(r));
  }
  let caJustEq = false;
  function caInsert(s) {
    // Right after "=", an operator chains on the result; anything else starts a new calculation
    if (caJustEq && !/^[÷×−+^!%)]/.test(s)) { caExpr = ''; caPos = 0; }
    caJustEq = false;
    caSet(caExpr.slice(0, caPos) + s + caExpr.slice(caPos), caPos + s.length);
  }
  function caEquals() {
    if (!caExpr.trim()) return;
    const v = caTry(caExpr);
    if (v == null) { const o = $('ca-out'); if (o) o.innerHTML = `<span class="ca-err">${esc(t('ca_err'))}</span>`; return; }
    caHist.unshift({ expr: caExpr, v }); caHist = caHist.slice(0, 12); caAns = v;
    caExpr = caPlain(v); caPos = caExpr.length; renderTool(); caJustEq = true;
    const i = $('ca-in'); if (i && fineMouse()) { i.focus(); i.setSelectionRange(caPos, caPos); }
  }

  /* ---------- Events (the study tab, and the panel a review opens in) ---------- */
  const root = $('study'), listen = (ev, fn, opt) => [root, stage].forEach(h => h.addEventListener(ev, fn, opt));
  listen('click', e => {
    const b = e.target.closest('button'); if (!b || ST().tool !== 'tools' || ST().sub !== 'calc') return;
    if (b.dataset.cains != null) { caInsert(b.dataset.cains); return; }
    if (b.hasAttribute('data-camode')) { ST().calcDeg = ST().calcDeg === false; save(); renderTool(); return; }
    if (b.hasAttribute('data-caclear')) { caHist = []; renderTool(); return; }
    if (b.dataset.cahist != null) { const h = caHist[+b.dataset.cahist]; if (h) caSet(h.expr); return; }
    const k = b.dataset.cakey; if (!k) return;
    if (k === '=') caEquals();
    else if (k === 'AC') caSet('');
    else if (k === '⌫') { if (caPos > 0) { caExpr = caExpr.slice(0, caPos - 1) + caExpr.slice(caPos); caSet(caExpr, caPos - 1); } }
    else caInsert(k);
  });
  listen('input', e => { if (e.target.id === 'ca-in') { caJustEq = false; caExpr = e.target.value; caPos = e.target.selectionStart; caSet(caExpr, caPos); } });
  ['keyup', 'click', 'select'].forEach(ev => listen(ev, e => { if (e.target.id === 'ca-in') caPos = e.target.selectionStart; }));
  listen('keydown', e => {
    if (e.target.id !== 'ca-in') return;
    if (e.key === 'Enter') { e.preventDefault(); caEquals(); }
    else if (e.key === 'ArrowUp' && caHist.length) { e.preventDefault(); caSet(caHist[0].expr); }
    else if (e.key === 'Escape') { e.preventDefault(); caSet(''); }
  });
  listen('click', e => {
    const b = e.target.closest('button'); if (!b || ST().tool !== 'tools') return;
    if (b.dataset.stsub) { ST().sub = b.dataset.stsub; save(); renderTool(); return; }
    if (b.dataset.fcReview) { e.stopImmediatePropagation(); ST().tool = 'cards'; save(); render(); startReview(b.dataset.fcReview); return; }
    if (b.dataset.dclang) { dlang = b.dataset.dclang; if (dq) define(dq); else renderTool(); return; }
    if (b.hasAttribute('data-dcsay') && dres) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(dres.word); u.lang = dres.lang; speechSynthesis.speak(u); } catch (err) {} return; }
    if (b.dataset.dccard && dres) { const [si, di] = b.dataset.dccard.split(':').map(Number), d = dres.senses[si].defs[di]; const deck = ML.studyAddCard(t('tl_dict'), dres.word + ' (' + dres.senses[si].pos + ')', d.d); toast(t('tr_card_ok', { deck: deck.name })); return; }
    if (b.dataset.ctstyle) { ST().citeStyle = b.dataset.ctstyle; save(); renderTool(); return; }
    if (b.hasAttribute('data-ctmanual')) { cmanual = { type: 'web', authors: [], title: '', container: '', year: '', url: '', accessed: today() }; renderTool(); return; }
    if (b.dataset.ctadd && cres) { const r = Object.assign({ id: uid(), added: Date.now() }, cres[+b.dataset.ctadd]); ST().bib.push(r); cres = null; cq = ''; save(); renderTool(); return; }
    if (b.dataset.ctcopy) { const r = ST().bib.find(x => x.id === b.dataset.ctcopy); if (r) copyRich(formatRef(r, ST().citeStyle)); return; }
    if (b.hasAttribute('data-ctcopyall')) { const st = ST().citeStyle; copyRich(ST().bib.slice().sort((a, c) => sortKey(a).localeCompare(sortKey(c))).map(r => `<p>${formatRef(r, st)}</p>`).join('')); return; }
    if (b.dataset.ctdel) { ST().bib = ST().bib.filter(x => x.id !== b.dataset.ctdel); save(); renderTool(); return; }
    if (b.dataset.ucat) { ST().unitCat = b.dataset.ucat; uFrom = uTo = null; save(); renderTool(); return; }
    if (b.id === 'un-swap') { [uFrom, uTo] = [uTo, uFrom]; renderTool(); return; }
  });
  listen('submit', e => {
    const f = e.target;
    if (f.id === 'dc-form') { e.preventDefault(); e.stopImmediatePropagation(); const q = $('dc-q').value.trim(); if (q) define(q); }
    else if (f.id === 'ct-form') { e.preventDefault(); e.stopImmediatePropagation(); const q = $('ct-q').value.trim(); if (q) citeLookup(q); }
    else if (f.id === 'ct-manual') {
      e.preventDefault(); e.stopImmediatePropagation();
      const authors = f.authors.value.split(';').map(s => s.trim()).filter(Boolean).map(nameSplit);
      ST().bib.push(Object.assign({}, cmanual, { id: uid(), added: Date.now(), authors, title: f.title.value.trim(), container: f.container.value.trim(), year: f.year.value.trim(), url: f.url.value.trim() }));
      cmanual = null; cres = null; cq = ''; save(); renderTool();
    }
  }, true);
  listen('input', e => { if (e.target.id === 'un-v') { uv = e.target.value; updateUnits(); } });
  listen('change', e => { if (e.target.id === 'un-from' || e.target.id === 'un-to') { if (e.target.id === 'un-from') uFrom = e.target.value; else uTo = e.target.value; renderTool(); } });

  listen('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tool) { ST().tool = b.dataset.tool; if (b.dataset.tool !== 'cards') ST().lastTool = b.dataset.tool; save(); render(); return; }
    if (b.dataset.fcOpen) { view = { kind: 'deck', id: b.dataset.fcOpen }; renderTool(); return; }
    if (b.hasAttribute('data-fc-new')) { view.newOpen = !view.newOpen; renderTool(); if (view.newOpen) { const i = root.querySelector('#fc-newdeck input'); if (i) i.focus(); } return; }
    if (b.hasAttribute('data-fc-opts')) { view.opts = !view.opts; renderTool(); return; }
    if (b.dataset.fcFilter && view.kind === 'deck') { view.filter = b.dataset.fcFilter; view.limit = 0; renderTool(); return; }
    if (b.hasAttribute('data-fc-these') && view.kind === 'deck') { const ids = deckCards(view.id).filter(FILTERS.miss).sort((a, c) => (c.lapses || 0) - (a.lapses || 0)).map(c => c.id); if (ids.length) startReview(view.id, false, ids); return; }
    if (b.dataset.fcReview) { startReview(b.dataset.fcReview); return; }
    if (b.dataset.qzstart) { startQuiz(b.dataset.qzstart); return; }
    if (b.dataset.qzopt != null && view.kind === 'quiz' && !view.answered) { const q = view.qs[view.pos], c = ST().cards.find(x => x.id === q.cardId), i = +b.dataset.qzopt; quizAnswer(q.options[i] === c.back, { chosen: i }); return; }
    if (b.hasAttribute('data-qznext') && view.kind === 'quiz') { quizNext(); return; }
    if (b.hasAttribute('data-qzfix') && view.kind === 'quiz') { view.wrong.forEach(id => { const c = ST().cards.find(x => x.id === id); if (c) { c.due = today(); c.ivl = 0; } }); save(); startReview(view.id); return; }
    if (b.hasAttribute('data-fc-back')) {
      if (inSession()) { leaveSession(); return; }
      const here = view.kind === 'deck' && deckById(view.id), upId = here ? dParent(here) : '', fid = here && !upId ? folderOf(here) : '';
      view = view.kind === 'import' && view.deckId ? { kind: 'deck', id: view.deckId } : upId ? { kind: 'deck', id: upId } : fid ? { kind: 'folder', id: fid } : { kind: 'decks' };
      renderTool(); return;
    }
    if (b.dataset.fcSimple) { ST().simple = b.dataset.fcSimple === '1'; save(); renderTool(); return; }
    if (b.dataset.fcWhere) { ST().reviewMode = b.dataset.fcWhere; save(); renderTool(); return; }
    if (b.hasAttribute('data-fc-mode')) { ST().reviewMode = reviewMode() === 'full' ? 'panel' : 'full'; save(); renderTool(); return; }
    if (b.hasAttribute('data-fc-timer')) { ML.toggleTimer(); refreshClock(); return; }
    if (b.hasAttribute('data-fc-undo')) { undoRate(); return; }
    if (b.hasAttribute('data-fc-show')) { flip(true); return; }
    if (b.dataset.fcRate) { rate(+b.dataset.fcRate); return; }
    if (b.dataset.fcEditOpen) { view.editing = b.dataset.fcEditOpen; cardListRefresh(); return; }
    if (b.hasAttribute('data-fc-cancel')) { view.editing = null; cardListRefresh(); return; }
    if (b.dataset.fcDel) { ST().cards = ST().cards.filter(c => c.id !== b.dataset.fcDel); save(); renderTool(); return; }
    if (b.hasAttribute('data-fc-more')) { view.limit = (view.limit || LIST_STEP) + LIST_STEP; cardListRefresh(); return; }
    if (b.hasAttribute('data-fi-open')) { const deckId = b.dataset.fiOpen || null; view = { kind: 'import', deckId, target: deckId || 'new', text: '', parsed: null }; renderTool(); return; }
    if (b.hasAttribute('data-fi-go') && view.kind === 'import') { importCommit(); return; }
    if (b.hasAttribute('data-fi-copy')) { try { navigator.clipboard.writeText(t('fi_prompt')).then(() => toast(t('fi_copied'))); } catch (err) {} return; }
    if (b.dataset.srHit) { (async () => { sloading = true; renderTool(); const s = await wikiSummary(sres.lang, b.dataset.srHit); if (s) sres.top = s; sloading = false; renderTool(); })(); return; }
    if (b.id === 'sr-note' && sres && sres.top) {
      const top = sres.top;
      ML.notesAppend(`<h3>${esc(top.title)}</h3><p>${esc(top.extract || '')}</p><p><i>Wikipédia</i></p>`);
      toast(t('sr_noted')); return;
    }
    if (b.id === 'tr-swap') { const T = ST().tr; [T.from, T.to] = [T.to, T.from]; if (trOut) { trIn = trOut; trOut = ''; } save(); renderTool(); return; }
    if (b.id === 'tr-go') { trIn = $('tr-in').value; translate(); return; }
    if (b.id === 'tr-copy') { try { navigator.clipboard.writeText(trOut).then(() => toast(t('tr_copied'))); } catch (err) {} return; }
    if (b.id === 'tr-say') { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(trOut); u.lang = ST().tr.to; speechSynthesis.speak(u); } catch (err) {} return; }
    if (b.id === 'tr-card') {
      const D = ST(), name = t('fc_tr_deck');
      let deck = D.decks.find(d => d.name === name);
      if (!deck) { deck = { id: uid(), name, created: Date.now() }; D.decks.push(deck); }
      addCard(deck.id, trIn.trim(), trOut); save(); toast(t('tr_card_ok', { deck: name })); return;
    }
  });
  listen('submit', e => {
    e.preventDefault();
    const f = e.target;
    if (f.id === 'qz-type' && view.kind === 'quiz' && !view.answered) { const q = view.qs[view.pos], c = ST().cards.find(x => x.id === q.cardId), given = $('qz-in').value; if (!given.trim()) return; quizAnswer(closeEnough(given, c.back), { given }); return; }
    if (f.id === 'fc-newdeck') { const v = f.querySelector('input').value.trim(); if (!v) return; const d = { id: uid(), name: v.slice(0, 60), created: Date.now() }; if (view.kind === 'folder' && folderById(view.id)) { d.folder = view.id; d.order = 1e6; } ST().decks.push(d); save(); view = { kind: 'deck', id: d.id, addOpen: true }; renderTool(); const n = root.querySelector('#fc-add [name=front]'); if (n && matchMedia('(pointer: fine)').matches) n.focus(); return; }
    if (f.id === 'fc-subdeck' && view.kind === 'deck') { const v = f.querySelector('input').value.trim(); if (!v) return; ST().decks.push({ id: uid(), name: v.slice(0, 60), created: Date.now(), parent: view.id }); save(); renderTool(); const n = root.querySelector('#fc-subdeck input'); if (n) n.focus(); return; }
    if (f.id === 'fc-add') { addCard(view.id, f.front.value, f.back.value); save(); renderTool(); toast(t('fc_added')); const n = root.querySelector('#fc-add [name=front]'); if (n) n.focus(); return; }
    if (f.dataset.fcEdit) { const c = ST().cards.find(x => x.id === f.dataset.fcEdit); if (c) { c.front = f.front.value.trim(); c.back = f.back.value.trim(); c.updated = Date.now(); save(); } view.editing = null; renderTool(); return; }
    if (f.id === 'sr-form') { const q = $('sr-q').value.trim(); if (q) search(q); }
  });
  listen('change', e => {
    if (e.target.id === 'tr-from' || e.target.id === 'tr-to') { ST().tr[e.target.id === 'tr-from' ? 'from' : 'to'] = e.target.value; trIn = $('tr-in').value; save(); }
  });
  listen('input', e => { if (e.target.id === 'tr-in') trIn = e.target.value; });
  // Flashcards: tap the card to flip; the deck's search and the import form update only their own part of the page
  listen('click', e => {
    if (!e.target.closest('[data-fc-flip]') || String(getSelection() || '')) return;
    flip();
  });
  const cardListRefresh = () => { const el = $('fc-list-box'); if (el && view.kind === 'deck') ML.keepInputs(el, () => { el.innerHTML = cardListHtml(view.id); }); };
  let fiT = 0;
  listen('input', e => {
    const id = e.target.id;
    if (id === 'fc-find' && view.kind === 'deck') { view.find = e.target.value; view.limit = 0; cardListRefresh(); }
    else if (id === 'fi-text' && view.kind === 'import') { view.text = e.target.value; clearTimeout(fiT); fiT = setTimeout(() => { if (view.kind === 'import') importParse(); }, 180); }
    else if (id === 'fi-name' && view.kind === 'import') { view.name = e.target.value; view.nameEdited = true; }
  });
  listen('change', e => {
    if (e.target.id === 'fi-input') importFile(e.target.files[0]);
    else if (e.target.id === 'fi-target' && view.kind === 'import') { view.target = e.target.value; importRefresh(); }
    else if (e.target.id === 'fc-move' && view.kind === 'deck') { const d = deckById(view.id), v = e.target.value; if (d && !dUnder(d.id).has(v) && (!v || deckById(v))) { if (v) d.parent = v; else delete d.parent; save(); renderTool(); } }
    else if (e.target.id === 'fc-sort' && view.kind === 'deck') { view.sort = e.target.value; cardListRefresh(); }
    else if (e.target.id === 'fc-subj' && view.kind === 'deck') { const d = deckById(view.id), v = e.target.value; if (v === '__new') { ML.setTab('subjects'); return; } if (d) { if (v && subjects().some(s => s.id === v)) d.subject = v; else delete d.subject; save(); renderTool(); } }
    else if (e.target.id === 'fc-newper' && view.kind === 'deck') { const d = ST().decks.find(x => x.id === view.id); if (d) { d.newPer = +e.target.value; save(); renderTool(); } }
  });
  listen('dragover', e => { const z = e.target.closest('#fi-zone'); if (z) { e.preventDefault(); z.classList.add('over'); } });
  listen('dragleave', e => { const z = e.target.closest('#fi-zone'); if (z) z.classList.remove('over'); });
  listen('drop', e => { const z = e.target.closest('#fi-zone'); if (z) { e.preventDefault(); z.classList.remove('over'); importFile(e.dataTransfer.files[0]); } });
  listen('keydown', e => { if (e.target.id === 'tr-in' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); trIn = e.target.value; translate(); } });
  // Deleting a deck asks for a second tap; the button is re-rendered, so arm it by hand
  let delArmed = null;
  listen('click', e => {
    const b = e.target.closest('#fc-del-deck'); if (!b) return;
    if (delArmed !== view.id) { delArmed = view.id; b.textContent = t('tap_again'); setTimeout(() => { if (delArmed) { delArmed = null; const x = $('fc-del-deck'); if (x) x.textContent = t('fc_del_deck'); } }, 3000); return; }
    const id = view.id, gone = deckById(id), up = gone ? dParent(gone) : ''; delArmed = null;
    ST().decks.forEach(d => { if (d.parent === id) { if (up) d.parent = up; else delete d.parent; } }); // sub-decks move up one level, with their cards
    ST().decks = ST().decks.filter(d => d.id !== id); ST().cards = ST().cards.filter(c => c.deck !== id);
    view = up ? { kind: 'deck', id: up } : { kind: 'decks' }; save(); renderTool(); toast(t('fc_deck_deleted'));
  });
  // Review keys: Space flips, 1-4 rate, Esc leaves a panel. Capture phase so the tab shortcuts (1-7) don't fire meanwhile.
  addEventListener('keydown', e => {
    if (!inSession() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!stageOn && (S.tab !== 'study' || ST().tool !== 'cards' || $('tab-study').hidden)) return;
    if (stageOn && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); leaveSession(); return; }
    if (ML.isTyping(e)) return;
    const onBtn = e.target.closest && e.target.closest('button');
    if (view.kind === 'review' && view.queue.length) {
      if ((e.key === ' ' || e.key === 'Enter') && !(onBtn && !onBtn.hasAttribute('data-fc-show'))) { e.preventDefault(); e.stopPropagation(); if (!view.shown) flip(true); else rate(3); return; }
      if (view.shown && e.key.length === 1 && '1234'.includes(e.key)) { e.preventDefault(); e.stopPropagation(); rate(+e.key); return; }
    }
    if (stageOn && e.key !== 'Tab' && !onBtn) e.stopPropagation(); // nothing reaches the app behind the panel
  }, true);

  on('tab', name => { if (name === 'study') render(); });
  on('premium', () => render());
  on('started', () => { const l = $('study-lock'); if (l) l.style.display = ML.isPremium() ? 'none' : ''; if (S.tab === 'study') render(); });
  ML.renderStudy = render;
  ML.studyLockedHtml = lockedHtml;

  /* ---------- Arranging decks (3.101, organize.js): right-click / long press menu, rename, colour, drag ---------- */
  ML.addStrings({
    fr: { fc_c_open: 'Ouvrir', fc_c_ren: 'Renommer', fc_c_sub: 'Nouveau sous-paquet', fc_c_top: 'Mettre au premier niveau', fc_c_imp: 'Importer des cartes ici' },
    en: { fc_c_open: 'Open', fc_c_ren: 'Rename', fc_c_sub: 'New sub-deck', fc_c_top: 'Move to the top level', fc_c_imp: 'Import cards here' },
  });
  function delDeck(id) { // sub-decks move up one level, with their cards
    const gone = deckById(id), up = gone ? dParent(gone) : '';
    ST().decks.forEach(d => { if (d.parent === id) { if (up) d.parent = up; else delete d.parent; } });
    ST().decks = ST().decks.filter(d => d.id !== id); ST().cards = ST().cards.filter(c => c.deck !== id);
    if (view.id === id || view.kind !== 'deck') view = up && view.id === id ? { kind: 'deck', id: up } : view.id === id ? { kind: 'decks' } : view;
    save(); renderTool(); toast(t('fc_deck_deleted'));
  }
  const openDeck = (id, extra) => { ST().tool = 'cards'; view = Object.assign({ kind: 'deck', id }, extra || {}); save(); render(); };
  const kId = el => (el.dataset.ogId || '').replace(/^k:/, '');
  /* ---------- Folders, Arrange mode, deck settings, card menu (3.115) ---------- */
  ML.addStrings({
    fr: { fc_todayn2: '{n} revues aujourd’hui', fc_todayn2_one: '{n} revue aujourd’hui', fc_new_n: '{n} nouvelles', fc_new_n_one: '{n} nouvelle',
      fc_folders: 'Dossiers', fc_nofolder: 'Sans dossier', fc_decks_h: 'Paquets', fc_fnew: '+ Nouveau dossier', fc_fnew_opt: 'Nouveau dossier…', fc_fname_ph: 'Nom du dossier (ex. Biologie)',
      fc_ffrom: 'Un dossier par matière', fc_ffrom_ok: '{n} dossiers créés depuis tes matières', fc_ffrom_ok_one: '{n} dossier créé depuis tes matières',
      fc_fdecks: '{n} paquets', fc_fdecks_one: '{n} paquet', fc_fempty_s: 'Vide', fc_fempty: 'Dossier vide. Glisse un paquet ici, ou crée-en un.', fc_fdrop: 'Dépose un paquet ici pour le sortir de son dossier.',
      fc_frev: 'Réviser le dossier', fc_fadd: '+ Paquet dans ce dossier', fc_fdel: 'Supprimer le dossier', fc_fdeleted: 'Dossier supprimé. Ses paquets sont restés.',
      fc_folder: 'Dossier', fc_folder_none: 'Aucun', fc_moved_f: 'Rangé dans « {f} »', fc_moved_out: 'Sorti du dossier', fc_c_out: 'Sortir du dossier',
      fc_arrange: 'Ranger', fc_arr_hint: 'Glisse par la poignée ou utilise les flèches.', fc_arr_done: 'Terminé', fc_up: 'Monter', fc_down: 'Descendre',
      fc_add_card: '+ Carte', fc_add_sub: '+ Sous-paquet', fc_settings: 'Réglages du paquet', fc_in_this: 'Dans ce paquet · {n} cartes', fc_in_this_one: 'Dans ce paquet · {n} carte', fc_card_menu: 'Plus' },
    en: { fc_todayn2: '{n} reviews today', fc_todayn2_one: '{n} review today', fc_new_n: '{n} new', fc_new_n_one: '{n} new',
      fc_folders: 'Folders', fc_nofolder: 'No folder', fc_decks_h: 'Decks', fc_fnew: '+ New folder', fc_fnew_opt: 'New folder…', fc_fname_ph: 'Folder name (e.g. Biology)',
      fc_ffrom: 'One folder per subject', fc_ffrom_ok: '{n} folders made from your subjects', fc_ffrom_ok_one: '{n} folder made from your subjects',
      fc_fdecks: '{n} decks', fc_fdecks_one: '{n} deck', fc_fempty_s: 'Empty', fc_fempty: 'Empty folder. Drag a deck here, or make one.', fc_fdrop: 'Drop a deck here to take it out of its folder.',
      fc_frev: 'Review the folder', fc_fadd: '+ Deck in this folder', fc_fdel: 'Delete the folder', fc_fdeleted: 'Folder deleted. Its decks stayed.',
      fc_folder: 'Folder', fc_folder_none: 'None', fc_moved_f: 'Moved to "{f}"', fc_moved_out: 'Taken out of the folder', fc_c_out: 'Take out of the folder',
      fc_arrange: 'Arrange', fc_arr_hint: 'Drag by the handle or use the arrows.', fc_arr_done: 'Done', fc_up: 'Move up', fc_down: 'Move down',
      fc_add_card: '+ Card', fc_add_sub: '+ Sub-deck', fc_settings: 'Deck settings', fc_in_this: 'In this deck · {n} cards', fc_in_this_one: 'In this deck · {n} card', fc_card_menu: 'More' },
  });
  const arranged = () => { if (!ST().arranged) ST().arranged = true; };
  function addFolder(name) {
    const v = String(name || '').trim().slice(0, 40); if (!v) return null;
    let f = folders().find(x => x.name.toLowerCase() === v.toLowerCase());
    if (!f) { f = { id: uid(), name: v, order: folders().length }; folders().push(f); }
    return f;
  }
  function setFolder(d, fid) { // a deck goes into a folder (or out of it); a sub-deck becomes a top-level deck there
    if (!d) return;
    if (fid && folderById(fid)) { if (dParent(d)) delete d.parent; d.folder = fid; d.order = 1e6; } else delete d.folder;
  }
  function delFolder(fid) {
    ST().decks.forEach(d => { if (d.folder === fid) delete d.folder; });
    ST().folders = folders().filter(f => f.id !== fid);
    if (view.kind === 'folder' && view.id === fid) view = { kind: 'decks' };
    save(); renderTool(); toast(t('fc_fdeleted'));
  }
  // The rows a deck is arranged among: its parent's sub-decks, or the top-level decks of its folder (all of them when there is no folder)
  function siblingsOf(d) {
    const pid = dParent(d); if (pid) return dKids(pid);
    const tops = dKids(''); return folders().length ? tops.filter(x => folderOf(x) === folderOf(d)) : tops;
  }
  function moveBy(key, dir) {
    const [k, id] = key.split(':');
    if (k === 'f') { const ids = fSorted().map(f => f.id), i = ids.indexOf(id), j = i + dir; if (i < 0 || j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; ids.forEach((x, n) => { folderById(x).order = n; }); }
    else { const d = deckById(id); if (!d) return; const ids = siblingsOf(d).map(x => x.id), i = ids.indexOf(id), j = i + dir; if (i < 0 || j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; ids.forEach((x, n) => { deckById(x).order = n; }); }
    arranged(); save(); renderTool();
    const b = root.querySelector(`[data-fc-mv="${key}"][data-dir="${dir}"]`); if (b && !b.disabled) b.focus({ preventScroll: true });
  }
  listen('click', e => {
    const b = e.target.closest('button'); if (!b || ST().tool !== 'cards') return;
    if (b.dataset.fcFopen) { view = { kind: 'folder', id: b.dataset.fcFopen }; renderTool(); return; }
    if (b.hasAttribute('data-fc-fnew')) { view.fNew = true; renderTool(); const i = root.querySelector('#fc-newfolder input'); if (i) i.focus(); return; }
    if (b.hasAttribute('data-fc-ffrom')) { foldersFromSubjects(); return; }
    if (b.hasAttribute('data-fc-plus')) { const r = b.getBoundingClientRect(); ML.ctx.open(plusItems(), r.right - 8, r.bottom + 4, t('fc2_new')); return; }
    if (b.hasAttribute('data-fc-find')) { view.findOpen = !view.findOpen; if (!view.findOpen) view.dq = ''; renderTool(); const i = view.findOpen && $('fc-dfind'); if (i) i.focus(); return; }
    if (b.hasAttribute('data-fc-srcopen') && view.kind === 'deck') { const d = deckById(view.id); if (d && d.src && ML.libOpenCards) ML.libOpenCards(d.src.doc, d.id, d.src.from); return; }
    if (b.hasAttribute('data-fc-arrange')) { view.arrange = !view.arrange; if (!view.arrange) arranged(); save(); renderTool(); return; }
    if (b.dataset.fcMv) { moveBy(b.dataset.fcMv, +b.dataset.dir); return; }
    if (b.hasAttribute('data-fc-menu') || b.hasAttribute('data-fc-cmenu')) { const r = b.getBoundingClientRect(); ML.ctx.openFor(b, r.right - 8, r.bottom); return; }
    if (b.hasAttribute('data-fc-set') && view.kind === 'deck') { view.set = !view.set; renderTool(); return; }
    if (b.hasAttribute('data-fc-addopen') && view.kind === 'deck') { view.addOpen = !view.addOpen; renderTool(); const n = view.addOpen && root.querySelector('#fc-add [name=front]'); if (n) n.focus(); return; }
    if (b.hasAttribute('data-fc-subopen') && view.kind === 'deck') { view.subOpen = !view.subOpen; renderTool(); const n = view.subOpen && root.querySelector('#fc-subdeck input'); if (n) n.focus(); return; }
    if (b.hasAttribute('data-fc-ren') && view.kind === 'deck') { view.ren = true; view.set = false; renderTool(); const i = root.querySelector('#fc-ren input'); if (i) { i.focus(); i.select(); } return; }
    if (b.dataset.fcColor != null && view.kind === 'deck') { const d = deckById(view.id); if (d) { if (b.dataset.fcColor) d.color = b.dataset.fcColor; else delete d.color; save(); renderTool(); } return; }
  });
  listen('submit', e => {
    const f = e.target;
    if (f.id === 'fc-newfolder') {
      e.preventDefault(); e.stopImmediatePropagation();
      const nf = addFolder(f.querySelector('input').value); view.fNew = false;
      if (nf && view.fFor) { setFolder(deckById(view.fFor), nf.id); view = { kind: 'deck', id: view.fFor }; }
      save(); renderTool(); return;
    }
    if (f.id === 'fc-fren') { e.preventDefault(); e.stopImmediatePropagation(); const fo = folderById(view.id), v = f.querySelector('input').value.trim().slice(0, 40); if (fo && v) fo.name = v; view.fRen = false; save(); renderTool(); }
  }, true);
  function foldersFromSubjects() {
    let n = 0;
    dKids('').forEach(d => { const s = subjOf(d); if (!s || folderOf(d)) return; const had = folders().length, f = addFolder(s.name); if (folders().length > had) n++; if (!f.color && s.color) { const i = subjects().indexOf(s) % ML.COLORS.length; f.color = ML.COLORS[i]; } d.folder = f.id; });
    save(); renderTool(); toast(tn('fc_ffrom_ok', n));
  }
  listen('input', e => {
    if (e.target.id !== 'fc-dfind') return;
    view.dq = e.target.value;
    const box = $('fc-dlist');
    if (view.dq.trim() && box) box.innerHTML = findHtml();
    else { const pos = e.target.selectionStart; renderTool(); const i = $('fc-dfind'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (err) {} } }
  });
  listen('keydown', e => { if (e.key === 'Escape' && e.target.id === 'fc-dfind') { e.stopPropagation(); view.findOpen = false; view.dq = ''; renderTool(); } }, true);
  listen('change', e => {
    const id = e.target.id; if (view.kind !== 'deck') return;
    if (id === 'fc-show') { view.filter = e.target.value; view.limit = 0; renderTool(); const s = $('fc-show'); if (s) s.focus(); return; }
    const d = deckById(view.id); if (!d) return;
    if (id === 'fc-doc') {
      const v = e.target.value;
      if (!v) delete d.src;
      else if (!d.src || d.src.doc !== v) { const doc = (ML.libList ? ML.libList() : []).find(x => x.id === v); d.src = { doc: v, name: doc ? doc.name : (d.src && d.src.name) || '' }; }
      save(); renderTool(); return;
    }
    if ((id === 'fc-pfrom' || id === 'fc-pto') && d.src) {
      const a = parseInt($('fc-pfrom').value, 10), z = parseInt($('fc-pto').value, 10);
      if (a > 0) d.src.from = a; else delete d.src.from;
      if (z > 0) d.src.to = Math.max(z, d.src.from || 1); else delete d.src.to;
      save(); renderTool();
    }
  });
  listen('change', e => {
    if (e.target.id !== 'fc-folder' || view.kind !== 'deck') return;
    const d = deckById(view.id), v = e.target.value;
    if (v === '__new') { view = { kind: 'decks', fNew: true, fFor: view.id }; renderTool(); const i = root.querySelector('#fc-newfolder input'); if (i) i.focus(); return; }
    setFolder(d, v); save(); renderTool();
  });
  listen('keydown', e => { if (e.key === 'Escape' && e.target.closest && e.target.closest('#fc-fren, #fc-newfolder')) { e.stopPropagation(); view.fRen = false; view.fNew = false; renderTool(); } }, true);
  ML.ctx.add('#study [data-fc-card]', el => {
    const id = el.dataset.fcCard, c = ST().cards.find(x => x.id === id); if (!c) return [];
    return [
      { label: t('fc_edit'), fn: () => { view.editing = id; cardListRefresh(); } },
      { sep: true },
      { label: t('fc_delete'), danger: true, armed: true, fn: () => { ST().cards = ST().cards.filter(x => x.id !== id); save(); renderTool(); } },
    ];
  }, el => { const c = ST().cards.find(x => x.id === el.dataset.fcCard); return c ? c.front.slice(0, 40) : ''; });
  function folderItems(fid) {
    const f = folderById(fid); if (!f) return [];
    const c = fCount(fid);
    return [
      c ? { label: `${t('fc_frev')} · ${c}`, fn: () => { ST().tool = 'cards'; save(); render(); startReview('f:' + fid); } } : null,
      view.kind === 'folder' && view.id === fid ? null : { label: t('fc_c_open'), fn: () => { ST().tool = 'cards'; view = { kind: 'folder', id: fid }; save(); render(); } },
      { label: t('fc_c_ren'), fn: () => { ST().tool = 'cards'; view = { kind: 'folder', id: fid, fRen: true }; save(); render(); const i = root.querySelector('#fc-fren input'); if (i) { i.focus(); i.select(); } } },
      { label: t('og_color'), colors: { value: f.color, pick: v => { if (v) f.color = v; else delete f.color; save(); renderTool(); } } },
      { sep: true },
      { label: t('fc_fdel'), danger: true, armed: true, fn: () => delFolder(fid) },
    ];
  }
  ML.ctx.add('#study [data-og-id]', el => {
    if ((el.dataset.ogId || '').startsWith('f:')) return folderItems(el.dataset.ogId.slice(2));
    const id = kId(el), d = deckById(id); if (!d) return [];
    const due = queueFor(id).length;
    return [
      due ? { label: `${t('fc_review')} · ${due}`, fn: () => { ST().tool = 'cards'; save(); render(); startReview(id); } } : null,
      { label: t('fc_c_open'), fn: () => openDeck(id) },
      { label: t('fc_c_ren'), fn: () => { openDeck(id, { ren: true }); const i = document.querySelector('#fc-ren input'); if (i) { i.focus(); i.select(); } } },
      { label: t('og_color'), colors: { value: d.color, pick: c => { if (c) d.color = c; else delete d.color; save(); renderTool(); } } },
      { label: t('fc_c_sub'), fn: () => { openDeck(id, { subOpen: true }); const i = document.querySelector('#fc-subdeck input'); if (i) i.focus(); } },
      dParent(d) ? { label: t('fc_c_top'), fn: () => { delete d.parent; d.order = 1e6; save(); renderTool(); } } : null,
      !dParent(d) && folderOf(d) ? { label: t('fc_c_out'), fn: () => { delete d.folder; d.order = 1e6; save(); renderTool(); toast(t('fc_moved_out'), { key: 'fcmove' }); } } : null,
      { sep: true },
      { label: t('fc_del_deck'), danger: true, armed: true, fn: () => delDeck(id) },
    ];
  }, el => { const k = el.dataset.ogId || ''; const x = k.startsWith('f:') ? folderById(k.slice(2)) : deckById(kId(el)); return x ? x.name : ''; });
  listen('submit', e => {
    if (e.target.id !== 'fc-ren') return;
    e.preventDefault(); e.stopPropagation();
    const d = deckById(view.id), v = e.target.querySelector('input').value.trim().slice(0, 60);
    if (d && v) d.name = v;
    view.ren = false; save(); renderTool();
  }, true);
  listen('keydown', e => { if (e.key === 'Escape' && e.target.closest && e.target.closest('#fc-ren')) { e.stopPropagation(); view.ren = false; renderTool(); } }, true);
  /* A deck: before / after another deck (it takes that deck's level, its folder and, without folders, its subject), into a deck
     (a sub-deck), into a folder row or onto « No folder » / the back button. A folder: before / after another folder. */
  const kindOf = x => (x || '').slice(0, 2);
  ML.dragSort({
    root: () => (view.kind === 'deck' || view.kind === 'decks' || view.kind === 'folder' ? root : null), item: '[data-og-id^="k:"], [data-og-id^="f:"]', id: el => el.dataset.ogId,
    into: (dragId, tid) => {
      if (kindOf(dragId) !== 'k:') return false;
      const a = dragId.slice(2);
      if (kindOf(tid) === 'f:') { const fid = tid.slice(2), d = deckById(a); return !!d && (!fid || !!folderById(fid)) && (fid !== folderOf(d) || !!dParent(d)); }
      const b = tid.replace(/^k:/, ''); return a !== b && !dUnder(a).has(b) && !!deckById(b);
    },
    order: (dragId, tid) => { if (kindOf(dragId) !== kindOf(tid)) return false; if (kindOf(dragId) === 'f:') return true; const a = dragId.slice(2), b = tid.replace(/^k:/, ''); return !dUnder(a).has(b); },
    drop: (dragId, tid, where) => {
      arranged();
      if (kindOf(dragId) === 'f:') { if (kindOf(tid) !== 'f:' || where === 'into') return; ML.reorder(fSorted().map(f => f.id), dragId.slice(2), tid.slice(2), where).forEach((x, i) => { folderById(x).order = i; }); save(); renderTool(); return; }
      const id = dragId.slice(2), d = deckById(id); if (!d) return;
      if (kindOf(tid) === 'f:') { const fid = tid.slice(2); setFolder(d, fid); save(); renderTool(); toast(fid ? t('fc_moved_f', { f: folderById(fid).name }) : t('fc_moved_out'), { key: 'fcmove' }); return; }
      const target = tid.replace(/^k:/, ''), td = deckById(target);
      if (!td || dUnder(id).has(target)) return;
      if (where === 'into') { d.parent = target; d.order = 1e6; }
      else {
        const pid = dParent(td);
        if (pid) d.parent = pid;
        else { delete d.parent; if (folders().length) { if (folderOf(td)) d.folder = folderOf(td); else delete d.folder; } else if (td.subject) d.subject = td.subject; else delete d.subject; }
        ML.reorder(siblingsOf(td).map(x => x.id), id, target, where).forEach((x, i) => { deckById(x).order = i; });
      }
      save(); renderTool();
    },
  });

  /* ---------- Cards v2 (3.129, proposals/cards-v2 option A): a deck tied to a document, the deck beside the PDF, the phone strip ----------
     A deck may say where its cards come from: d.src = { doc, name, from?, to? } (a Library document id, its name for the
     devices that don't hold the file, and a page range; no range = the whole document). It syncs with the deck; the file
     stays on its device. The reader's Cards column shows the deck of the page being read and reviews it in place. */
  ML.addStrings({
    fr: { fc2_today: 'Aujourd’hui', fc2_all: 'Tous les paquets', fc2_find: 'Chercher un paquet', fc2_find_none: 'Aucun paquet ne correspond.', fc2_new: 'Nouveau',
      fc2_m_deck: 'Nouveau paquet', fc2_m_folder: 'Nouveau dossier', fc2_m_import: 'Importer des cartes', fc2_rev_full: 'Réviser en plein écran', fc2_rev_panel: 'Réviser dans la section de droite',
      fc2_more_n: '+ {n} autres paquets dans la liste', fc2_more_n_one: '+ {n} autre paquet dans la liste', fc2_show: 'Afficher',
      fc2_open: 'Ouvrir', fc2_elsewhere: 'sur un autre appareil', fc2_pp: 'p. {a}–{b}', fc2_pfrom_only: 'dès la p. {a}', fc2_whole: 'tout le document',
      fc2_doc: 'Document', fc2_doc_none: 'Aucun', fc2_pages: 'Pages', fc2_pfrom: 'de', fc2_pto: 'à', fc2_pall: 'toutes', fc2_more: 'Plus', fc2_lib: 'Bibliothèque', fc2_strip: 'Sections d’Étude',
      sp_of: 'carte {k} sur {n}', sp_stop: 'Arrêter', sp_show: 'Voir la réponse', sp_hint: 'Touche la carte ou Espace', sp_done: '{n} cartes revues.', sp_done_one: '{n} carte revue.',
      sp_open: 'Ouvrir dans Cartes', sp_none: 'Pas encore de carte. Surligne un passage puis « Carte », ou ajoute-la ici.', sp_back: 'Retour au paquet' },
    en: { fc2_today: 'Today', fc2_all: 'All decks', fc2_find: 'Find a deck', fc2_find_none: 'No deck matches.', fc2_new: 'New',
      fc2_m_deck: 'New deck', fc2_m_folder: 'New folder', fc2_m_import: 'Import cards', fc2_rev_full: 'Review in full screen', fc2_rev_panel: 'Review in the right section',
      fc2_more_n: '+ {n} more decks in the list', fc2_more_n_one: '+ {n} more deck in the list', fc2_show: 'Show',
      fc2_open: 'Open', fc2_elsewhere: 'on another device', fc2_pp: 'p. {a}–{b}', fc2_pfrom_only: 'from p. {a}', fc2_whole: 'whole document',
      fc2_doc: 'Document', fc2_doc_none: 'None', fc2_pages: 'Pages', fc2_pfrom: 'from', fc2_pto: 'to', fc2_pall: 'all', fc2_more: 'More', fc2_lib: 'Library', fc2_strip: 'Study sections',
      sp_of: 'card {k} of {n}', sp_stop: 'Stop', sp_show: 'Show answer', sp_hint: 'Tap the card or press Space', sp_done: '{n} cards reviewed.', sp_done_one: '{n} card reviewed.',
      sp_open: 'Open in Cards', sp_none: 'No cards yet. Highlight a passage and pick Card, or add one here.', sp_back: 'Back to the deck' },
  });
  const rangeTxt = s => (!s ? '' : s.from && s.to ? t('fc2_pp', { a: s.from, b: s.to }) : s.from ? t('fc2_pfrom_only', { a: s.from }) : t('fc2_whole'));
  ML.studyRangeTxt = rangeTxt;
  function srcHtml(d) {
    const s = d.src; if (!s || !s.doc) return '';
    const has = ML.libHas ? ML.libHas(s.doc) : null; // null: the Library has not loaded yet
    return `<div class="fc2-src">${DOC_ICON}<span class="fc2-tx"><b>${esc(s.name || t('fc2_doc'))}</b><small>${esc([rangeTxt(s), has === false ? t('fc2_elsewhere') : ''].filter(Boolean).join(' · '))}</small></span>${has === false ? '' : `<button type="button" class="small" data-fc-srcopen>${esc(t('fc2_open'))}</button>`}</div>`;
  }
  function docFieldHtml(d) {
    if (!ML.libList) return '';
    const docs = ML.libList().filter(x => x.kind === 'pdf' || x.kind === 'sheet' || x.kind === 'image'), s = d.src || null;
    const opts = docs.map(x => `<option value="${esc(x.id)}" ${s && s.doc === x.id ? 'selected' : ''}>${esc(x.name.slice(0, 60))}</option>`).join('')
      + (s && s.doc && !docs.some(x => x.id === s.doc) ? `<option value="${esc(s.doc)}" selected>${esc((s.name || '').slice(0, 50) + ' (' + t('fc2_elsewhere') + ')')}</option>` : '');
    const doc = s && docs.find(x => x.id === s.doc), max = doc && doc.pages ? ` max="${doc.pages}"` : '';
    return `<label class="fc-newper"><span>${esc(t('fc2_doc'))}</span><select id="fc-doc"><option value="">${esc(t('fc2_doc_none'))}</option>${opts}</select></label>
      ${s && (!doc || doc.kind === 'pdf') ? `<div class="fc-newper fc2-pages"><span>${esc(t('fc2_pages'))}</span><span class="fc2-pp">${esc(t('fc2_pfrom'))} <input type="number" id="fc-pfrom" min="1"${max} inputmode="numeric" value="${s.from || ''}" placeholder="1" aria-label="${esc(t('fc2_pages') + ' ' + t('fc2_pfrom'))}"> ${esc(t('fc2_pto'))} <input type="number" id="fc-pto" min="1"${max} inputmode="numeric" value="${s.to || ''}" placeholder="${esc(doc && doc.pages ? String(doc.pages) : t('fc2_pall'))}" aria-label="${esc(t('fc2_pages') + ' ' + t('fc2_pto'))}"></span></div>` : ''}`;
  }
  on('lib:list', () => { if (S.tab === 'study' && ST().tool === 'cards' && view.kind === 'deck' && !inSession()) renderTool(); });
  // The decks tied to a document, and the one for a page: the narrowest range holding it, else one for the whole document
  ML.studyDocDecks = docId => ST().decks.filter(d => d.src && d.src.doc === docId).map(d => ({ id: d.id, name: d.name, from: d.src.from || 0, to: d.src.to || 0 }))
    .sort((a, b) => (a.from || 0) - (b.from || 0) || a.name.localeCompare(b.name));
  ML.studyDeckForPage = (docId, page) => {
    const ds = ML.studyDocDecks(docId), p = page || 0;
    const fits = ds.filter(x => x.from && p && p >= x.from && (!x.to || p <= x.to)).sort((a, b) => ((a.to || 1e6) - a.from) - ((b.to || 1e6) - b.from));
    return (fits[0] || ds.find(x => !x.from) || {}).id || '';
  };
  ML.studyLinkDeck = (deckId, src) => { const d = deckById(deckId); if (!d) return; if (src) d.src = Object.assign({}, src); else delete d.src; save(); };
  ML.studyNewDocDeck = (name, src) => {
    const sib = ST().decks.find(d => d.src && d.src.doc === src.doc && !dParent(d)), d = { id: uid(), name: String(name || src.name || t('fc_nb_deck')).slice(0, 60), created: Date.now(), src: Object.assign({}, src) };
    if (sib && folderOf(sib)) d.folder = folderOf(sib); // beside the document's other decks
    ST().decks.push(d); save(); return d.id;
  };
  ML.studyOpenDeck = id => { if (deckById(id)) { if (ML.libClose) ML.libClose(); openDeck(id); ML.setTab('study'); } };

  /* The deck beside a document: its own small review (the page's view, its keys), sharing the scheduling with the Cards tab */
  let pv = null; // { deck, queue, total, shown, done, add }
  const pvFor = id => (pv && pv.deck === id ? pv : (pv = { deck: id, queue: null, total: 0, shown: false, done: 0, add: false }));
  function panelHtml(id) {
    const d = deckById(id); if (!d) return '';
    const P = pvFor(id);
    if (P.queue) {
      const c = P.queue.length && ST().cards.find(x => x.id === P.queue[0]);
      if (!c) return `<div class="rdc-done"><p>${esc(tn('sp_done', P.done))}</p><button type="button" class="small" data-sp-stop>${esc(t('sp_back'))}</button></div>`;
      const k = Math.min(P.total, P.done + 1), pct = P.total ? Math.min(100, P.done / P.total * 100) : 0, pg = (c.back.match(/\((?:p\.|page)\s*(\d+)\)\s*$/i) || [])[1];
      const rates = simple() ? `<button type="button" data-sp-rate="1">${esc(t('fc_again'))}</button><button type="button" class="primary" data-sp-rate="3">${esc(t('fc_next'))}</button>`
        : [1, 2, 3, 4].map(q => `<button type="button" class="${q === 3 ? 'primary' : ''}" data-sp-rate="${q}"><b>${esc(t(['', 'fc_again', 'fc_hard', 'fc_good', 'fc_easy'][q]))}</b><small>${esc(ivlLabel(schedule(c, q).ivl))}</small></button>`).join('');
      return `<div class="rdc-rev"><div class="rdc-top"><b>${esc(d.name)}</b><small>${esc(t('sp_of', { k, n: P.total }))}</small><button type="button" class="small ghost" data-sp-stop>${esc(t('sp_stop'))}</button></div>
        <i class="fc-prog"><em style="width:${pct.toFixed(1)}%"></em></i>
        <div class="rdc-card${P.shown ? ' shown' : ''}" data-sp-flip role="button" tabindex="0" aria-label="${esc(t('sp_show'))}">${pg ? `<small class="rdc-pg">${esc(t('lb_hit', { n: pg }))}</small>` : ''}<div class="rdc-q">${multiline(c.front)}</div>${P.shown ? `<div class="rdc-a">${multiline(c.back)}</div>` : `<small class="rdc-hint">${esc(t('sp_hint'))}</small>`}</div>
        <div class="rdc-rates${simple() ? ' one' : ''}">${P.shown ? rates : `<button type="button" class="primary" data-sp-show>${esc(t('sp_show'))}</button>`}</div></div>`;
    }
    const cs = deckCards(id).slice().reverse(), cn = countsOf(id), due = cn.all;
    return `<div class="rdc-head"><b>${esc(d.name)}</b><small>${esc([countTxt(cn) || (cs.length ? t('fc_uptodate') : ''), tn('fc_cards_n', cs.length)].filter(Boolean).join(' · '))}</small></div>
      <div class="fc2-two">${due ? `<button type="button" class="primary small" data-sp-review>${esc(t('fc_review'))} · ${due}</button>` : ''}<button type="button" class="small" data-sp-add aria-expanded="${!!P.add}">${esc(t('fc_add_card'))}</button></div>
      ${P.add ? `<form class="fc-add" id="sp-add" autocomplete="off"><textarea name="front" rows="2" maxlength="${FRONT_MAX}" placeholder="${esc(t('fc_front'))}" required></textarea><textarea name="back" rows="3" maxlength="${BACK_MAX}" placeholder="${esc(t('fc_backside'))}" required></textarea><button type="submit" class="primary small">${esc(t('fc_add'))}</button></form>` : ''}
      ${cs.length ? `<ul class="fc-list rdc-list">${cs.slice(0, 40).map(c => `<li><div class="fc-q">${multiline(c.front)}</div><div class="fc-a">${multiline(c.back)}</div><small>${esc(dueTxt(c))}</small></li>`).join('')}</ul>` : `<p class="hint">${esc(t('sp_none'))}</p>`}
      <button type="button" class="link rdc-openlink" data-sp-open="${esc(id)}">${esc(t('sp_open'))}</button>`;
  }
  function panelRate(q) {
    const P = pv; if (!P || !P.queue || !P.queue.length) return;
    const id = P.queue.shift(), c = ST().cards.find(x => x.id === id); if (!c) return;
    applyRate(c, q); P.done++; P.shown = false;
    if (q === 1) P.queue.splice(Math.min(P.queue.length, 3), 0, id);
    if (!P.queue.length) { const xp = Math.min(40, P.done); if (xp) ML.addXp(xp); emit('study:session', P.done); if (ML.sfx) ML.sfx('quest'); }
    save();
  }
  ML.studyPanel = {
    html: panelHtml,
    busy: () => !!(pv && pv.queue && pv.queue.length),
    stop: () => { if (pv) { pv.queue = null; pv.shown = false; } },
    // a click in the column: true when the column must be drawn again
    click(b) {
      if (b.hasAttribute('data-sp-review') && pv) { pv.queue = queueFor(pv.deck); pv.total = pv.queue.length; pv.done = 0; pv.shown = false; return true; }
      if (b.hasAttribute('data-sp-stop') && pv) { pv.queue = null; return true; }
      if (b.hasAttribute('data-sp-show') && pv) { pv.shown = true; return true; }
      if (b.dataset.spRate && pv) { panelRate(+b.dataset.spRate); return true; }
      if (b.hasAttribute('data-sp-add') && pv) { pv.add = !pv.add; return true; }
      if (b.dataset.spOpen) { ML.studyOpenDeck(b.dataset.spOpen); return false; }
      return false;
    },
    flip() { if (pv && pv.queue && pv.queue.length) { pv.shown = !pv.shown; return true; } return false; },
    submit(f) {
      if (f.id !== 'sp-add' || !pv) return false;
      const front = f.front.value.trim(), back = f.back.value.trim(); if (!front || !back) return true;
      addCard(pv.deck, front, back); save(); toast(t('fc_added'), { key: 'spadd' }); return true;
    },
    key(e) {
      if (!pv || !pv.queue || !pv.queue.length) return false;
      if (e.key === ' ' || e.key === 'Enter') { if (!pv.shown) pv.shown = true; else panelRate(3); return true; }
      if (pv.shown && e.key.length === 1 && '1234'.includes(e.key)) { panelRate(+e.key); return true; }
      return false;
    },
  };

  /* Phone strip (under 900 px): the Study sections in one row at the top of each of them, so Cards → Library is one tap */
  const STRIP = [['study', 'tab_cards'], ['lib', 'fc2_lib'], ['notes', 'tab_notes'], ['subjects', 'tab_subjects'], ['shome', 'fc2_more']];
  const STRIP_IN = ['tab-study', 'tab-lib', 'tab-notes', 'tab-subjects', 'tab-lectures', 'tab-learn', 'tab-room'];
  function placeStrips() {
    const here = S.tab === 'study' && ST().tool !== 'cards' ? 'shome' : STRIP.some(x => x[0] === S.tab) ? S.tab : 'shome';
    const html = STRIP.map(([k, l]) => `<button type="button" data-sx="${k}"${k === here ? ' aria-current="page"' : ''}>${esc(t(l))}</button>`).join('');
    STRIP_IN.forEach(id => {
      const p = $(id); if (!p) return;
      let s = p.querySelector(':scope > .sx-strip');
      if (!s) { s = document.createElement('nav'); s.className = 'sx-strip'; p.prepend(s); }
      s.setAttribute('aria-label', t('fc2_strip'));
      if (s.dataset.h !== html) { s.innerHTML = html; s.dataset.h = html; }
    });
  }
  on('tab', placeStrips); on('started', placeStrips); on('render', placeStrips);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.sx-strip [data-sx]'); if (!b) return;
    const k = b.dataset.sx;
    if (k === 'study' && ST().tool !== 'cards') { ST().tool = 'cards'; save(); }
    ML.setTab(k);
    if (k === 'study') render();
  });
  ML.renderStudy = render;
})();
