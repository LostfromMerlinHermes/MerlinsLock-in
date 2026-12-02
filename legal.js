// Privacy policy, terms of use and legal notice (FR/EN), opened from the login screen and from Settings.
// Contact email and data region come from config.js. Bump LEGAL_VERSION when the texts change.
(() => {
  'use strict';
  const { $, S, t, esc } = ML;
  const LEGAL_VERSION = '2026-12-01';
  ML.LEGAL_VERSION = LEGAL_VERSION;
  const CFG = () => window.MLI_CONFIG || {}; // config.js loads after this file
  const EMAIL = () => CFG().contactEmail || '—';
  const REGION = () => { const r = CFG().dataRegion; if (r && typeof r === 'object') return r[S.lang === 'en' ? 'en' : 'fr']; return r || (S.lang === 'en' ? 'the region chosen for the project' : 'la région choisie pour le projet'); };
  const SITE = 'https://lostfrommerlinhermes.github.io/MerlinsLock-in/';
  // Premium on sale (config.js premium.sale, premium.js): the payment lines below only show then.
  // The day the sale opens for everyone, bump LEGAL_VERSION and fill the publisher identity (supabase/PAYMENT-SETUP.md).
  const SALE = () => !!(ML.premiumSale && ML.premiumSale());
  const PRICE = () => { const p = CFG().premium || {}; return { m: esc(p.month || ''), y: esc(p.year || '') }; };
  const SALE_PRIV = {
    fr: () => `<li><b>Lemon Squeezy LLC</b> (si tu prends Premium) vend l’abonnement en tant que revendeur officiel : il encaisse le paiement, gère la TVA, les factures et les remboursements. Il reçoit ton e-mail, tes données de paiement (que nous ne voyons jamais) et ton pays. Nous recevons de lui l’état de ton abonnement (actif, résilié, dates) pour activer Premium sur ton compte. Lemon Squeezy a sa propre politique de confidentialité.</li>`,
    en: () => `<li><b>Lemon Squeezy LLC</b> (if you take Premium) sells the subscription as merchant of record: it takes the payment and handles VAT, invoices and refunds. It receives your email, your payment details (which we never see) and your country. We receive your subscription state from it (active, cancelled, dates) to turn Premium on for your account. Lemon Squeezy has its own privacy policy.</li>`,
  };
  const SALE_TERMS = {
    fr: () => { const p = PRICE(); return `
        <h4>10. Premium (abonnement payant)</h4>
        <p>Premium débloque des fonctions en plus (outils d’étude, mondes et objets réservés). Il coûte ${p.m} par mois ou ${p.y} par an, TTC. L’abonnement est vendu par Lemon Squeezy, revendeur officiel, dont les conditions de vente s’appliquent aussi au paiement.</p>
        <p><b>Renouvellement :</b> l’abonnement se renouvelle automatiquement à la fin de chaque période. <b>Résiliation :</b> à tout moment dans Réglages → Compte → Gérer l’abonnement ; Premium reste actif jusqu’à la fin de la période payée, sans remboursement de la période en cours.</p>
        <p><b>Rétractation :</b> Premium donne accès tout de suite à un contenu numérique. En cochant la case avant le paiement, tu demandes cet accès immédiat et tu reconnais perdre ton droit de rétractation de 14 jours (article L221-28 du Code de la consommation).</p>
        <p>Supprimer ton compte n’arrête pas l’abonnement : résilie-le d’abord. Si Premium s’arrête un jour pour tous, les abonnements en cours sont arrêtés et la période restante remboursée.</p>`; },
    en: () => { const p = PRICE(); return `
        <h4>10. Premium (paid subscription)</h4>
        <p>Premium unlocks extra features (study tools, reserved worlds and items). It costs ${p.m} a month or ${p.y} a year, taxes included. The subscription is sold by Lemon Squeezy, merchant of record, whose terms of sale also apply to the payment.</p>
        <p><b>Renewal:</b> the subscription renews automatically at the end of each period. <b>Cancellation:</b> anytime in Settings → Account → Manage subscription; Premium stays on until the end of the paid period, with no refund for the current period.</p>
        <p><b>Withdrawal:</b> Premium gives immediate access to digital content. By ticking the box before paying, you ask for that immediate access and acknowledge that you lose your 14-day right of withdrawal.</p>
        <p>Deleting your account does not stop the subscription: cancel it first. If Premium ever ends for everyone, running subscriptions are stopped and the remaining period refunded.</p>`; },
  };

  ML.addStrings({
    fr: {
      legal_privacy: 'Politique de confidentialité', legal_terms: 'Conditions d’utilisation', legal_notice: 'Mentions légales', legal_about: 'À propos et légal',
      legal_updated: 'Mise à jour : {d}', legal_about_p: 'MerlinsLockIN est un projet personnel, gratuit et non commercial.',
      consent: 'J’ai 15 ans ou plus (ou l’accord d’un parent) et j’accepte les {terms} et la {privacy}.', consent_terms: 'conditions d’utilisation', consent_privacy: 'politique de confidentialité',
      err_consent: 'Pour créer un compte, accepte les conditions d’utilisation et la politique de confidentialité.',
    },
    en: {
      legal_privacy: 'Privacy policy', legal_terms: 'Terms of use', legal_notice: 'Legal notice', legal_about: 'About and legal',
      legal_updated: 'Last updated: {d}', legal_about_p: 'MerlinsLockIN is a personal, free and non-commercial project.',
      consent: 'I am 15 or older (or have a parent’s permission) and I accept the {terms} and the {privacy}.', consent_terms: 'terms of use', consent_privacy: 'privacy policy',
      err_consent: 'To create an account, accept the terms of use and the privacy policy.',
    },
  });

  const DOCS = {
    fr: {
      privacy: () => `
        <p>Cette politique explique quelles données MerlinsLockIN utilise et comment. MerlinsLockIN est un projet personnel et gratuit, sans publicité, sans pistage et sans revente de données.</p>
        <h4>Responsable du traitement</h4>
        <p>L’éditeur de MerlinsLockIN (pseudonyme « LostfromMerlinHermes »), joignable à <b>${esc(EMAIL())}</b>.</p>
        <h4>Sans compte</h4>
        <p>Tout reste sur ton appareil, dans le stockage local du navigateur : tâches, sessions, agenda, journal, réglages et progression. Rien n’est envoyé à l’éditeur, sauf les statistiques d’usage anonymes décrites plus bas, que tu peux couper.</p>
        <h4>Avec un compte</h4>
        <ul>
          <li><b>Données :</b> ton adresse e-mail, ton mot de passe (stocké chiffré par notre prestataire, jamais lisible par l’éditeur), le contenu de l’app que tu y mets (tâches, notes, sessions, agenda, journal, réglages, progression) et des données techniques de connexion (dates de connexion, adresse IP dans les journaux du prestataire).</li>
          <li><b>Pourquoi :</b> créer et sécuriser ton compte, et synchroniser tes données entre tes appareils.</li>
          <li><b>Base légale :</b> l’exécution du service que tu demandes en créant un compte (article 6.1.b du RGPD).</li>
          <li><b>Durée :</b> tant que ton compte existe. Quand tu le supprimes, tes données sont effacées immédiatement ; les sauvegardes techniques du prestataire disparaissent ensuite à leur rotation normale.</li>
        </ul>
        <h4>Prestataires</h4>
        <ul>
          <li><b>Supabase Inc.</b> héberge les comptes et les données synchronisées, dans ${esc(REGION())}. Les échanges sont chiffrés (HTTPS) et des règles de sécurité empêchent chaque utilisateur de lire les données des autres, sauf ce que tu mets toi-même dans une salle d’étude.</li>
          <li><b>GitHub Inc.</b> héberge le site. Comme tout hébergeur, il peut enregistrer l’adresse IP des visiteurs dans ses journaux techniques.</li>
          ${SALE() ? SALE_PRIV.fr() : ''}
          <li><b>Salles d’étude</b> (si tu en rejoins une) : les membres de la salle voient ton pseudo, ton état (concentré, en pause), tes messages, ce que tu y partages (liens, paquets, notes, note commune, tâches), ta ligne de récap et ton arbre si tu le partages. Seuls les membres peuvent lire une salle. Une salle garde ses 200 derniers messages ; tout disparaît quand l’hôte la ferme ou après une longue inactivité. Tes messages restent après ton départ, sauf si toi ou l’hôte les retirez. Un élément signalé est copié pour la modération, lisible par l’éditeur seul, et effacé après 180 jours.</li>
          <li><b>Amis</b> (si tu en ajoutes) : on t’ajoute avec ton code ou ton lien d’invitation, jamais par ton e-mail. Le nom que tu choisis pour tes amis est visible par tes amis et par les personnes à qui tu demandes d’être amis ; ton e-mail ne l’est jamais. <b>Par défaut, un ami ne voit rien.</b> Pour chaque ami, tu choisis ce qu’il voit : Rien, Temps de focus (tes minutes par jour sur 62 jours, et si tu es en focus en ce moment, jusqu’à quelle heure) ou Plus (en plus : tes sessions de 62 jours avec leur heure, leur durée, le nom et la couleur de leur matière et si elles étaient en Flow, ta série de jours et la matière en cours). Ne sont jamais partagés : les titres de tes tâches, tes notes, tes documents, ton énergie, ton bien-être et ton temps d’écran. Ton appareil publie ce résumé sur Supabase ; seuls les amis à qui tu l’as permis peuvent le lire. Pour arrêter : mets un ami sur Rien, retire-le, ou touche « Ne plus rien partager » (Salle → Amis) : le résumé est alors effacé du serveur. <b>Rejoindre un ami</b> (En focus maintenant, dans Salle) : ton ami et les autres personnes de sa session voient ton nom tant que tu y es ; la ligne est effacée quand tu quittes ou que ta session se termine, et ne sert plus après la fin de la sienne. Supprimer ton compte efface tes amis, tes demandes, ton résumé et ces lignes.</li>
          <li><b>Appels</b> : le bouton Lancer un appel ouvre le service Jitsi Meet (meet.jit.si) dans un nouvel onglet. Meet, Zoom et les liens épinglés mènent aussi à des services tiers, avec leurs propres conditions. Nous n’y envoyons rien d’autre que l’ouverture de la page.</li>
          <li><b>Santé et temps d’écran</b> (si tu les actives) : ton check du jour, le temps par site (le nom du site seulement), tes plans si-alors et le temps d’écran que tu notes restent dans un stockage séparé sur l’appareil. Ils ne sont ni synchronisés ni envoyés à personne, et tu peux tout effacer depuis ces pages. Ce n’est pas un service médical.</li>
          <li><b>Agenda en direct</b> (si tu l’actives) : dans l’app web, l’adresse de ton agenda passe par une fonction Supabase qui lit l’agenda et te le renvoie, sans rien garder. Les <b>mails</b> écrits dans l’app s’ouvrent dans Gmail, Outlook ou ton app Mail : nous ne les envoyons pas et ne les lisons pas.</li>
          <li><b>Aide à la révision dans le carnet</b> (résumé, cartes, « Plus simple », « Plus court ») : tout se fait sur ton appareil. Quand ton navigateur a son propre modèle (Chrome, sur ordinateur), c’est lui qui écrit, sans rien envoyer ; il ne le télécharge que si tu le demandes. Sinon, des règles simples font le travail. Rien ne remplace ton texte sans ton accord.</li>
          <li><b>Outils d’étude</b> (seulement quand tu t’en sers) : le mot ou la phrase que tu cherches part directement depuis ton appareil vers Wikipédia et Wiktionnaire (Wikimedia, définitions et résumés), MyMemory (traduction : le texte à traduire quitte l’appareil, sauf quand ton navigateur sait traduire lui-même, ce que l’outil indique) ou Crossref et Open Library (références de livres et d’articles). Nous ne recevons rien de ces échanges ; chaque service a ses propres conditions.</li>
          <li><b>Transcription des cours</b> (seulement si tu l’actives pendant un enregistrement) : la reconnaissance vocale de ton navigateur écrit ce qui se dit. Le son part vers son service de reconnaissance (Google sur Chrome et Edge, Apple sur Safari), qui a ses propres conditions. Le son enregistré reste sur l’appareil ; le texte transcrit est gardé avec le cours et se synchronise avec ton compte.</li>
        </ul>
        <h4>Avis (idée ou bug)</h4>
        <p>Si tu envoies un avis (Réglages → À propos → Envoyer une idée ou un bug), le type (idée ou bug), le texte que tu écris, la version de l’app et la taille de ton écran partent vers Supabase (${esc(REGION())}). Ni ton e-mail, ni ton compte, ni tes données ne sont joints : n’écris pas d’information personnelle dans le texte. Hors ligne, l’avis attend sur ton appareil et part plus tard. Seul l’éditeur le lit, pour améliorer l’app ; il est supprimé quand il n’est plus utile, au plus tard après 12 mois. Base légale : l’intérêt légitime de l’éditeur (article 6.1.f du RGPD). Pour qu’un avis soit effacé : <b>${esc(EMAIL())}</b>.</p>
        <h4>Statistiques d’usage</h4>
        <p>Pour savoir quelles parties de l’app servent et quoi améliorer, l’app compte, par jour : les pages que tu ouvres, le nombre et la durée de tes sessions, leur énergie et leur monde, les tâches terminées, l’usage de quelques boutons, ta langue et le type d’app (extension, web). Ces nombres partent vers Supabase sous un numéro tiré au hasard, sans ton e-mail, et jamais le contenu (tâches, notes, cartes, titres). Seul l’éditeur les lit, pour des totaux. Base légale : l’intérêt légitime de l’éditeur à améliorer le service (article 6.1.f du RGPD). Durée : 25 mois au plus. Tu peux les couper à tout moment : Réglages → À propos → Statistiques d’usage.</p>
        <p>Les polices sont hébergées avec l’app : aucune requête n’est faite à Google. Le stockage local utilisé est strictement nécessaire au fonctionnement ; il n’y a pas de cookie publicitaire.</p>
        <h4>Tes droits</h4>
        <p>Tu peux accéder à tes données, les corriger, les exporter (Réglages → Sauvegarde → Télécharger un fichier), t’opposer à leur traitement ou les effacer (Réglages → Compte → Supprimer mon compte). Pour toute demande : <b>${esc(EMAIL())}</b>. Tu peux aussi adresser une réclamation à la CNIL (cnil.fr).</p>
        <h4>Mineurs</h4>
        <p>La création d’un compte est réservée aux personnes de 15 ans ou plus, ou plus jeunes avec l’accord d’un parent.</p>
        <h4>Modifications</h4>
        <p>Cette politique peut évoluer ; la date de mise à jour est indiquée en haut.</p>`,
      terms: () => `
        <h4>1. Objet</h4>
        <p>MerlinsLockIN est une application gratuite d’organisation et de concentration (minuteur, planning, agenda, sons, jeu). En l’utilisant, tu acceptes ces conditions.</p>
        <h4>2. Accès au service</h4>
        <p>Le service est fourni gratuitement, « en l’état », sans garantie de disponibilité ni d’absence d’erreurs. Il peut évoluer, être interrompu ou arrêté à tout moment.</p>
        <h4>3. Compte</h4>
        <p>Pour créer un compte, tu dois avoir 15 ans ou plus, ou l’accord d’un parent. Tu fournis une adresse e-mail valide, tu gardes ton mot de passe secret et tu es responsable de l’usage de ton compte. Tu peux le supprimer à tout moment dans les réglages.</p>
        <h4>4. Bon usage</h4>
        <p>Tu t’engages à utiliser le service de façon personnelle et légale : pas de tentative d’accès aux données d’autrui, pas de surcharge volontaire, pas de contenu illicite. L’éditeur peut suspendre un compte en cas d’abus.</p>
        <h4>5. Tes données</h4>
        <p>Tu restes propriétaire de ce que tu mets dans l’app. Tu autorises seulement l’éditeur à le stocker et à le synchroniser pour faire fonctionner le service. Fais des sauvegardes régulières (Réglages → Sauvegarde).</p>
        <h4>6. Santé et bien-être</h4>
        <p>Les fonctions de respiration, de sons et de « modulation neurale » sont proposées pour le confort ; ce ne sont pas des conseils médicaux et leur effet n’est pas garanti. Certains effets visuels clignotent : si tu es sensible à la lumière, active la réduction des animations dans ton système.</p>
        <h4>7. Responsabilité</h4>
        <p>Dans les limites permises par la loi, l’éditeur ne peut être tenu responsable des pertes de données, d’une indisponibilité du service ou des conséquences de son utilisation.</p>
        <h4>8. Propriété intellectuelle</h4>
        <p>Le code, les visuels et les textes de MerlinsLockIN appartiennent à leur éditeur. Les sons sont générés par l’app. Polices sous licence SIL Open Font License 1.1 : Atkinson Hyperlegible, Chakra Petch, Cinzel, Cormorant Garamond, IBM Plex Sans, JetBrains Mono, Ma Shan Zheng, Press Start 2P, Schibsted Grotesk, VT323 (texte de la licence : openfontlicense.org). Lecteur PDF : PDF.js de Mozilla, sous licence Apache 2.0.</p>
        <h4>9. Droit applicable</h4>
        <p>Ces conditions sont soumises au droit français. Contact : <b>${esc(EMAIL())}</b>.</p>${SALE() ? SALE_TERMS.fr() : ''}`,
      notice: () => `
        <h4>Éditeur</h4>
        <p>MerlinsLockIN est édité à titre personnel et non commercial par « LostfromMerlinHermes ». Contact : <b>${esc(EMAIL())}</b>.</p>
        <h4>Hébergement du site</h4>
        <p>GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis (github.com). Adresse du site : ${esc(SITE)}</p>
        <h4>Hébergement des comptes et données</h4>
        <p>Supabase, Inc. (supabase.com), dans ${esc(REGION())}.</p>`,
    },
    en: {
      privacy: () => `
        <p>This policy explains what data MerlinsLockIN uses and how. MerlinsLockIN is a free personal project, with no ads, no tracking and no data sales.</p>
        <h4>Data controller</h4>
        <p>The publisher of MerlinsLockIN (pseudonym "LostfromMerlinHermes"), reachable at <b>${esc(EMAIL())}</b>.</p>
        <h4>Without an account</h4>
        <p>Everything stays on your device, in the browser’s local storage: tasks, sessions, calendar, journal, settings and progress. Nothing is sent to the publisher, except the anonymous usage statistics described below, which you can turn off.</p>
        <h4>With an account</h4>
        <ul>
          <li><b>Data:</b> your email address, your password (stored encrypted by our provider, never readable by the publisher), the app content you put in it (tasks, notes, sessions, calendar, journal, settings, progress) and technical sign-in data (sign-in times, IP address in the provider’s logs).</li>
          <li><b>Why:</b> to create and secure your account and sync your data between your devices.</li>
          <li><b>Legal basis:</b> performing the service you ask for by creating an account (GDPR article 6(1)(b)).</li>
          <li><b>How long:</b> as long as your account exists. When you delete it, your data is erased immediately; the provider’s technical backups expire on their normal rotation.</li>
        </ul>
        <h4>Providers</h4>
        <ul>
          <li><b>Supabase Inc.</b> hosts accounts and synced data, in ${esc(REGION())}. Traffic is encrypted (HTTPS) and security rules stop each user from reading anyone else’s data, except what you put in a study room yourself.</li>
          <li><b>GitHub Inc.</b> hosts the website. Like any host, it may log visitors’ IP addresses.</li>
          ${SALE() ? SALE_PRIV.en() : ''}
          <li><b>Study rooms</b> (if you join one): the room’s members see your name in the room, your status (focusing, on a break), your messages, what you share there (links, decks, notes, the shared note, tasks), your recap line and your tree if you share it. Only members can read a room. A room keeps its last 200 messages; everything goes when the host closes it or after a long time without activity. Your messages stay after you leave, unless you or the host remove them. A reported item is copied for moderation, readable by the publisher only, and erased after 180 days.</li>
          <li><b>Friends</b> (if you add some): people add you with your code or your invite link, never by your email. The name you choose for friends is visible to your friends and to the people you ask to be friends; your email never is. <b>By default a friend sees nothing.</b> For each friend you choose what they see: Nothing, Focus time (your minutes per day over 62 days, and whether you are focusing right now, until what time) or More (also: your sessions of 62 days with their time, length, subject name and colour and whether they were Flow, your day streak and the current subject). Never shared: your task titles, notes, documents, energy, wellbeing and screen time. Your device publishes this summary to Supabase; only the friends you allowed can read it. To stop: set a friend to Nothing, remove them, or tap « Stop sharing with everyone » (Room → Friends): the summary is then deleted from the server. <b>Joining a friend</b> (Focusing now, in Room): your friend and the others in their session see your name while you are there; the line is deleted when you leave or your session ends, and is no longer used after theirs ends. Deleting your account erases your friends, your requests, your summary and these lines.</li>
          <li><b>Calls</b>: the Start a call button opens the Jitsi Meet service (meet.jit.si) in a new tab. Meet, Zoom and pinned links also lead to third-party services with their own terms. We send them nothing beyond opening the page.</li>
          <li><b>Health and screen time</b> (if you turn them on): your daily check, time per site (the site’s name only), your if-then plans and the screen time you type stay in separate storage on your device. They are neither synced nor sent to anyone, and you can clear them from those pages. This is not a medical service.</li>
          <li><b>Live calendar</b> (if you turn it on): in the web app, your calendar’s address goes through a Supabase function that reads the calendar and returns it, keeping nothing. <b>Emails</b> written in the app open in Gmail, Outlook or your Mail app: we don’t send or read them.</li>
          <li><b>Revision help in the notebook</b> (summary, cards, "Simpler", "Shorter"): everything happens on your device. When your browser has its own model (Chrome, on computers), it does the writing and sends nothing; it is only downloaded if you ask. Otherwise simple rules do the work. Nothing replaces your text without your say.</li>
          <li><b>Study tools</b> (only when you use them): the word or phrase you look up goes straight from your device to Wikipedia and Wiktionary (Wikimedia, definitions and summaries), MyMemory (translation: the text to translate leaves your device, except when your browser can translate by itself, which the tool says) or Crossref and Open Library (book and article references). We receive nothing from these requests; each service has its own terms.</li>
          <li><b>Lecture transcription</b> (only if you turn it on while recording): your browser’s speech recognition writes down what is said. The sound goes to its recognition service (Google on Chrome and Edge, Apple on Safari), which has its own terms. The recorded sound stays on the device; the transcribed text is kept with the lecture and syncs with your account.</li>
        </ul>
        <h4>Feedback (idea or bug)</h4>
        <p>If you send feedback (Settings → About → Send an idea or a bug), the kind (idea or bug), the text you write, the app version and your screen size go to Supabase (${esc(REGION())}). Your email, your account and your data are not attached: don’t put personal information in the text. Offline, the message waits on your device and leaves later. Only the publisher reads it, to improve the app; it is deleted once no longer useful, after 12 months at most. Legal basis: the publisher’s legitimate interest (GDPR article 6(1)(f)). To have a message erased: <b>${esc(EMAIL())}</b>.</p>
        <h4>Usage statistics</h4>
        <p>To know which parts of the app are used and what to improve, the app counts, per day: the pages you open, the number and length of your sessions, their energy and world, the tasks you finish, the use of a few buttons, your language and the kind of app (extension, web). These numbers go to Supabase under a random number, without your email, and never the content (tasks, notes, cards, titles). Only the publisher reads them, as totals. Legal basis: the publisher’s legitimate interest in improving the service (GDPR article 6(1)(f)). Kept for 25 months at most. You can turn them off at any time: Settings → About → Usage statistics.</p>
        <p>Fonts are hosted with the app: no requests go to Google. The local storage used is strictly necessary for the app to work; there are no advertising cookies.</p>
        <h4>Your rights</h4>
        <p>You can access, correct, export (Settings → Backup → Download a file), object to or erase your data (Settings → Account → Delete my account). For any request: <b>${esc(EMAIL())}</b>. You can also complain to your data protection authority (in France, the CNIL: cnil.fr).</p>
        <h4>Minors</h4>
        <p>Accounts are for people aged 15 or older, or younger with a parent’s permission.</p>
        <h4>Changes</h4>
        <p>This policy may change; the update date is shown at the top.</p>`,
      terms: () => `
        <h4>1. Purpose</h4>
        <p>MerlinsLockIN is a free organisation and focus app (timer, planner, calendar, sounds, game). By using it you accept these terms.</p>
        <h4>2. Access</h4>
        <p>The service is provided free of charge, "as is", with no guarantee of availability or of being error-free. It may change, pause or stop at any time.</p>
        <h4>3. Account</h4>
        <p>To create an account you must be 15 or older, or have a parent’s permission. You give a valid email, keep your password secret and are responsible for your account’s use. You can delete it at any time in Settings.</p>
        <h4>4. Acceptable use</h4>
        <p>You agree to use the service personally and lawfully: no attempts to access others’ data, no deliberate overloading, no illegal content. The publisher may suspend an account in case of abuse.</p>
        <h4>5. Your data</h4>
        <p>You keep ownership of what you put in the app. You only allow the publisher to store and sync it to run the service. Back up regularly (Settings → Backup).</p>
        <h4>6. Health and wellbeing</h4>
        <p>Breathing, sound and "neural modulation" features are offered for comfort; they are not medical advice and their effect is not guaranteed. Some visual effects flash: if you are sensitive to light, turn on reduced motion in your system settings.</p>
        <h4>7. Liability</h4>
        <p>To the extent allowed by law, the publisher is not liable for data loss, service unavailability or the consequences of using the service.</p>
        <h4>8. Intellectual property</h4>
        <p>MerlinsLockIN’s code, visuals and texts belong to its publisher. Sounds are generated by the app. Fonts under the SIL Open Font License 1.1: Atkinson Hyperlegible, Chakra Petch, Cinzel, Cormorant Garamond, IBM Plex Sans, JetBrains Mono, Ma Shan Zheng, Press Start 2P, Schibsted Grotesk, VT323 (license text: openfontlicense.org). PDF reader: Mozilla’s PDF.js, under the Apache 2.0 license.</p>
        <h4>9. Governing law</h4>
        <p>These terms are governed by French law. Contact: <b>${esc(EMAIL())}</b>.</p>${SALE() ? SALE_TERMS.en() : ''}`,
      notice: () => `
        <h4>Publisher</h4>
        <p>MerlinsLockIN is published on a personal, non-commercial basis by "LostfromMerlinHermes". Contact: <b>${esc(EMAIL())}</b>.</p>
        <h4>Website hosting</h4>
        <p>GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA (github.com). Site address: ${esc(SITE)}</p>
        <h4>Accounts and data hosting</h4>
        <p>Supabase, Inc. (supabase.com), in ${esc(REGION())}.</p>`,
    },
  };

  const TITLE = { privacy: 'legal_privacy', terms: 'legal_terms', notice: 'legal_notice' };
  function openLegal(which) {
    let el = $('legal');
    if (!el) {
      el = document.createElement('div'); el.id = 'legal'; el.className = 'overlay legal-overlay';
      el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-close-legal]')) el.hidden = true; });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && !el.hidden) el.hidden = true; });
      document.body.appendChild(el);
    }
    const lang = S.lang || ((navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en');
    const d = new Date(LEGAL_VERSION + 'T12:00:00').toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    el.innerHTML = `<div class="sheet wide legal-sheet" role="dialog" aria-modal="true" aria-labelledby="legal-h">
      <div class="sheet-head"><h2 id="legal-h">${esc(t(TITLE[which]))}</h2>
        <button type="button" class="ghost icon-only" data-close-legal aria-label="${esc(t('close'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <p class="hint">${esc(t('legal_updated', { d }))}</p>
      <div class="legal-body">${DOCS[lang][which]()}</div>
      <div class="legal-links">${Object.keys(TITLE).filter(k => k !== which).map(k => `<button type="button" class="link" data-legal="${k}">${esc(t(TITLE[k]))}</button>`).join('')}</div>
    </div>`;
    el.querySelectorAll('[data-legal]').forEach(b => b.onclick = () => openLegal(b.dataset.legal));
    el.hidden = false;
    el.querySelector('.sheet').scrollTop = 0;
  }
  ML.openLegal = openLegal;
  ML.legalLinks = () => Object.keys(TITLE).map(k => `<button type="button" class="link" data-legal="${k}">${esc(t(TITLE[k]))}</button>`).join(' · ');
  document.addEventListener('click', e => { const b = e.target.closest('[data-legal]'); if (b && !b.closest('#legal')) openLegal(b.dataset.legal); });
  // Direct links for the store listings: …/MerlinsLock-in/#privacy, #terms, #notice
  const fromHash = () => { const k = (location.hash || '').slice(1); if (TITLE[k]) openLegal(k); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fromHash); else fromHash();
  addEventListener('hashchange', fromHash);

  ML.settingsSection({
    order: 99, group: 'info',
    render: () => `<h3>${esc(t('legal_about'))}</h3><p class="hint">${esc(t('legal_about_p'))}</p><p class="legal-links">${ML.legalLinks()}</p>`,
  });
})();
