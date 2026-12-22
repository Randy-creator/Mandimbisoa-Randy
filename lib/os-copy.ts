import type { Locale } from "@/lib/content";
import type { AccentId, AppId, FolderId, WallpaperId } from "@/lib/os";

type OsCopy = {
  apps: Record<AppId, string>;
  folders: Record<FolderId, string>;
  menu: {
    about: string;
    settings: string;
    downloadCv: string;
    restart: string;
    file: string;
    newWindow: string;
    closeWindow: string;
    go: string;
    window: string;
    minimizeAll: string;
    noWindows: string;
    help: string;
    spotlightHint: string;
    terminalHelp: string;
  };
  desktop: {
    cv: string;
    contact: string;
    readme: string;
    openTerminal: string;
    changeWallpaper: string;
    toggleTheme: string;
  };
  window: { close: string; minimize: string; maximize: string };
  files: {
    back: string;
    forward: string;
    favourites: string;
    links: string;
    icons: string;
    list: string;
    search: string;
    name: string;
    date: string;
    kind: string;
    items: (count: number) => string;
    empty: string;
    kinds: { project: string; doc: string; skills: string };
  };
  notes: { search: string; aboutTitle: string; doingTitle: string; numbersTitle: string };
  about: { location: string; availability: string; languages: string; stack: string; projects: string; contact: string };
  project: { gallery: string; highlights: string; stack: string };
  doc: { points: string; tags: string };
  mail: {
    newMessage: string;
    send: string;
    to: string;
    from: string;
    sent: string;
    sentBody: string;
    another: string;
  };
  preview: { download: string; open: string; fallback: string };
  settings: {
    appearance: string;
    wallpaper: string;
    language: string;
    theme: string;
    light: string;
    dark: string;
    accent: string;
    accents: Record<AccentId, string>;
    wallpapers: Record<WallpaperId, string>;
    rain: string;
    rainHint: string;
    photo: string;
  };
  spotlight: { placeholder: string; empty: string; label: string; kinds: Record<"app" | "folder" | "project" | "doc" | "action", string> };
  notifications: { welcomeTitle: string; welcomeAction: string; sentTitle: string; sentBody: string };
  mac: {
    home: string;
    trash: string;
    emptyTrash: string;
    trashEmpty: string;
    putBack: string;
    putBackAll: string;
    moveToTrash: string;
    open: string;
    quickLook: string;
    cleanUp: string;
    missionControl: string;
    missionHint: string;
    controlCenter: string;
    darkMode: string;
    rain: string;
    language: string;
    accent: string;
    wallpaper: string;
    tile: { fill: string; center: string; left: string; right: string; restore: string };
    gallery: string;
    folderItems: (count: number) => string;
    quit: string;
    showWindows: string;
    keepInDock: string;
    today: string;
    featured: string;
    available: string;
    writeMe: string;
    aboutProject: (name: string) => string;
    dropHint: string;
    start: string;
    pinned: string;
    recommended: string;
    searchApps: string;
    power: string;
    snapLayouts: string;
    calendar: {
      previous: string;
      next: string;
      today: string;
      week: string;
      relative: (days: number) => string;
    };
  };
  boot: string;
  terminal: {
    welcome: (date: string) => string;
    hint: string;
    notFound: (command: string) => string;
    help: [string, string][];
    sudo: string;
    opened: (name: string) => string;
    unknownTarget: (name: string) => string;
    themeSet: (theme: string) => string;
    langSet: string;
    downloading: string;
  };
};

const fr: OsCopy = {
  apps: {
    files: "Fichiers",
    notes: "Notes",
    terminal: "Terminal",
    mail: "Mail",
    preview: "Aperçu",
    settings: "Réglages",
    about: "À propos",
    trash: "Corbeille",
  },
  folders: { projects: "Projets", experience: "Expérience", education: "Formation", skills: "Compétences" },
  menu: {
    about: "À propos de ce portfolio",
    settings: "Réglages…",
    downloadCv: "Télécharger le CV",
    restart: "Redémarrer…",
    file: "Fichier",
    newWindow: "Nouvelle fenêtre",
    closeWindow: "Fermer la fenêtre",
    go: "Aller",
    window: "Fenêtre",
    minimizeAll: "Tout placer dans le Dock",
    noWindows: "Aucune fenêtre ouverte",
    help: "Aide",
    spotlightHint: "Rechercher (Ctrl K)",
    terminalHelp: "Commandes du Terminal",
  },
  desktop: {
    cv: "CV.pdf",
    contact: "Me contacter",
    readme: "Lisez-moi.txt",
    openTerminal: "Ouvrir le Terminal",
    changeWallpaper: "Changer le fond d’écran…",
    toggleTheme: "Basculer clair / sombre",
  },
  window: { close: "Fermer", minimize: "Réduire", maximize: "Agrandir" },
  files: {
    back: "Précédent",
    forward: "Suivant",
    favourites: "Favoris",
    links: "Liens",
    icons: "Icônes",
    list: "Liste",
    search: "Rechercher",
    name: "Nom",
    date: "Période",
    kind: "Type",
    items: (count) => `${count} élément${count > 1 ? "s" : ""}`,
    empty: "Aucun résultat",
    kinds: { project: "Projet", doc: "Document", skills: "Liste" },
  },
  notes: { search: "Rechercher", aboutTitle: "À propos de moi", doingTitle: "Ce que je fais", numbersTitle: "En chiffres" },
  about: {
    location: "Localisation",
    availability: "Disponibilité",
    languages: "Langues",
    stack: "Stack",
    projects: "Projets",
    contact: "Me contacter",
  },
  project: { gallery: "Aperçus", highlights: "Points clés", stack: "Stack" },
  doc: { points: "Missions", tags: "Outils" },
  mail: {
    newMessage: "Nouveau message",
    send: "Envoyer",
    to: "À :",
    from: "De :",
    sent: "Message envoyé",
    sentBody: "Merci ! Je vous réponds rapidement.",
    another: "Écrire un autre message",
  },
  preview: {
    download: "Télécharger",
    open: "Ouvrir dans un onglet",
    fallback: "L’aperçu du PDF n’est pas disponible ici.",
  },
  settings: {
    appearance: "Apparence",
    wallpaper: "Fond d’écran",
    language: "Langue",
    theme: "Thème",
    light: "Clair",
    dark: "Sombre",
    accent: "Couleur d’accentuation",
    accents: {
      blue: "Bleu",
      purple: "Violet",
      pink: "Rose",
      red: "Rouge",
      orange: "Orange",
      green: "Vert",
      graphite: "Graphite",
    },
    wallpapers: {
      dynamic: "Baobabs dynamique",
      day: "Allée des Baobabs",
      sunset: "Coucher de soleil",
      flow: "Rubans bleus",
      glow: "Aurore",
      laterite: "Latérite",
      lagoon: "Lagon",
    },
    rain: "Pluie sur le bureau",
    rainHint: "Une averse légère, désactivée si vous réduisez les animations.",
    photo: "Photo",
  },
  spotlight: {
    placeholder: "Recherche Spotlight",
    empty: "Aucun résultat",
    label: "Rechercher",
    kinds: { app: "Application", folder: "Dossier", project: "Projet", doc: "Document", action: "Action" },
  },
  notifications: {
    welcomeTitle: "Bienvenue sur mon bureau",
    welcomeAction: "Écrire",
    sentTitle: "Mail",
    sentBody: "Votre message a été envoyé.",
  },
  mac: {
    home: "Portfolio",
    trash: "Corbeille",
    emptyTrash: "Vider la corbeille",
    trashEmpty: "La corbeille est vide.",
    putBack: "Remettre",
    putBackAll: "Tout remettre sur le bureau",
    moveToTrash: "Placer dans la corbeille",
    open: "Ouvrir",
    quickLook: "Coup d’œil",
    cleanUp: "Ranger",
    missionControl: "Mission Control",
    missionHint: "Cliquez sur une fenêtre ou appuyez sur Échap",
    controlCenter: "Centre de contrôle",
    darkMode: "Mode sombre",
    rain: "Pluie",
    language: "Langue",
    accent: "Accentuation",
    wallpaper: "Fond d’écran",
    tile: { fill: "Remplir", center: "Centrer", left: "Moitié gauche", right: "Moitié droite", restore: "Revenir à la taille précédente" },
    gallery: "Galerie",
    folderItems: (count) => `${count} élément${count > 1 ? "s" : ""}`,
    quit: "Quitter",
    showWindows: "Afficher la fenêtre",
    keepInDock: "Garder dans le Dock",
    today: "Aujourd’hui",
    featured: "Projet à la une",
    available: "Disponibilité",
    writeMe: "M’écrire",
    aboutProject: (name) => `À propos de ${name}`,
    dropHint: "Déposez pour écrire à propos de cet élément",
    start: "Démarrer",
    pinned: "Épinglé",
    recommended: "Recommandé",
    searchApps: "Rechercher des applications, projets…",
    power: "Redémarrer",
    snapLayouts: "Dispositions d’ancrage",
    calendar: {
      previous: "Mois précédent",
      next: "Mois suivant",
      today: "Aujourd’hui",
      week: "Sem.",
      relative: (days) =>
        days === 0
          ? "Aujourd’hui"
          : days === 1
            ? "Demain"
            : days === -1
              ? "Hier"
              : days > 0
                ? `Dans ${days} jours`
                : `Il y a ${-days} jours`,
    },
  },
  boot: "Démarrage",
  terminal: {
    welcome: (date) => `Dernière connexion : ${date} sur ttys000`,
    hint: "Tapez « help » pour voir les commandes.",
    notFound: (command) => `zsh: commande introuvable : ${command}`,
    help: [
      ["whoami", "qui suis-je"],
      ["about", "ma présentation"],
      ["ls [dossier]", "lister les dossiers ou leur contenu"],
      ["open <nom>", "ouvrir un dossier, une app ou un projet"],
      ["projects", "mes projets"],
      ["experience", "mon parcours"],
      ["education", "ma formation"],
      ["skills", "mes compétences"],
      ["contact", "me joindre"],
      ["cv", "télécharger mon CV"],
      ["theme <light|dark>", "changer le thème"],
      ["lang <fr|en>", "changer la langue"],
      ["date", "l’heure à Antananarivo"],
      ["clear", "effacer l’écran"],
      ["exit", "fermer le Terminal"],
    ],
    sudo: "Bien essayé. Ce bureau m’appartient.",
    opened: (name) => `Ouverture de ${name}…`,
    unknownTarget: (name) => `open: ${name}: introuvable`,
    themeSet: (theme) => `Thème : ${theme}`,
    langSet: "Langue : français",
    downloading: "Téléchargement du CV…",
  },
};

const en: OsCopy = {
  apps: {
    files: "Files",
    notes: "Notes",
    terminal: "Terminal",
    mail: "Mail",
    preview: "Preview",
    settings: "Settings",
    about: "About",
    trash: "Bin",
  },
  folders: { projects: "Projects", experience: "Experience", education: "Education", skills: "Skills" },
  menu: {
    about: "About this portfolio",
    settings: "Settings…",
    downloadCv: "Download CV",
    restart: "Restart…",
    file: "File",
    newWindow: "New window",
    closeWindow: "Close window",
    go: "Go",
    window: "Window",
    minimizeAll: "Minimise all to Dock",
    noWindows: "No open windows",
    help: "Help",
    spotlightHint: "Search (Ctrl K)",
    terminalHelp: "Terminal commands",
  },
  desktop: {
    cv: "CV.pdf",
    contact: "Contact me",
    readme: "Read me.txt",
    openTerminal: "Open Terminal",
    changeWallpaper: "Change wallpaper…",
    toggleTheme: "Toggle light / dark",
  },
  window: { close: "Close", minimize: "Minimise", maximize: "Zoom" },
  files: {
    back: "Back",
    forward: "Forward",
    favourites: "Favourites",
    links: "Links",
    icons: "Icons",
    list: "List",
    search: "Search",
    name: "Name",
    date: "Period",
    kind: "Kind",
    items: (count) => `${count} item${count > 1 ? "s" : ""}`,
    empty: "No results",
    kinds: { project: "Project", doc: "Document", skills: "List" },
  },
  notes: { search: "Search", aboutTitle: "About me", doingTitle: "What I do", numbersTitle: "By the numbers" },
  about: {
    location: "Location",
    availability: "Availability",
    languages: "Languages",
    stack: "Stack",
    projects: "Projects",
    contact: "Contact me",
  },
  project: { gallery: "Previews", highlights: "Highlights", stack: "Stack" },
  doc: { points: "Responsibilities", tags: "Tools" },
  mail: {
    newMessage: "New message",
    send: "Send",
    to: "To:",
    from: "From:",
    sent: "Message sent",
    sentBody: "Thank you! I’ll get back to you soon.",
    another: "Write another message",
  },
  preview: {
    download: "Download",
    open: "Open in a tab",
    fallback: "The PDF preview isn’t available here.",
  },
  settings: {
    appearance: "Appearance",
    wallpaper: "Wallpaper",
    language: "Language",
    theme: "Theme",
    light: "Light",
    dark: "Dark",
    accent: "Accent colour",
    accents: {
      blue: "Blue",
      purple: "Purple",
      pink: "Pink",
      red: "Red",
      orange: "Orange",
      green: "Green",
      graphite: "Graphite",
    },
    wallpapers: {
      dynamic: "Dynamic baobabs",
      day: "Avenue of the Baobabs",
      sunset: "Sunset",
      flow: "Blue ribbons",
      glow: "Aurora",
      laterite: "Laterite",
      lagoon: "Lagoon",
    },
    rain: "Rain on the desktop",
    rainHint: "A light shower, turned off when you reduce motion.",
    photo: "Photo",
  },
  spotlight: {
    placeholder: "Spotlight Search",
    empty: "No results",
    label: "Search",
    kinds: { app: "Application", folder: "Folder", project: "Project", doc: "Document", action: "Action" },
  },
  notifications: {
    welcomeTitle: "Welcome to my desktop",
    welcomeAction: "Write",
    sentTitle: "Mail",
    sentBody: "Your message has been sent.",
  },
  mac: {
    home: "Portfolio",
    trash: "Bin",
    emptyTrash: "Empty Bin",
    trashEmpty: "The Bin is empty.",
    putBack: "Put back",
    putBackAll: "Put everything back on the desktop",
    moveToTrash: "Move to Bin",
    open: "Open",
    quickLook: "Quick Look",
    cleanUp: "Clean up",
    missionControl: "Mission Control",
    missionHint: "Click a window or press Esc",
    controlCenter: "Control Centre",
    darkMode: "Dark mode",
    rain: "Rain",
    language: "Language",
    accent: "Accent",
    wallpaper: "Wallpaper",
    tile: { fill: "Fill", center: "Centre", left: "Left half", right: "Right half", restore: "Return to previous size" },
    gallery: "Gallery",
    folderItems: (count) => `${count} item${count > 1 ? "s" : ""}`,
    quit: "Quit",
    showWindows: "Show window",
    keepInDock: "Keep in Dock",
    today: "Today",
    featured: "Featured project",
    available: "Availability",
    writeMe: "Write to me",
    aboutProject: (name) => `About ${name}`,
    dropHint: "Drop to write about this item",
    start: "Start",
    pinned: "Pinned",
    recommended: "Recommended",
    searchApps: "Search apps, projects…",
    power: "Restart",
    snapLayouts: "Snap layouts",
    calendar: {
      previous: "Previous month",
      next: "Next month",
      today: "Today",
      week: "Wk",
      relative: (days) =>
        days === 0 ? "Today" : days === 1 ? "Tomorrow" : days === -1 ? "Yesterday" : days > 0 ? `In ${days} days` : `${-days} days ago`,
    },
  },
  boot: "Starting up",
  terminal: {
    welcome: (date) => `Last login: ${date} on ttys000`,
    hint: "Type “help” to see the commands.",
    notFound: (command) => `zsh: command not found: ${command}`,
    help: [
      ["whoami", "who I am"],
      ["about", "my introduction"],
      ["ls [folder]", "list folders or their contents"],
      ["open <name>", "open a folder, app or project"],
      ["projects", "my projects"],
      ["experience", "my background"],
      ["education", "my studies"],
      ["skills", "my skills"],
      ["contact", "reach me"],
      ["cv", "download my CV"],
      ["theme <light|dark>", "switch theme"],
      ["lang <fr|en>", "switch language"],
      ["date", "the time in Antananarivo"],
      ["clear", "clear the screen"],
      ["exit", "close Terminal"],
    ],
    sudo: "Nice try. This desktop is mine.",
    opened: (name) => `Opening ${name}…`,
    unknownTarget: (name) => `open: ${name}: not found`,
    themeSet: (theme) => `Theme: ${theme}`,
    langSet: "Language: English",
    downloading: "Downloading the CV…",
  },
};

export const osCopy: Record<Locale, OsCopy> = { fr, en };
