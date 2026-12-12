export type LanguageCode = 'en' | 'es' | 'fr' | 'pt' | 'ja' | 'it';

export interface LanguageOption {
  code: LanguageCode;
  nativeLabel: string;
  englishLabel: string;
  locale: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', englishLabel: 'English', locale: 'en-US' },
  { code: 'es', nativeLabel: 'Español', englishLabel: 'Spanish', locale: 'es-ES' },
  { code: 'fr', nativeLabel: 'Français', englishLabel: 'French', locale: 'fr-FR' },
  { code: 'pt', nativeLabel: 'Português', englishLabel: 'Portuguese', locale: 'pt-BR' },
  { code: 'ja', nativeLabel: '日本語', englishLabel: 'Japanese', locale: 'ja-JP' },
  { code: 'it', nativeLabel: 'Italiano', englishLabel: 'Italian', locale: 'it-IT' },
];

export interface TranslationBundle {
  navGroups: {
    schedule: string;
    focusEnergy: string;
    academics: string;
    reviewMastery: string;
    assistant: string;
  };
  sections: {
    daily: { nav: string; title: string; subtitle: string };
    weekly: { nav: string; title: string; subtitle: string };
    monthly: { nav: string; title: string; subtitle: string };
    sessions: { nav: string; title: string; subtitle: string };
    wellness: { nav: string; title: string; subtitle: string };
    academics: { nav: string; title: string; subtitle: string };
    review: { nav: string; title: string; subtitle: string };
    ai: { nav: string; title: string; subtitle: string };
  };
  header: {
    openNav: string;
    install: string;
    installApp: string;
    contact: string;
    reminders: string;
    aiShort: string;
    maloxieAi: string;
    signIn: string;
    signInGoogle: string;
    signingIn: string;
    signingInShort: string;
    signedInGoogle: string;
    staySignedInOn: string;
    staySignedInOff: string;
    switchAccount: string;
    signOut: string;
    restoreSampleData: string;
    clearAllEntries: string;
    plannerDataOptions: string;
    contactSupportAria: string;
    remindersAria: string;
    openAiAria: string;
  };
  sidebar: {
    closeNav: string;
    dailyStudyGoal: string;
    studyStreak: string;
    daySingular: string;
    dayPlural: string;
    signedInFallback: string;
    staySignedIn: string;
    keepMeSignedIn: string;
    on: string;
    off: string;
    switchShort: string;
    signOut: string;
    signInPrompt: string;
    signInGoogle: string;
    signingIn: string;
    contactSupport: string;
    languageLabel: string;
  };
  intro: {
    systemTag: string;
    editionTag: string;
    headlineStart: string;
    headlineAccent: string;
    description: string;
    openPlanner: string;
    continueAs: string;
    scholar: string;
    switchAccount: string;
    switching: string;
    signInGoogle: string;
    signingIn: string;
    replayHint: string;
    enterHint: string;
    replayTitle: string;
  };
  installModal: {
    title: string;
    subtitle: string;
    closeAria: string;
    androidTab: string;
    iosTab: string;
    installNowAndroid: string;
    androidStep1: string;
    androidStep2: string;
    androidStep3: string;
    iosStep1: string;
    iosStep2: string;
    gotIt: string;
  };
  contactModal: {
    title: string;
    subtitle: string;
    closeAria: string;
    supportEmailLabel: string;
    copy: string;
    copied: string;
    topicPrompt: string;
    topics: string[];
    describeLabel: string;
    placeholder: string;
    openEmailApp: string;
    close: string;
    defaultBody: string;
  };
  remindersModal: {
    title: string;
    subtitle: string;
    closeAria: string;
    enabled: string;
    denied: string;
    unsupported: string;
    promptEnable: string;
    enableBtn: string;
    testAlert: string;
    testSentGranted: string;
    testSentInApp: string;
    focusBreakSection: string;
    pomodoroAlertsTitle: string;
    pomodoroAlertsDesc: string;
    breakAlertsTitle: string;
    breakAlertsDesc: string;
    dailyHabitsSection: string;
    addPlaceholder: string;
    add: string;
  };
  offline: {
    banner: string;
    queued: string;
    autoSync: string;
  };
  daily: {
    youreAt: string;
    ofWord: string;
    todayWord: string;
    timeBlockedSummary: string;
    blocksFinished: string;
    dailyGoal: string;
    timeBlocked: string;
    top3Done: string;
    activeStreak: string;
    startFocusTimer: string;
    copyDay: string;
    copiedDay: string;
    todayBtn: string;
    todaysAgenda: string;
    noScheduledBlocks: string;
    breakLabel: string;
    deepWorkToday: string;
  };
  weekly: {
    thisWeek: string;
    weekOf: string;
    subtitle: string;
    allSubjects: string;
    copyWeek: string;
    copiedWeek: string;
    weeklyGoals: string;
    unscheduledBacklog: string;
    dragHint: string;
    allAssigned: string;
  };
  monthly: {
    currentMonth: string;
    weekdays: [string, string, string, string, string, string, string];
    studyHours: string;
    sessions: string;
    assignmentsDone: string;
    tasksCompleted: string;
    avgEnergy: string;
    jumpToDaily: string;
  };
  examples: {
    badge: string;
    generalSubject: string;
    quickStartTitle: string;
    quickStartDesc: string;
    step1Title: string;
    step1Example: string;
    step2Title: string;
    step2Example: string;
    step3Title: string;
    step3Example: string;
    addFirstSubject: string;
    loadSampleData: string;
    dismissGuide: string;
    agendaExampleTitle: string;
    agendaExampleMeta: string;
    agendaExampleTag: string;
    scheduleExampleTitle: string;
    scheduleExampleBreak: string;
    scheduleExampleHint: string;
    top3Example1: string;
    top3Example2: string;
    top3Example3: string;
    taskExampleTitle: string;
    taskExampleMeta: string;
    breakExampleText: string;
    blockPlaceholder: string;
    top3Placeholder: string;
    taskPlaceholder: string;
    breakPlaceholder: string;
    subjectsEmptyTitle: string;
    subjectsEmptyCode: string;
    subjectsEmptyName: string;
    subjectsEmptyGoal: string;
    subjectsEmptyTopic: string;
    assignmentsEmptyTitle: string;
    examsEmptyTitle: string;
    examsEmptyLocation: string;
    gradesEmptyTitle: string;
    gradesEmptyCategory: string;
    resourcesEmptyTitle: string;
    resourcesEmptyNote: string;
    subjectsHint: string;
    assignmentsHint: string;
    examsHint: string;
    gradesHint: string;
    resourcesHint: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  en: {
    navGroups: {
      schedule: 'Schedule',
      focusEnergy: 'Focus & Energy',
      academics: 'Academics',
      reviewMastery: 'Review & Mastery',
      assistant: 'Assistant',
    },
    sections: {
      daily: {
        nav: 'Daily Planner',
        title: 'Daily Study Board',
        subtitle: 'Time-blocked schedule, Top 3 priorities, and drag-and-drop task assignment',
      },
      weekly: {
        nav: 'Weekly Planner',
        title: 'Weekly Planner Board',
        subtitle: '7-day drag-and-drop scheduling and weekly goal alignment',
      },
      monthly: {
        nav: 'Monthly Calendar',
        title: 'Monthly Calendar',
        subtitle: 'Month overview, upcoming exam deadlines, and monthly progress summary',
      },
      sessions: {
        nav: 'Pomodoro & Deep Work',
        title: 'Pomodoro & Deep Work',
        subtitle: 'Focus timer, session tracker, deep work counter, and study streak',
      },
      wellness: {
        nav: 'Energy, Breaks & Log',
        title: 'Energy, Breaks & Distraction Log',
        subtitle: 'Track energy windows, log distractions, and plan restorative breaks',
      },
      academics: {
        nav: 'Subjects & Grades',
        title: 'Subjects, Assignments & Grades',
        subtitle: 'Syllabus breakdown, assignment tracker, exams, weighted grades, and reading list',
      },
      review: {
        nav: 'Goals, Review & Methods',
        title: 'Goals, Review & Study Methods',
        subtitle: 'Semester & weekly goals, weekly reflection, wins, quotes, and study techniques',
      },
      ai: {
        nav: 'Maloxie AI',
        title: 'Maloxie AI Study Assistant',
        subtitle: 'Built-in study coach powered by your live tasks, deadlines, grades, and focus data',
      },
    },
    header: {
      openNav: 'Open navigation menu',
      install: 'Install',
      installApp: 'Install App',
      contact: 'Contact',
      reminders: 'Reminders',
      aiShort: 'AI',
      maloxieAi: 'Maloxie AI',
      signIn: 'Sign In',
      signInGoogle: 'Sign in with Google',
      signingIn: 'Signing in...',
      signingInShort: '...',
      signedInGoogle: 'Signed in with Google',
      staySignedInOn: 'Stay Signed In: On',
      staySignedInOff: 'Stay Signed In: Off',
      switchAccount: 'Switch Account',
      signOut: 'Sign Out',
      restoreSampleData: 'Restore Sample Data',
      clearAllEntries: 'Clear All Entries',
      plannerDataOptions: 'Planner data options',
      contactSupportAria: 'Contact support',
      remindersAria: 'Open timer and habit reminders',
      openAiAria: 'Open Maloxie AI',
    },
    sidebar: {
      closeNav: 'Close navigation',
      dailyStudyGoal: 'Daily Study Goal',
      studyStreak: 'Study Streak',
      daySingular: 'day',
      dayPlural: 'days',
      signedInFallback: 'Signed In',
      staySignedIn: 'Stay signed in',
      keepMeSignedIn: 'Keep me signed in',
      on: 'On',
      off: 'Off',
      switchShort: 'Switch',
      signOut: 'Sign Out',
      signInPrompt: 'Sign in with Google to stay logged in and sync your planner across devices.',
      signInGoogle: 'Sign in with Google',
      signingIn: 'Signing in...',
      contactSupport: 'Contact Support',
      languageLabel: 'Language',
    },
    intro: {
      systemTag: 'Academic Focus System',
      editionTag: 'Deep Work Edition',
      headlineStart: 'Study with',
      headlineAccent: 'surgical clarity.',
      description:
        'Time-block your week, lock in Pomodoro deep-work sprints, and schedule 1-3-7-21 spaced reviews in one calm, structured workspace.',
      openPlanner: 'Open Planner',
      continueAs: 'Continue as',
      scholar: 'Scholar',
      switchAccount: 'Switch Account',
      switching: 'Switching...',
      signInGoogle: 'Sign in with Google',
      signingIn: 'Signing in...',
      replayHint: 'Click the emblem to replay',
      enterHint: 'Press Enter to enter',
      replayTitle: 'Click to replay liquid metal reveal',
    },
    installModal: {
      title: 'Install Maloxie App',
      subtitle: 'Add Maloxie to your home screen for full-screen focus and offline access.',
      closeAria: 'Close install instructions',
      androidTab: 'Android',
      iosTab: 'iPhone / iPad',
      installNowAndroid: 'Install Now on Android',
      androidStep1:
        'Open Maloxie in Chrome, Edge, or Samsung Internet (use the direct app URL, not an embedded preview).',
      androidStep2: 'Tap the Menu (⋮) button in the browser toolbar.',
      androidStep3: 'Tap Add to Home screen or Install app, then confirm Install.',
      iosStep1: 'Open Maloxie in Safari on iPhone or iPad and tap the Share button.',
      iosStep2: 'Scroll down and tap Add to Home Screen, then tap Add.',
      gotIt: 'Got it',
    },
    contactModal: {
      title: 'Contact & Support',
      subtitle: "Having a problem? Send us a note and we'll help right away.",
      closeAria: 'Close contact dialog',
      supportEmailLabel: 'Support Email',
      copy: 'Copy',
      copied: 'Copied',
      topicPrompt: 'What do you need help with?',
      topics: ['Bug Report', 'Sync / Sign-In Issue', 'Install Help', 'Feedback'],
      describeLabel: 'Describe the problem (optional)',
      placeholder: 'Tell us what happened or what device/browser you are using...',
      openEmailApp: 'Open Email App',
      close: 'Close',
      defaultBody: 'Hi Maloxie team,\n\nI ran into the following problem:\n',
    },
    remindersModal: {
      title: 'Timer & Habit Reminders',
      subtitle: 'Browser alerts for Pomodoro sprints, scheduled breaks, and daily study habits.',
      closeAria: 'Close reminders modal',
      enabled: 'Browser notifications enabled',
      denied: 'Browser notifications blocked in site settings',
      unsupported: 'System notifications unavailable in this browser (in-app alerts remain active)',
      promptEnable: 'Turn on browser notifications for background timer & habit alerts',
      enableBtn: 'Enable Notifications',
      testAlert: 'Test Alert',
      testSentGranted: 'Notification sent to your browser and displayed in-app.',
      testSentInApp:
        'Shown in-app. Allow browser notifications to receive system alerts when the tab is in the background.',
      focusBreakSection: 'Focus & Break Alerts',
      pomodoroAlertsTitle: 'Pomodoro & Break Completion Alerts',
      pomodoroAlertsDesc: 'Notify when a deep work sprint or break timer reaches 00:00.',
      breakAlertsTitle: 'Scheduled Restorative Break Reminders',
      breakAlertsDesc: 'Notify at the scheduled time for breaks logged on your Daily Board.',
      dailyHabitsSection: 'Daily Habit Reminders',
      addPlaceholder: 'Add custom habit reminder (e.g., Flashcard Sprint)...',
      add: 'Add',
    },
    offline: {
      banner: 'Offline mode active — cached workspace and local edits are saved on this device.',
      queued: 'Changes queued for sync',
      autoSync: 'Will sync automatically when back online',
    },
    daily: {
      youreAt: "You're at",
      ofWord: 'of',
      todayWord: 'today',
      timeBlockedSummary: 'time-blocked',
      blocksFinished: 'blocks finished',
      dailyGoal: 'Daily goal',
      timeBlocked: 'Time-blocked',
      top3Done: 'Top 3 done',
      activeStreak: 'Active streak',
      startFocusTimer: 'Start Focus Timer',
      copyDay: 'Copy Day',
      copiedDay: 'Copied Day',
      todayBtn: 'Today',
      todaysAgenda: "Today's Agenda & Deadlines",
      noScheduledBlocks: 'No scheduled blocks yet.',
      breakLabel: 'Break',
      deepWorkToday: 'Deep Work Today',
    },
    weekly: {
      thisWeek: 'This Week',
      weekOf: 'Week of',
      subtitle: 'Drag tasks or blocks across days, or copy the full week directly into Google Sheets.',
      allSubjects: 'All Subjects',
      copyWeek: 'Copy Week for Sheets',
      copiedWeek: 'Copied Week for Sheets',
      weeklyGoals: 'Weekly Goals:',
      unscheduledBacklog: 'Unscheduled Task Backlog',
      dragHint: 'Drag any item into a day column below',
      allAssigned: 'All filtered tasks are assigned to days this week.',
    },
    monthly: {
      currentMonth: 'Current Month',
      weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      studyHours: 'Study Hours',
      sessions: 'Sessions',
      assignmentsDone: 'Assignments Done',
      tasksCompleted: 'Tasks Completed',
      avgEnergy: 'Avg Energy',
      jumpToDaily: 'Open Daily Board',
    },
    examples: {
      badge: 'Example',
      generalSubject: 'General',
      quickStartTitle: 'Start clean — add your own classes & plan',
      quickStartDesc:
        'Everything starts empty for new visitors. Use the dashed visual examples below as a guide, or add your first subject right now.',
      step1Title: '1. Add your subjects',
      step1Example: 'BIO 101 · Cell Biology · 6h/wk',
      step2Title: '2. Set Top 3 priorities',
      step2Example: 'Review Ch. 4 slides & practice quiz',
      step3Title: '3. Time-block your day',
      step3Example: '09:00 AM · 1.5h · Deep study block',
      addFirstSubject: 'Add Your First Subject',
      loadSampleData: 'Preview Sample Data',
      dismissGuide: 'Dismiss',
      agendaExampleTitle: 'Morning Study Block — Chapter 3 Summary',
      agendaExampleMeta: '09:00 AM · 1.5h',
      agendaExampleTag: 'BIO 101',
      scheduleExampleTitle: 'Read Chapter 3 & write active recall questions',
      scheduleExampleBreak: 'Walk outside + hydrate',
      scheduleExampleHint:
        'Visual guide — enter a block above or drag a task onto any hour slot to add your own.',
      top3Example1: 'Review lecture slides & highlight weak spots',
      top3Example2: 'Complete 10 practice problems timed',
      top3Example3: '15-min spaced recall before bed',
      taskExampleTitle: 'Lab Report Outline & Data Table',
      taskExampleMeta: 'High · BIO 101 · 45m',
      breakExampleText: 'Sunlight walk & stretch',
      blockPlaceholder: 'e.g., BIO 101 Chapter 3 Review',
      top3Placeholder: 'e.g., Finish Lab 1 draft',
      taskPlaceholder: 'e.g., Solve 10 practice problems',
      breakPlaceholder: 'e.g., Walk outside, stretch',
      subjectsEmptyTitle: 'Example subject card — add yours above',
      subjectsEmptyCode: 'BIO 101',
      subjectsEmptyName: 'Cell & Molecular Biology',
      subjectsEmptyGoal: '6h/wk goal',
      subjectsEmptyTopic: 'Week 1: Membrane Structure & Transport',
      assignmentsEmptyTitle: 'Problem Set #1 — Cell Transport',
      examsEmptyTitle: 'Midterm Exam (Chapters 1–5)',
      examsEmptyLocation: 'Science Hall Rm 204',
      gradesEmptyTitle: 'Quiz 1: Cellular Respiration',
      gradesEmptyCategory: 'Quiz',
      resourcesEmptyTitle: 'Campbell Biology (Ch. 4–6)',
      resourcesEmptyNote: 'Pages 92–118 · Read before Friday lab',
      subjectsHint:
        'Enter a Course Code (e.g., BIO 101), Subject Name, and Weekly Goal above to create your first course.',
      assignmentsHint:
        'Fill in the assignment title, subject, due date, and priority above to track deadlines.',
      examsHint:
        'Add your exam name, date, and room above to see countdowns and track prep progress.',
      gradesHint:
        'Enter an assessment name, score, max score, and weight % above to compute your average.',
      resourcesHint:
        'Add textbooks, papers, or lecture videos above to track your reading list.',
    },
  },

  es: {
    navGroups: {
      schedule: 'Horario',
      focusEnergy: 'Enfoque y Energía',
      academics: 'Académico',
      reviewMastery: 'Repaso y Dominio',
      assistant: 'Asistente',
    },
    sections: {
      daily: {
        nav: 'Planificador Diario',
        title: 'Tablero de Estudio Diario',
        subtitle: 'Horario por bloques, 3 prioridades principales y tareas por arrastrar y soltar',
      },
      weekly: {
        nav: 'Planificador Semanal',
        title: 'Tablero Semanal',
        subtitle: 'Planificación de 7 días y alineación con metas semanales',
      },
      monthly: {
        nav: 'Calendario Mensual',
        title: 'Calendario Mensual',
        subtitle: 'Vista general del mes, próximos exámenes y resumen de progreso mensual',
      },
      sessions: {
        nav: 'Pomodoro y Trabajo Profundo',
        title: 'Pomodoro y Trabajo Profundo',
        subtitle: 'Temporizador de enfoque, registro de sesiones y racha de estudio',
      },
      wellness: {
        nav: 'Energía, Descansos y Registro',
        title: 'Energía, Descansos y Distracciones',
        subtitle: 'Controla ventanas de energía, distracción y pausas reparadoras',
      },
      academics: {
        nav: 'Materias y Notas',
        title: 'Materias, Tareas y Calificaciones',
        subtitle: 'Temario, entregas, exámenes, promedio ponderado y lecturas',
      },
      review: {
        nav: 'Metas, Repaso y Métodos',
        title: 'Metas, Repaso y Métodos de Estudio',
        subtitle: 'Metas del semestre, reflexión semanal, logros y técnicas de estudio',
      },
      ai: {
        nav: 'Maloxie IA',
        title: 'Asistente de Estudio Maloxie IA',
        subtitle: 'Tutor integrado basado en tus tareas, fechas límite, notas y enfoque en tiempo real',
      },
    },
    header: {
      openNav: 'Abrir menú de navegación',
      install: 'Instalar',
      installApp: 'Instalar App',
      contact: 'Contacto',
      reminders: 'Recordatorios',
      aiShort: 'IA',
      maloxieAi: 'Maloxie IA',
      signIn: 'Entrar',
      signInGoogle: 'Iniciar sesión con Google',
      signingIn: 'Iniciando...',
      signingInShort: '...',
      signedInGoogle: 'Conectado con Google',
      staySignedInOn: 'Mantener sesión: Sí',
      staySignedInOff: 'Mantener sesión: No',
      switchAccount: 'Cambiar cuenta',
      signOut: 'Cerrar sesión',
      restoreSampleData: 'Restaurar datos de ejemplo',
      clearAllEntries: 'Borrar todas las entradas',
      plannerDataOptions: 'Opciones de datos',
      contactSupportAria: 'Contactar con soporte',
      remindersAria: 'Abrir recordatorios',
      openAiAria: 'Abrir Maloxie IA',
    },
    sidebar: {
      closeNav: 'Cerrar navegación',
      dailyStudyGoal: 'Meta Diaria de Estudio',
      studyStreak: 'Racha de Estudio',
      daySingular: 'día',
      dayPlural: 'días',
      signedInFallback: 'Conectado',
      staySignedIn: 'Mantener sesión',
      keepMeSignedIn: 'Mantenerme conectado',
      on: 'Sí',
      off: 'No',
      switchShort: 'Cambiar',
      signOut: 'Salir',
      signInPrompt: 'Inicia sesión con Google para mantener tu sesión y sincronizar entre dispositivos.',
      signInGoogle: 'Iniciar sesión con Google',
      signingIn: 'Iniciando...',
      contactSupport: 'Contactar Soporte',
      languageLabel: 'Idioma',
    },
    intro: {
      systemTag: 'Sistema de Enfoque Académico',
      editionTag: 'Edición Trabajo Profundo',
      headlineStart: 'Estudia con',
      headlineAccent: 'claridad quirúrgica.',
      description:
        'Organiza tu semana por bloques, activa sesiones Pomodoro y programa repasos espaciados 1-3-7-21 en un espacio tranquilo y estructurado.',
      openPlanner: 'Abrir Planificador',
      continueAs: 'Continuar como',
      scholar: 'Estudiante',
      switchAccount: 'Cambiar Cuenta',
      switching: 'Cambiando...',
      signInGoogle: 'Iniciar sesión con Google',
      signingIn: 'Iniciando...',
      replayHint: 'Haz clic en el emblema para repetir',
      enterHint: 'Pulsa Enter para entrar',
      replayTitle: 'Haz clic para repetir la animación',
    },
    installModal: {
      title: 'Instalar App Maloxie',
      subtitle: 'Añade Maloxie a tu pantalla de inicio para estudiar a pantalla completa y sin conexión.',
      closeAria: 'Cerrar instrucciones de instalación',
      androidTab: 'Android',
      iosTab: 'iPhone / iPad',
      installNowAndroid: 'Instalar ahora en Android',
      androidStep1:
        'Abre Maloxie en Chrome, Edge o Samsung Internet (usa el enlace directo, no una vista integrada).',
      androidStep2: 'Toca el botón Menú (⋮) en la barra del navegador.',
      androidStep3: 'Toca Añadir a pantalla de inicio o Instalar aplicación, y confirma Instalar.',
      iosStep1: 'Abre Maloxie en Safari en iPhone o iPad y toca el botón Compartir.',
      iosStep2: 'Desliza hacia abajo, toca Añadir a pantalla de inicio y luego Añadir.',
      gotIt: 'Entendido',
    },
    contactModal: {
      title: 'Contacto y Soporte',
      subtitle: '¿Tienes algún problema? Escríbenos y te ayudaremos enseguida.',
      closeAria: 'Cerrar ventana de contacto',
      supportEmailLabel: 'Correo de soporte',
      copy: 'Copiar',
      copied: 'Copiado',
      topicPrompt: '¿Con qué necesitas ayuda?',
      topics: ['Reportar Error', 'Sincronización / Cuenta', 'Ayuda al Instalar', 'Sugerencia'],
      describeLabel: 'Describe el problema (opcional)',
      placeholder: 'Cuéntanos qué ocurrió o qué dispositivo/navegador estás usando...',
      openEmailApp: 'Abrir App de Correo',
      close: 'Cerrar',
      defaultBody: 'Hola equipo de Maloxie,\n\nEncontré el siguiente problema:\n',
    },
    remindersModal: {
      title: 'Recordatorios de Temporizador y Hábitos',
      subtitle: 'Alertas del navegador para bloques Pomodoro, descansos y hábitos diarios.',
      closeAria: 'Cerrar recordatorios',
      enabled: 'Notificaciones del navegador activadas',
      denied: 'Notificaciones bloqueadas en los ajustes del sitio',
      unsupported: 'Notificaciones del sistema no disponibles (las alertas en la app siguen activas)',
      promptEnable: 'Activa las notificaciones del navegador para alertas en segundo plano',
      enableBtn: 'Activar Notificaciones',
      testAlert: 'Probar Alerta',
      testSentGranted: 'Notificación enviada al navegador y mostrada en la app.',
      testSentInApp: 'Mostrada en la app. Permite notificaciones para recibir alertas en segundo plano.',
      focusBreakSection: 'Alertas de Enfoque y Descanso',
      pomodoroAlertsTitle: 'Alertas de fin de Pomodoro y Descanso',
      pomodoroAlertsDesc: 'Avisar cuando un temporizador llegue a 00:00.',
      breakAlertsTitle: 'Recordatorios de Descansos Programados',
      breakAlertsDesc: 'Avisar a la hora programada de los descansos en tu Tablero Diario.',
      dailyHabitsSection: 'Recordatorios de Hábitos Diarios',
      addPlaceholder: 'Añadir recordatorio personalizado...',
      add: 'Añadir',
    },
    offline: {
      banner: 'Modo sin conexión activo — los cambios locales se guardan en este dispositivo.',
      queued: 'Cambios en cola para sincronizar',
      autoSync: 'Se sincronizará automáticamente al volver en línea',
    },
    daily: {
      youreAt: 'Llevas',
      ofWord: 'de',
      todayWord: 'hoy',
      timeBlockedSummary: 'planificadas',
      blocksFinished: 'bloques completados',
      dailyGoal: 'Meta diaria',
      timeBlocked: 'En bloques',
      top3Done: 'Top 3 listas',
      activeStreak: 'Racha activa',
      startFocusTimer: 'Iniciar Temporizador',
      copyDay: 'Copiar Día',
      copiedDay: 'Día Copiado',
      todayBtn: 'Hoy',
      todaysAgenda: 'Agenda y Entregas de Hoy',
      noScheduledBlocks: 'Aún no hay bloques programados.',
      breakLabel: 'Descanso',
      deepWorkToday: 'Trabajo Profundo Hoy',
    },
    weekly: {
      thisWeek: 'Esta Semana',
      weekOf: 'Semana del',
      subtitle: 'Arrastra tareas o bloques entre días, o copia toda la semana para Google Sheets.',
      allSubjects: 'Todas las Materias',
      copyWeek: 'Copiar Semana para Sheets',
      copiedWeek: 'Semana Copiada',
      weeklyGoals: 'Metas Semanales:',
      unscheduledBacklog: 'Tareas Pendientes sin Programar',
      dragHint: 'Arrastra cualquier tarea a un día abajo',
      allAssigned: 'Todas las tareas filtradas ya están asignadas esta semana.',
    },
    monthly: {
      currentMonth: 'Mes Actual',
      weekdays: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
      studyHours: 'Horas de Estudio',
      sessions: 'Sesiones',
      assignmentsDone: 'Entregas Listas',
      tasksCompleted: 'Tareas Completadas',
      avgEnergy: 'Energía Promedio',
      jumpToDaily: 'Abrir Tablero Diario',
    },
    examples: {
      badge: 'Ejemplo',
      generalSubject: 'General',
      quickStartTitle: 'Empieza limpio — añade tus propias materias y horario',
      quickStartDesc:
        'Tu planificador comienza vacío. Usa los ejemplos punteados de abajo como guía visual o añade tu primera materia ahora.',
      step1Title: '1. Añade tus materias',
      step1Example: 'BIO 101 · Biología Celular · 6h/sem',
      step2Title: '2. Define tu Top 3',
      step2Example: 'Repasar Cap. 4 y hacer test de práctica',
      step3Title: '3. Organiza tu día',
      step3Example: '09:00 AM · 1.5h · Bloque de estudio',
      addFirstSubject: 'Añadir Primera Materia',
      loadSampleData: 'Ver Datos de Ejemplo',
      dismissGuide: 'Ocultar',
      agendaExampleTitle: 'Bloque de Mañana — Resumen del Capítulo 3',
      agendaExampleMeta: '09:00 AM · 1.5h',
      agendaExampleTag: 'BIO 101',
      scheduleExampleTitle: 'Leer Capítulo 3 y redactar preguntas de repaso',
      scheduleExampleBreak: 'Caminar afuera + hidratarse',
      scheduleExampleHint:
        'Guía visual — añade un bloque arriba o arrastra una tarea a cualquier hora.',
      top3Example1: 'Repasar diapositivas y marcar dudas',
      top3Example2: 'Resolver 10 ejercicios cronometrados',
      top3Example3: '15 min de repaso activo antes de dormir',
      taskExampleTitle: 'Borrador de Laboratorio y Tabla de Datos',
      taskExampleMeta: 'Alta · BIO 101 · 45m',
      breakExampleText: 'Caminata al sol y estiramiento',
      blockPlaceholder: 'ej., Repaso Cap. 3 BIO 101',
      top3Placeholder: 'ej., Terminar informe 1',
      taskPlaceholder: 'ej., Resolver 10 ejercicios',
      breakPlaceholder: 'ej., Caminar afuera, estirar',
      subjectsEmptyTitle: 'Ejemplo de materia — añade la tuya arriba',
      subjectsEmptyCode: 'BIO 101',
      subjectsEmptyName: 'Biología Celular y Molecular',
      subjectsEmptyGoal: 'Meta 6h/sem',
      subjectsEmptyTopic: 'Semana 1: Membrana y Transporte Celular',
      assignmentsEmptyTitle: 'Guía de Problemas #1 — Transporte Celular',
      examsEmptyTitle: 'Examen Parcial (Capítulos 1–5)',
      examsEmptyLocation: 'Aula de Ciencias 204',
      gradesEmptyTitle: 'Quiz 1: Respiración Celular',
      gradesEmptyCategory: 'Quiz',
      resourcesEmptyTitle: 'Biología de Campbell (Cap. 4–6)',
      resourcesEmptyNote: 'Páginas 92–118 · Leer antes del laboratorio',
      subjectsHint:
        'Escribe el código (ej. BIO 101), nombre de la materia y meta semanal arriba para empezar.',
      assignmentsHint:
        'Completa título, materia, fecha límite y prioridad arriba para registrar tus entregas.',
      examsHint:
        'Añade nombre, fecha y aula del examen arriba para ver la cuenta regresiva.',
      gradesHint:
        'Ingresa nombre, nota, puntaje máximo y peso % arriba para calcular tu promedio.',
      resourcesHint:
        'Añade libros, artículos o videos arriba para llevar control de tus lecturas.',
    },
  },

  fr: {
    navGroups: {
      schedule: 'Planning',
      focusEnergy: 'Focus & Énergie',
      academics: 'Études',
      reviewMastery: 'Révision & Maîtrise',
      assistant: 'Assistant',
    },
    sections: {
      daily: {
        nav: 'Planning Quotidien',
        title: "Tableau d'Étude Quotidien",
        subtitle: 'Blocs horaires, 3 priorités du jour et tâches par glisser-déposer',
      },
      weekly: {
        nav: 'Planning Hebdomadaire',
        title: 'Planning de la Semaine',
        subtitle: 'Organisation sur 7 jours et suivi des objectifs hebdomadaires',
      },
      monthly: {
        nav: 'Calendrier Mensuel',
        title: 'Calendrier Mensuel',
        subtitle: "Vue d'ensemble du mois, examens à venir et bilan mensuel",
      },
      sessions: {
        nav: 'Pomodoro & Travail Profond',
        title: 'Pomodoro & Travail Profond',
        subtitle: 'Minuteur de concentration, suivi des sessions et série active',
      },
      wellness: {
        nav: 'Énergie, Pauses & Journal',
        title: 'Énergie, Pauses & Distractions',
        subtitle: "Suivez vos pics d'énergie, distractions et pauses réparatrices",
      },
      academics: {
        nav: 'Matières & Notes',
        title: 'Matières, Devoirs & Notes',
        subtitle: 'Programme, devoirs, examens, moyenne pondérée et lectures',
      },
      review: {
        nav: 'Objectifs, Bilan & Méthodes',
        title: 'Objectifs, Bilan & Méthodes',
        subtitle: "Objectifs du semestre, bilan hebdomadaire, réussites et méthodes d'étude",
      },
      ai: {
        nav: 'Maloxie IA',
        title: "Assistant d'Étude Maloxie IA",
        subtitle: 'Coach intégré alimenté par vos tâches, échéances, notes et sessions',
      },
    },
    header: {
      openNav: 'Ouvrir le menu',
      install: 'Installer',
      installApp: "Installer l'app",
      contact: 'Contact',
      reminders: 'Rappels',
      aiShort: 'IA',
      maloxieAi: 'Maloxie IA',
      signIn: 'Connexion',
      signInGoogle: 'Se connecter avec Google',
      signingIn: 'Connexion...',
      signingInShort: '...',
      signedInGoogle: 'Connecté avec Google',
      staySignedInOn: 'Rester connecté : Oui',
      staySignedInOff: 'Rester connecté : Non',
      switchAccount: 'Changer de compte',
      signOut: 'Déconnexion',
      restoreSampleData: "Restaurer les données d'exemple",
      clearAllEntries: 'Tout effacer',
      plannerDataOptions: 'Options des données',
      contactSupportAria: 'Contacter le support',
      remindersAria: 'Ouvrir les rappels',
      openAiAria: 'Ouvrir Maloxie IA',
    },
    sidebar: {
      closeNav: 'Fermer le menu',
      dailyStudyGoal: "Objectif d'Étude Quotidien",
      studyStreak: "Série d'Étude",
      daySingular: 'jour',
      dayPlural: 'jours',
      signedInFallback: 'Connecté',
      staySignedIn: 'Rester connecté',
      keepMeSignedIn: 'Rester connecté',
      on: 'Oui',
      off: 'Non',
      switchShort: 'Changer',
      signOut: 'Déconnexion',
      signInPrompt: 'Connectez-vous avec Google pour rester connecté et synchroniser vos appareils.',
      signInGoogle: 'Se connecter avec Google',
      signingIn: 'Connexion...',
      contactSupport: 'Contacter le Support',
      languageLabel: 'Langue',
    },
    intro: {
      systemTag: 'Système de Concentration Académique',
      editionTag: 'Édition Travail Profond',
      headlineStart: 'Étudiez avec une',
      headlineAccent: 'clarté chirurgicale.',
      description:
        'Planifiez votre semaine par blocs, enchaînez des sprints Pomodoro et programmez vos révisions espacées 1-3-7-21 dans un espace calme.',
      openPlanner: 'Ouvrir le Planning',
      continueAs: 'Continuer en tant que',
      scholar: 'Étudiant',
      switchAccount: 'Changer de Compte',
      switching: 'Changement...',
      signInGoogle: 'Se connecter avec Google',
      signingIn: 'Connexion...',
      replayHint: "Cliquez sur l'emblème pour rejouer",
      enterHint: 'Appuyez sur Entrée pour entrer',
      replayTitle: "Cliquez pour rejouer l'animation",
    },
    installModal: {
      title: "Installer l'application Maloxie",
      subtitle: "Ajoutez Maloxie à votre écran d'accueil pour un mode plein écran et hors ligne.",
      closeAria: 'Fermer les instructions',
      androidTab: 'Android',
      iosTab: 'iPhone / iPad',
      installNowAndroid: 'Installer sur Android',
      androidStep1:
        "Ouvrez Maloxie dans Chrome, Edge ou Samsung Internet (utilisez l'URL directe, pas un aperçu intégré).",
      androidStep2: 'Appuyez sur le bouton Menu (⋮) dans la barre du navigateur.',
      androidStep3: "Appuyez sur Ajouter à l'écran d'accueil ou Installer l'application, puis confirmez.",
      iosStep1: 'Ouvrez Maloxie dans Safari sur iPhone ou iPad et appuyez sur Partager.',
      iosStep2: "Faites défiler et appuyez sur Sur l'écran d'accueil, puis Ajouter.",
      gotIt: 'Compris',
    },
    contactModal: {
      title: 'Contact & Support',
      subtitle: 'Un problème ? Écrivez-nous et nous vous aiderons rapidement.',
      closeAria: 'Fermer la fenêtre de contact',
      supportEmailLabel: 'E-mail de support',
      copy: 'Copier',
      copied: 'Copié',
      topicPrompt: "De quoi avez-vous besoin d'aide ?",
      topics: ['Signaler un bug', 'Synchronisation / Connexion', 'Aide installation', 'Suggestion'],
      describeLabel: 'Décrivez le problème (facultatif)',
      placeholder: 'Expliquez ce qui se passe ou indiquez votre appareil/navigateur...',
      openEmailApp: "Ouvrir l'app E-mail",
      close: 'Fermer',
      defaultBody: "Bonjour l'équipe Maloxie,\n\nJ'ai rencontré le problème suivant :\n",
    },
    remindersModal: {
      title: 'Rappels Minuteur & Habitudes',
      subtitle: 'Alertes navigateur pour les sprints Pomodoro, pauses et habitudes quotidiennes.',
      closeAria: 'Fermer les rappels',
      enabled: 'Notifications du navigateur activées',
      denied: 'Notifications bloquées dans les paramètres du site',
      unsupported: 'Notifications système indisponibles (les alertes intégrées restent actives)',
      promptEnable: 'Activez les notifications pour recevoir des alertes en arrière-plan',
      enableBtn: 'Activer les Notifications',
      testAlert: 'Tester',
      testSentGranted: "Notification envoyée au navigateur et affichée dans l'application.",
      testSentInApp: "Affichée dans l'app. Autorisez les notifications pour les alertes en arrière-plan.",
      focusBreakSection: 'Alertes Focus & Pauses',
      pomodoroAlertsTitle: 'Alertes de fin de Pomodoro et Pause',
      pomodoroAlertsDesc: 'Avertir lorsqu’un minuteur atteint 00:00.',
      breakAlertsTitle: 'Rappels de Pauses Planifiées',
      breakAlertsDesc: "Avertir à l'heure prévue des pauses sur votre Tableau Quotidien.",
      dailyHabitsSection: 'Rappels Habitudes Quotidiennes',
      addPlaceholder: 'Ajouter un rappel personnalisé...',
      add: 'Ajouter',
    },
    offline: {
      banner: 'Mode hors ligne actif — vos modifications locales sont enregistrées sur cet appareil.',
      queued: 'Modifications en attente de synchronisation',
      autoSync: 'Synchronisation automatique dès le retour en ligne',
    },
    daily: {
      youreAt: 'Vous êtes à',
      ofWord: 'sur',
      todayWord: "aujourd'hui",
      timeBlockedSummary: 'planifiées',
      blocksFinished: 'blocs terminés',
      dailyGoal: 'Objectif du jour',
      timeBlocked: 'Planifié',
      top3Done: 'Top 3 faites',
      activeStreak: 'Série active',
      startFocusTimer: 'Lancer le Minuteur',
      copyDay: 'Copier le Jour',
      copiedDay: 'Jour Copié',
      todayBtn: "Aujourd'hui",
      todaysAgenda: 'Agenda et Échéances du Jour',
      noScheduledBlocks: 'Aucun bloc planifié pour le moment.',
      breakLabel: 'Pause',
      deepWorkToday: "Travail Profond Aujourd'hui",
    },
    weekly: {
      thisWeek: 'Cette Semaine',
      weekOf: 'Semaine du',
      subtitle: 'Glissez des tâches entre les jours ou copiez toute la semaine pour Google Sheets.',
      allSubjects: 'Toutes les Matières',
      copyWeek: 'Copier la Semaine (Sheets)',
      copiedWeek: 'Semaine Copiée',
      weeklyGoals: 'Objectifs de la Semaine :',
      unscheduledBacklog: 'Tâches Non Planifiées',
      dragHint: 'Glissez un élément dans une colonne ci-dessous',
      allAssigned: 'Toutes les tâches filtrées sont planifiées cette semaine.',
    },
    monthly: {
      currentMonth: 'Mois en Cours',
      weekdays: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
      studyHours: "Heures d'Étude",
      sessions: 'Sessions',
      assignmentsDone: 'Devoirs Rendus',
      tasksCompleted: 'Tâches Terminées',
      avgEnergy: 'Énergie Moy.',
      jumpToDaily: 'Ouvrir le Tableau Quotidien',
    },
    examples: {
      badge: 'Exemple',
      generalSubject: 'Général',
      quickStartTitle: 'Démarrez à zéro — entrez vos propres cours',
      quickStartDesc:
        'Votre planning démarre vide pour les nouveaux visiteurs. Suivez les exemples en pointillés ci-dessous ou ajoutez votre première matière.',
      step1Title: '1. Ajoutez vos matières',
      step1Example: 'BIO 101 · Biologie Cellulaire · 6h/sem',
      step2Title: '2. Fixez vos 3 priorités',
      step2Example: 'Revoir le Ch. 4 et faire un quiz',
      step3Title: '3. Planifiez votre journée',
      step3Example: '09:00 · 1.5h · Bloc de concentration',
      addFirstSubject: 'Ajouter ma Première Matière',
      loadSampleData: "Voir un Exemple Complet",
      dismissGuide: 'Masquer',
      agendaExampleTitle: "Session du Matin — Synthèse Chapitre 3",
      agendaExampleMeta: '09:00 · 1.5h',
      agendaExampleTag: 'BIO 101',
      scheduleExampleTitle: 'Lire le Chapitre 3 et préparer des fiches de rappel',
      scheduleExampleBreak: "Marche à l'extérieur + eau",
      scheduleExampleHint:
        'Aperçu visuel — ajoutez un bloc ci-dessus ou glissez une tâche sur une heure.',
      top3Example1: 'Relire le cours et noter les points flous',
      top3Example2: 'Faire 10 exercices chronométrés',
      top3Example3: '15 min de rappel espacé le soir',
      taskExampleTitle: 'Plan du Compte Rendu de TP',
      taskExampleMeta: 'Haute · BIO 101 · 45m',
      breakExampleText: 'Marche au soleil et étirements',
      blockPlaceholder: 'ex., Révision Ch. 3 BIO 101',
      top3Placeholder: 'ex., Terminer le brouillon du TP 1',
      taskPlaceholder: 'ex., Résoudre 10 exercices',
      breakPlaceholder: 'ex., Marcher dehors, étirements',
      subjectsEmptyTitle: 'Exemple de matière — ajoutez la vôtre ci-dessus',
      subjectsEmptyCode: 'BIO 101',
      subjectsEmptyName: 'Biologie Cellulaire & Moléculaire',
      subjectsEmptyGoal: 'Objectif 6h/sem',
      subjectsEmptyTopic: 'Semaine 1 : Structure des Membranes',
      assignmentsEmptyTitle: 'Série d’Exercices #1 — Transport Cellulaire',
      examsEmptyTitle: 'Examen Partiel (Chapitres 1–5)',
      examsEmptyLocation: 'Salle Sciences 204',
      gradesEmptyTitle: 'Quiz 1 : Respiration Cellulaire',
      gradesEmptyCategory: 'Quiz',
      resourcesEmptyTitle: 'Biologie de Campbell (Ch. 4–6)',
      resourcesEmptyNote: 'Pages 92–118 · À lire avant le TP',
      subjectsHint:
        'Indiquez un code (ex. BIO 101), le nom de la matière et votre objectif hebdomadaire.',
      assignmentsHint:
        'Saisissez un titre, une matière, une échéance et une priorité ci-dessus.',
      examsHint:
        'Ajoutez un examen, sa date et sa salle ci-dessus pour suivre le compte à rebours.',
      gradesHint:
        'Saisissez une note et son coefficient % ci-dessus pour calculer votre moyenne.',
      resourcesHint:
        'Ajoutez manuels, articles ou vidéos ci-dessus pour suivre vos lectures.',
    },
  },

  pt: {
    navGroups: {
      schedule: 'Agenda',
      focusEnergy: 'Foco e Energia',
      academics: 'Acadêmico',
      reviewMastery: 'Revisão e Domínio',
      assistant: 'Assistente',
    },
    sections: {
      daily: {
        nav: 'Planejador Diário',
        title: 'Quadro de Estudos Diário',
        subtitle: 'Blocos de horário, Top 3 prioridades e tarefas por arrastar e soltar',
      },
      weekly: {
        nav: 'Planejador Semanal',
        title: 'Quadro Semanal',
        subtitle: 'Organização dos 7 dias e metas da semana',
      },
      monthly: {
        nav: 'Calendário Mensal',
        title: 'Calendário Mensal',
        subtitle: 'Visão geral do mês, provas futuras e resumo mensal',
      },
      sessions: {
        nav: 'Pomodoro e Foco Profundo',
        title: 'Pomodoro e Foco Profundo',
        subtitle: 'Cronômetro de foco, registro de sessões e sequência de estudos',
      },
      wellness: {
        nav: 'Energia, Pausas e Registro',
        title: 'Energia, Pausas e Distrações',
        subtitle: 'Acompanhe níveis de energia, distrações e pausas restauradoras',
      },
      academics: {
        nav: 'Matérias e Notas',
        title: 'Matérias, Trabalhos e Notas',
        subtitle: 'Conteúdos, entregas, provas, média ponderada e lista de leitura',
      },
      review: {
        nav: 'Metas, Revisão e Métodos',
        title: 'Metas, Revisão e Métodos de Estudo',
        subtitle: 'Metas do semestre, reflexão semanal, conquistas e técnicas',
      },
      ai: {
        nav: 'Maloxie IA',
        title: 'Assistente de Estudos Maloxie IA',
        subtitle: 'Tutor integrado com base nas suas tarefas, prazos, notas e sessões',
      },
    },
    header: {
      openNav: 'Abrir menu de navegação',
      install: 'Instalar',
      installApp: 'Instalar App',
      contact: 'Contato',
      reminders: 'Lembretes',
      aiShort: 'IA',
      maloxieAi: 'Maloxie IA',
      signIn: 'Entrar',
      signInGoogle: 'Entrar com Google',
      signingIn: 'Entrando...',
      signingInShort: '...',
      signedInGoogle: 'Conectado com Google',
      staySignedInOn: 'Manter conectado: Sim',
      staySignedInOff: 'Manter conectado: Não',
      switchAccount: 'Trocar conta',
      signOut: 'Sair',
      restoreSampleData: 'Restaurar dados de exemplo',
      clearAllEntries: 'Limpar todos os dados',
      plannerDataOptions: 'Opções de dados',
      contactSupportAria: 'Contatar suporte',
      remindersAria: 'Abrir lembretes',
      openAiAria: 'Abrir Maloxie IA',
    },
    sidebar: {
      closeNav: 'Fechar navegação',
      dailyStudyGoal: 'Meta Diária de Estudo',
      studyStreak: 'Sequência de Estudo',
      daySingular: 'dia',
      dayPlural: 'dias',
      signedInFallback: 'Conectado',
      staySignedIn: 'Manter conectado',
      keepMeSignedIn: 'Manter-me conectado',
      on: 'Sim',
      off: 'Não',
      switchShort: 'Trocar',
      signOut: 'Sair',
      signInPrompt: 'Entre com o Google para permanecer conectado e sincronizar seus dispositivos.',
      signInGoogle: 'Entrar com Google',
      signingIn: 'Entrando...',
      contactSupport: 'Falar com Suporte',
      languageLabel: 'Idioma',
    },
    intro: {
      systemTag: 'Sistema de Foco Acadêmico',
      editionTag: 'Edição Trabalho Profundo',
      headlineStart: 'Estude com',
      headlineAccent: 'clareza cirúrgica.',
      description:
        'Organize sua semana em blocos, faça sprints Pomodoro e agende revisões espaçadas 1-3-7-21 em um espaço calmo e estruturado.',
      openPlanner: 'Abrir Planejador',
      continueAs: 'Continuar como',
      scholar: 'Estudante',
      switchAccount: 'Trocar Conta',
      switching: 'Trocando...',
      signInGoogle: 'Entrar com Google',
      signingIn: 'Entrando...',
      replayHint: 'Clique no emblema para repetir',
      enterHint: 'Pressione Enter para entrar',
      replayTitle: 'Clique para repetir a animação',
    },
    installModal: {
      title: 'Instalar App Maloxie',
      subtitle: 'Adicione o Maloxie à tela inicial para foco em tela cheia e acesso offline.',
      closeAria: 'Fechar instruções de instalação',
      androidTab: 'Android',
      iosTab: 'iPhone / iPad',
      installNowAndroid: 'Instalar agora no Android',
      androidStep1:
        'Abra o Maloxie no Chrome, Edge ou Samsung Internet (use o link direto do app, não uma prévia incorporada).',
      androidStep2: 'Toque no botão Menu (⋮) na barra do navegador.',
      androidStep3: 'Toque em Adicionar à tela inicial ou Instalar aplicativo e confirme.',
      iosStep1: 'Abra o Maloxie no Safari no iPhone ou iPad e toque em Compartilhar.',
      iosStep2: 'Role para baixo, toque em Adicionar à Tela de Início e depois em Adicionar.',
      gotIt: 'Entendi',
    },
    contactModal: {
      title: 'Contato e Suporte',
      subtitle: 'Encontrou algum problema? Envie uma mensagem e ajudaremos rapidamente.',
      closeAria: 'Fechar janela de contato',
      supportEmailLabel: 'E-mail de suporte',
      copy: 'Copiar',
      copied: 'Copiado',
      topicPrompt: 'Com o que você precisa de ajuda?',
      topics: ['Relatar Erro', 'Sincronização / Login', 'Ajuda para Instalar', 'Sugestão'],
      describeLabel: 'Descreva o problema (opcional)',
      placeholder: 'Conte o que aconteceu ou qual dispositivo/navegador você está usando...',
      openEmailApp: 'Abrir App de E-mail',
      close: 'Fechar',
      defaultBody: 'Olá equipe Maloxie,\n\nEncontrei o seguinte problema:\n',
    },
    remindersModal: {
      title: 'Lembretes de Timer e Hábitos',
      subtitle: 'Alertas do navegador para blocos Pomodoro, pausas e hábitos diários.',
      closeAria: 'Fechar lembretes',
      enabled: 'Notificações do navegador ativadas',
      denied: 'Notificações bloqueadas nas configurações do site',
      unsupported: 'Notificações do sistema indisponíveis (alertas no app continuam ativos)',
      promptEnable: 'Ative as notificações para receber alertas em segundo plano',
      enableBtn: 'Ativar Notificações',
      testAlert: 'Testar Alerta',
      testSentGranted: 'Notificação enviada ao navegador e exibida no app.',
      testSentInApp: 'Exibida no app. Permita notificações para alertas em segundo plano.',
      focusBreakSection: 'Alertas de Foco e Pausa',
      pomodoroAlertsTitle: 'Alertas de fim de Pomodoro e Pausa',
      pomodoroAlertsDesc: 'Avisar quando o cronômetro chegar a 00:00.',
      breakAlertsTitle: 'Lembretes de Pausas Agendadas',
      breakAlertsDesc: 'Avisar no horário agendado das pausas no Quadro Diário.',
      dailyHabitsSection: 'Lembretes de Hábitos Diários',
      addPlaceholder: 'Adicionar lembrete personalizado...',
      add: 'Adicionar',
    },
    offline: {
      banner: 'Modo offline ativo — as alterações locais são salvas neste dispositivo.',
      queued: 'Alterações na fila para sincronizar',
      autoSync: 'Será sincronizado automaticamente quando voltar online',
    },
    daily: {
      youreAt: 'Você está em',
      ofWord: 'de',
      todayWord: 'hoje',
      timeBlockedSummary: 'planejadas',
      blocksFinished: 'blocos concluídos',
      dailyGoal: 'Meta diária',
      timeBlocked: 'Em blocos',
      top3Done: 'Top 3 feitas',
      activeStreak: 'Sequência ativa',
      startFocusTimer: 'Iniciar Cronômetro',
      copyDay: 'Copiar Dia',
      copiedDay: 'Dia Copiado',
      todayBtn: 'Hoje',
      todaysAgenda: 'Agenda e Prazos de Hoje',
      noScheduledBlocks: 'Nenhum bloco agendado ainda.',
      breakLabel: 'Pausa',
      deepWorkToday: 'Foco Profundo Hoje',
    },
    weekly: {
      thisWeek: 'Esta Semana',
      weekOf: 'Semana de',
      subtitle: 'Arraste tarefas ou blocos entre os dias ou copie a semana toda para o Google Sheets.',
      allSubjects: 'Todas as Matérias',
      copyWeek: 'Copiar Semana para Sheets',
      copiedWeek: 'Semana Copiada',
      weeklyGoals: 'Metas Semanais:',
      unscheduledBacklog: 'Tarefas Não Agendadas',
      dragHint: 'Arraste qualquer item para um dia abaixo',
      allAssigned: 'Todas as tarefas filtradas já estão agendadas esta semana.',
    },
    monthly: {
      currentMonth: 'Mês Atual',
      weekdays: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
      studyHours: 'Horas de Estudo',
      sessions: 'Sessões',
      assignmentsDone: 'Trabalhos Prontos',
      tasksCompleted: 'Tarefas Concluídas',
      avgEnergy: 'Energia Média',
      jumpToDaily: 'Abrir Quadro Diário',
    },
    examples: {
      badge: 'Exemplo',
      generalSubject: 'Geral',
      quickStartTitle: 'Comece limpo — adicione suas próprias matérias',
      quickStartDesc:
        'Seu planejador começa em branco para novos usuários. Veja os exemplos tracejados abaixo como guia ou adicione sua primeira matéria.',
      step1Title: '1. Adicione suas matérias',
      step1Example: 'BIO 101 · Biologia Celular · 6h/sem',
      step2Title: '2. Defina o Top 3',
      step2Example: 'Revisar Cap. 4 e fazer simulado',
      step3Title: '3. Organize seu dia',
      step3Example: '09:00 · 1.5h · Bloco de estudo focado',
      addFirstSubject: 'Adicionar Primeira Matéria',
      loadSampleData: 'Ver Dados de Exemplo',
      dismissGuide: 'Ocultar',
      agendaExampleTitle: 'Bloco da Manhã — Resumo do Capítulo 3',
      agendaExampleMeta: '09:00 · 1.5h',
      agendaExampleTag: 'BIO 101',
      scheduleExampleTitle: 'Ler Capítulo 3 e criar perguntas de revisão ativa',
      scheduleExampleBreak: 'Caminhar lá fora + água',
      scheduleExampleHint:
        'Exemplo visual — crie um bloco acima ou arraste uma tarefa para qualquer horário.',
      top3Example1: 'Revisar slides e marcar pontos difíceis',
      top3Example2: 'Resolver 10 questões cronometradas',
      top3Example3: '15 min de recordação espaçada à noite',
      taskExampleTitle: 'Roteiro do Relatório e Tabela',
      taskExampleMeta: 'Alta · BIO 101 · 45m',
      breakExampleText: 'Caminhada ao sol e alongamento',
      blockPlaceholder: 'ex., Revisão Cap. 3 BIO 101',
      top3Placeholder: 'ex., Concluir rascunho do Lab 1',
      taskPlaceholder: 'ex., Resolver 10 exercícios',
      breakPlaceholder: 'ex., Caminhar lá fora, alongar',
      subjectsEmptyTitle: 'Exemplo de matéria — adicione a sua acima',
      subjectsEmptyCode: 'BIO 101',
      subjectsEmptyName: 'Biologia Celular e Molecular',
      subjectsEmptyGoal: 'Meta 6h/sem',
      subjectsEmptyTopic: 'Semana 1: Membrana e Transporte',
      assignmentsEmptyTitle: 'Lista de Exercícios #1 — Transporte Celular',
      examsEmptyTitle: 'Prova Intermediária (Capítulos 1–5)',
      examsEmptyLocation: 'Bloco de Ciências Sala 204',
      gradesEmptyTitle: 'Quiz 1: Respiração Celular',
      gradesEmptyCategory: 'Quiz',
      resourcesEmptyTitle: 'Biologia de Campbell (Cap. 4–6)',
      resourcesEmptyNote: 'Páginas 92–118 · Ler antes da aula prática',
      subjectsHint:
        'Preencha Código (ex. BIO 101), Nome da Matéria e Meta Semanal acima para começar.',
      assignmentsHint:
        'Informe título, matéria, prazo e prioridade acima para acompanhar suas entregas.',
      examsHint:
        'Adicione o nome, data e local da prova acima para ver a contagem regressiva.',
      gradesHint:
        'Informe avaliação, nota, máximo e peso % acima para calcular sua média.',
      resourcesHint:
        'Adicione livros, artigos ou videoaulas acima para acompanhar suas leituras.',
    },
  },

  ja: {
    navGroups: {
      schedule: 'スケジュール',
      focusEnergy: '集中・エネルギー',
      academics: '学習管理',
      reviewMastery: '振り返り・定着',
      assistant: 'アシスタント',
    },
    sections: {
      daily: {
        nav: 'デイリープランナー',
        title: 'デイリー学習ボード',
        subtitle: 'タイムブロック予定、最重要タスク3つ、ドラッグ＆ドロップ管理',
      },
      weekly: {
        nav: '週間プランナー',
        title: '週間プランナーボード',
        subtitle: '7日間のスケジュール調整と週間目標の管理',
      },
      monthly: {
        nav: '月間カレンダー',
        title: '月間カレンダー',
        subtitle: '月の予定概要、試験スケジュール、月間進捗サマリー',
      },
      sessions: {
        nav: 'ポモドーロ＆集中',
        title: 'ポモドーロ＆ディープワーク',
        subtitle: '集中タイマー、セッション記録、学習ストリーク管理',
      },
      wellness: {
        nav: 'エネルギー・休憩・記録',
        title: 'エネルギー・休憩・集中妨害ログ',
        subtitle: '集中時間帯、妨害要因、リフレッシュ休憩を記録',
      },
      academics: {
        nav: '科目・課題・成績',
        title: '科目・課題・成績管理',
        subtitle: 'シラバス、課題管理、試験、加重平均成績、読書リスト',
      },
      review: {
        nav: '目標・振り返り・学習法',
        title: '目標・振り返り・学習メソッド',
        subtitle: '学期目標、週間振り返り、達成記録、学習テクニック',
      },
      ai: {
        nav: 'Maloxie AI',
        title: 'Maloxie AI 学習アシスタント',
        subtitle: '課題・締切・成績・集中データに基づく内蔵学習コーチ',
      },
    },
    header: {
      openNav: 'メニューを開く',
      install: 'インストール',
      installApp: 'アプリを入手',
      contact: 'お問い合わせ',
      reminders: 'リマインダー',
      aiShort: 'AI',
      maloxieAi: 'Maloxie AI',
      signIn: 'ログイン',
      signInGoogle: 'Googleでログイン',
      signingIn: 'ログイン中...',
      signingInShort: '...',
      signedInGoogle: 'Googleでログイン中',
      staySignedInOn: 'ログイン維持: オン',
      staySignedInOff: 'ログイン維持: オフ',
      switchAccount: 'アカウント切替',
      signOut: 'ログアウト',
      restoreSampleData: 'サンプルデータを復元',
      clearAllEntries: 'すべてのデータを消去',
      plannerDataOptions: 'データオプション',
      contactSupportAria: 'サポートに問い合わせる',
      remindersAria: 'リマインダーを開く',
      openAiAria: 'Maloxie AIを開く',
    },
    sidebar: {
      closeNav: 'メニューを閉じる',
      dailyStudyGoal: '1日の学習目標',
      studyStreak: '連続学習日数',
      daySingular: '日',
      dayPlural: '日',
      signedInFallback: 'ログイン中',
      staySignedIn: 'ログインを維持',
      keepMeSignedIn: 'ログイン状態を維持する',
      on: 'オン',
      off: 'オフ',
      switchShort: '切替',
      signOut: 'ログアウト',
      signInPrompt: 'Googleでログインすると、端末間で学習データを同期・維持できます。',
      signInGoogle: 'Googleでログイン',
      signingIn: 'ログイン中...',
      contactSupport: 'お問い合わせ',
      languageLabel: '言語',
    },
    intro: {
      systemTag: 'アカデミック集中システム',
      editionTag: 'ディープワーク版',
      headlineStart: '研ぎ澄まされた',
      headlineAccent: '集中力で学ぶ。',
      description:
        '1週間のタイムブロック、ポモドーロ集中スプリント、1-3-7-21分散復習を、落ち着いた1つのワークスペースで管理できます。',
      openPlanner: 'プランナーを開く',
      continueAs: '続ける：',
      scholar: '学習者',
      switchAccount: 'アカウント切替',
      switching: '切替中...',
      signInGoogle: 'Googleでログイン',
      signingIn: 'ログイン中...',
      replayHint: 'ロゴをクリックして再生',
      enterHint: 'Enterキーで開始',
      replayTitle: 'クリックしてアニメーションを再生',
    },
    installModal: {
      title: 'Maloxieアプリをインストール',
      subtitle: 'ホーム画面に追加すると、全画面表示とオフライン利用が可能になります。',
      closeAria: 'インストール案内を閉じる',
      androidTab: 'Android',
      iosTab: 'iPhone / iPad',
      installNowAndroid: 'Androidに今すぐインストール',
      androidStep1:
        'Chrome、Edge、またはSamsung InternetでMaloxieを直接開いてください（埋め込み画面ではインストールできません）。',
      androidStep2: 'ブラウザ右上のメニュー（⋮）をタップします。',
      androidStep3: '「ホーム画面に追加」または「アプリをインストール」をタップして確定します。',
      iosStep1: 'iPhoneまたはiPadのSafariでMaloxieを開き、共有ボタンをタップします。',
      iosStep2: '下にスクロールして「ホーム画面に追加」をタップし、「追加」を押します。',
      gotIt: '閉じる',
    },
    contactModal: {
      title: 'お問い合わせ・サポート',
      subtitle: 'お困りの点があればお気軽にご連絡ください。',
      closeAria: 'お問い合わせ画面を閉じる',
      supportEmailLabel: 'サポートメールアドレス',
      copy: 'コピー',
      copied: 'コピー済み',
      topicPrompt: 'どのようなご用件ですか？',
      topics: ['不具合の報告', '同期・ログインの問題', 'インストール手順', 'ご意見・ご要望'],
      describeLabel: '問題の詳細（任意）',
      placeholder: '発生した状況やご利用の端末・ブラウザをご記入ください...',
      openEmailApp: 'メールアプリを開く',
      close: '閉じる',
      defaultBody: 'Maloxieサポート様\n\n以下の問題が発生しました：\n',
    },
    remindersModal: {
      title: 'タイマー＆習慣リマインダー',
      subtitle: 'ポモドーロ、休憩予定、毎日の学習習慣の通知を設定します。',
      closeAria: 'リマインダーを閉じる',
      enabled: 'ブラウザ通知が有効です',
      denied: 'サイト設定で通知がブロックされています',
      unsupported: 'システム通知は利用できません（アプリ内通知は有効です）',
      promptEnable: 'バックグラウンド通知を受け取るには通知を有効にしてください',
      enableBtn: '通知を有効にする',
      testAlert: 'テスト通知',
      testSentGranted: 'ブラウザとアプリ内にテスト通知を送信しました。',
      testSentInApp: 'アプリ内に表示しました。バックグラウンド通知にはブラウザの許可が必要です。',
      focusBreakSection: '集中＆休憩アラート',
      pomodoroAlertsTitle: 'ポモドーロ・休憩終了アラート',
      pomodoroAlertsDesc: 'タイマーが00:00になった時に通知します。',
      breakAlertsTitle: '予定された休憩のリマインダー',
      breakAlertsDesc: 'デイリーボードに登録した休憩時間に通知します。',
      dailyHabitsSection: '毎日の習慣リマインダー',
      addPlaceholder: 'カスタム習慣リマインダーを追加...',
      add: '追加',
    },
    offline: {
      banner: 'オフラインモード — 編集内容は現在の端末に安全に保存されています。',
      queued: '同期待ちの変更があります',
      autoSync: 'オンライン復帰時に自動同期されます',
    },
    daily: {
      youreAt: '本日の達成',
      ofWord: '/',
      todayWord: '達成',
      timeBlockedSummary: '予定済み',
      blocksFinished: 'ブロック完了',
      dailyGoal: '1日の目標',
      timeBlocked: '予定時間',
      top3Done: '重要3項目',
      activeStreak: '連続日数',
      startFocusTimer: '集中タイマー開始',
      copyDay: '1日をコピー',
      copiedDay: 'コピー完了',
      todayBtn: '今日',
      todaysAgenda: '今日の予定と締切',
      noScheduledBlocks: 'まだ予定ブロックがありません。',
      breakLabel: '休憩',
      deepWorkToday: '今日のディープワーク',
    },
    weekly: {
      thisWeek: '今週',
      weekOf: '週の始まり：',
      subtitle: 'タスクやブロックを日付間でドラッグ移動、または週間予定をスプレッドシート用にコピーできます。',
      allSubjects: 'すべての科目',
      copyWeek: '週間予定をコピー',
      copiedWeek: '週間予定をコピー済み',
      weeklyGoals: '今週の目標：',
      unscheduledBacklog: '未割り当てタスク',
      dragHint: '下の各曜日にドラッグして割り当ててください',
      allAssigned: 'フィルター対象のタスクはすべて今週に割り当て済みです。',
    },
    monthly: {
      currentMonth: '今月',
      weekdays: ['月', '火', '水', '木', '金', '土', '日'],
      studyHours: '学習時間',
      sessions: 'セッション数',
      assignmentsDone: '完了課題',
      tasksCompleted: '完了タスク',
      avgEnergy: '平均エネルギー',
      jumpToDaily: 'デイリーボードを開く',
    },
    examples: {
      badge: '例',
      generalSubject: '一般',
      quickStartTitle: 'ゼロから始めよう — 自分の科目と予定を入力',
      quickStartDesc:
        '新規ユーザー向けにサンプル数値は空になっています。下の破線の記入例を参考に、最初の科目や予定を追加してください。',
      step1Title: '1. 科目を追加',
      step1Example: 'BIO 101 · 細胞生物学 · 週6時間',
      step2Title: '2. 最重要3つを設定',
      step2Example: '第4章の復習と確認クイズ',
      step3Title: '3. 時間ブロックを配置',
      step3Example: '09:00 · 1.5h · 集中学習ブロック',
      addFirstSubject: '最初の科目を追加',
      loadSampleData: 'サンプルデータを見る',
      dismissGuide: '閉じる',
      agendaExampleTitle: '午前の学習ブロック — 第3章まとめ',
      agendaExampleMeta: '09:00 · 1.5h',
      agendaExampleTag: 'BIO 101',
      scheduleExampleTitle: '第3章を読み、アクティブリコール問題を作る',
      scheduleExampleBreak: '外を散歩 + 水分補給',
      scheduleExampleHint:
        '入力例 — 上からブロックを追加するか、タスクを時間帯にドラッグしてください。',
      top3Example1: '講義スライドを見直し弱点をチェック',
      top3Example2: '時間を測って演習問題を10問解く',
      top3Example3: '就寝前に15分の間隔反復復習',
      taskExampleTitle: '実験レポートの構成とデータ表',
      taskExampleMeta: '高 · BIO 101 · 45m',
      breakExampleText: '日光浴とストレッチ',
      blockPlaceholder: '例: BIO 101 第3章の復習',
      top3Placeholder: '例: レポート1の下書きを完成',
      taskPlaceholder: '例: 演習問題を10問解く',
      breakPlaceholder: '例: 外を散歩、ストレッチ',
      subjectsEmptyTitle: '科目の入力例 — 上のフォームから追加できます',
      subjectsEmptyCode: 'BIO 101',
      subjectsEmptyName: '細胞・分子生物学',
      subjectsEmptyGoal: '目標 6h/週',
      subjectsEmptyTopic: '第1週: 細胞膜の構造と輸送',
      assignmentsEmptyTitle: '課題セット #1 — 細胞輸送',
      examsEmptyTitle: '中間試験（第1〜5章）',
      examsEmptyLocation: '理学部棟 204教室',
      gradesEmptyTitle: '小テスト1: 細胞呼吸',
      gradesEmptyCategory: '小テスト',
      resourcesEmptyTitle: 'キャンベル生物学（第4〜6章）',
      resourcesEmptyNote: '92〜118ページ · 金曜の実習前に読む',
      subjectsHint:
        '上の欄に科目コード（例: BIO 101）、科目名、週間目標を入力して最初の科目を作成しましょう。',
      assignmentsHint:
        '上の欄に課題名、科目、締切日、優先度を入力して提出物を管理しましょう。',
      examsHint:
        '上の欄に試験名・日程・会場を入力するとカウントダウンと準備率を記録できます。',
      gradesHint:
        '上の欄にテスト名・得点・満点・比重%を入力して加重平均を計算できます。',
      resourcesHint:
        '上の欄に教科書・論文・動画を追加して進捗を管理しましょう。',
    },
  },

  it: {
    navGroups: {
      schedule: 'Programma',
      focusEnergy: 'Focus ed Energia',
      academics: 'Studio',
      reviewMastery: 'Ripasso e Padronanza',
      assistant: 'Assistente',
    },
    sections: {
      daily: {
        nav: 'Planner Giornaliero',
        title: 'Bacheca di Studio Giornaliera',
        subtitle: 'Blocchi orari, Top 3 priorità e attività con trascinamento',
      },
      weekly: {
        nav: 'Planner Settimanale',
        title: 'Bacheca Settimanale',
        subtitle: 'Pianificazione su 7 giorni e allineamento agli obiettivi',
      },
      monthly: {
        nav: 'Calendario Mensile',
        title: 'Calendario Mensile',
        subtitle: 'Panoramica del mese, esami in arrivo e riepilogo progressi',
      },
      sessions: {
        nav: 'Pomodoro e Deep Work',
        title: 'Pomodoro e Deep Work',
        subtitle: 'Timer di concentrazione, sessioni registrate e serie di studio',
      },
      wellness: {
        nav: 'Energia, Pause e Registro',
        title: 'Energia, Pause e Distrazioni',
        subtitle: 'Monitora livelli di energia, distrazioni e pause rigeneranti',
      },
      academics: {
        nav: 'Materie e Voti',
        title: 'Materie, Compiti e Voti',
        subtitle: 'Programma, consegne, esami, media ponderata e letture',
      },
      review: {
        nav: 'Obiettivi, Ripasso e Metodi',
        title: 'Obiettivi, Ripasso e Metodi di Studio',
        subtitle: 'Obiettivi semestrali, riflessione settimanale, successi e tecniche',
      },
      ai: {
        nav: 'Maloxie IA',
        title: 'Assistente di Studio Maloxie IA',
        subtitle: 'Coach integrato basato su attività, scadenze, voti e focus',
      },
    },
    header: {
      openNav: 'Apri menu di navigazione',
      install: 'Installa',
      installApp: 'Installa App',
      contact: 'Contatti',
      reminders: 'Promemoria',
      aiShort: 'IA',
      maloxieAi: 'Maloxie IA',
      signIn: 'Accedi',
      signInGoogle: 'Accedi con Google',
      signingIn: 'Accesso...',
      signingInShort: '...',
      signedInGoogle: 'Connesso con Google',
      staySignedInOn: 'Resta connesso: Sì',
      staySignedInOff: 'Resta connesso: No',
      switchAccount: 'Cambia account',
      signOut: 'Esci',
      restoreSampleData: 'Ripristina dati di esempio',
      clearAllEntries: 'Cancella tutto',
      plannerDataOptions: 'Opzioni dati',
      contactSupportAria: 'Contatta il supporto',
      remindersAria: 'Apri promemoria',
      openAiAria: 'Apri Maloxie IA',
    },
    sidebar: {
      closeNav: 'Chiudi menu',
      dailyStudyGoal: 'Obiettivo Giornaliero',
      studyStreak: 'Serie di Studio',
      daySingular: 'giorno',
      dayPlural: 'giorni',
      signedInFallback: 'Connesso',
      staySignedIn: 'Resta connesso',
      keepMeSignedIn: 'Mantieni accesso',
      on: 'Sì',
      off: 'No',
      switchShort: 'Cambia',
      signOut: 'Esci',
      signInPrompt: 'Accedi con Google per restare connesso e sincronizzare i tuoi dispositivi.',
      signInGoogle: 'Accedi con Google',
      signingIn: 'Accesso...',
      contactSupport: 'Contatta Supporto',
      languageLabel: 'Lingua',
    },
    intro: {
      systemTag: 'Sistema di Concentrazione Accademica',
      editionTag: 'Edizione Deep Work',
      headlineStart: 'Studia con',
      headlineAccent: 'chiarezza chirurgica.',
      description:
        'Organizza la settimana a blocchi, avvia sessioni Pomodoro e programma ripassi spaziati 1-3-7-21 in un unico spazio calmo e ordinato.',
      openPlanner: 'Apri Planner',
      continueAs: 'Continua come',
      scholar: 'Studente',
      switchAccount: 'Cambia Account',
      switching: 'Cambio...',
      signInGoogle: 'Accedi con Google',
      signingIn: 'Accesso...',
      replayHint: "Clicca sull'emblema per ripetere",
      enterHint: 'Premi Invio per entrare',
      replayTitle: "Clicca per ripetere l'animazione",
    },
    installModal: {
      title: 'Installa App Maloxie',
      subtitle: 'Aggiungi Maloxie alla schermata Home per studio a schermo intero e offline.',
      closeAria: 'Chiudi istruzioni di installazione',
      androidTab: 'Android',
      iosTab: 'iPhone / iPad',
      installNowAndroid: 'Installa ora su Android',
      androidStep1:
        "Apri Maloxie in Chrome, Edge o Samsung Internet (usa l'URL diretto dell'app, non un'anteprima incorporata).",
      androidStep2: 'Tocca il pulsante Menu (⋮) nella barra del browser.',
      androidStep3: 'Tocca Aggiungi a schermata Home o Installa app, poi conferma Installa.',
      iosStep1: 'Apri Maloxie in Safari su iPhone o iPad e tocca Condividi.',
      iosStep2: 'Scorri verso il basso, tocca Aggiungi alla schermata Home e poi Aggiungi.',
      gotIt: 'Capito',
    },
    contactModal: {
      title: 'Contatti e Supporto',
      subtitle: 'Hai un problema? Scrivici e ti aiuteremo subito.',
      closeAria: 'Chiudi finestra contatti',
      supportEmailLabel: 'Email di supporto',
      copy: 'Copia',
      copied: 'Copiato',
      topicPrompt: 'Per cosa ti serve aiuto?',
      topics: ['Segnala Bug', 'Sincronizzazione / Accesso', 'Aiuto Installazione', 'Feedback'],
      describeLabel: 'Descrivi il problema (opzionale)',
      placeholder: 'Raccontaci cosa è successo o quale dispositivo/browser stai usando...',
      openEmailApp: 'Apri App Email',
      close: 'Chiudi',
      defaultBody: 'Ciao team Maloxie,\n\nHo riscontrato il seguente problema:\n',
    },
    remindersModal: {
      title: 'Promemoria Timer e Abitudini',
      subtitle: 'Avvisi del browser per sessioni Pomodoro, pause programmate e abitudini.',
      closeAria: 'Chiudi promemoria',
      enabled: 'Notifiche del browser attivate',
      denied: 'Notifiche bloccate nelle impostazioni del sito',
      unsupported: 'Notifiche di sistema non disponibili (gli avvisi in-app restano attivi)',
      promptEnable: 'Attiva le notifiche del browser per ricevere avvisi in background',
      enableBtn: 'Attiva Notifiche',
      testAlert: 'Prova Avviso',
      testSentGranted: 'Notifica inviata al browser e mostrata in-app.',
      testSentInApp: 'Mostrata in-app. Consenti le notifiche per ricevere avvisi in background.',
      focusBreakSection: 'Avvisi Focus e Pause',
      pomodoroAlertsTitle: 'Avvisi fine Pomodoro e Pausa',
      pomodoroAlertsDesc: 'Avvisa quando il timer raggiunge 00:00.',
      breakAlertsTitle: 'Promemoria Pause Programmate',
      breakAlertsDesc: "Avvisa all'orario previsto per le pause nella Bacheca Giornaliera.",
      dailyHabitsSection: 'Promemoria Abitudini Giornaliere',
      addPlaceholder: 'Aggiungi promemoria personalizzato...',
      add: 'Aggiungi',
    },
    offline: {
      banner: 'Modalità offline attiva — le modifiche locali sono salvate su questo dispositivo.',
      queued: 'Modifiche in coda per la sincronizzazione',
      autoSync: 'Sincronizzazione automatica al ritorno online',
    },
    daily: {
      youreAt: 'Sei a',
      ofWord: 'su',
      todayWord: 'oggi',
      timeBlockedSummary: 'pianificate',
      blocksFinished: 'blocchi completati',
      dailyGoal: 'Obiettivo oggi',
      timeBlocked: 'Pianificate',
      top3Done: 'Top 3 fatte',
      activeStreak: 'Serie attiva',
      startFocusTimer: 'Avvia Timer Focus',
      copyDay: 'Copia Giorno',
      copiedDay: 'Giorno Copiato',
      todayBtn: 'Oggi',
      todaysAgenda: 'Agenda e Scadenze di Oggi',
      noScheduledBlocks: 'Nessun blocco programmato ancora.',
      breakLabel: 'Pausa',
      deepWorkToday: 'Deep Work Oggi',
    },
    weekly: {
      thisWeek: 'Questa Settimana',
      weekOf: 'Settimana del',
      subtitle: 'Trascina attività o blocchi tra i giorni, oppure copia la settimana per Google Sheets.',
      allSubjects: 'Tutte le Materie',
      copyWeek: 'Copia Settimana (Sheets)',
      copiedWeek: 'Settimana Copiata',
      weeklyGoals: 'Obiettivi Settimanali:',
      unscheduledBacklog: 'Attività Non Pianificate',
      dragHint: 'Trascina qualsiasi elemento in un giorno qui sotto',
      allAssigned: 'Tutte le attività filtrate sono assegnate questa settimana.',
    },
    monthly: {
      currentMonth: 'Mese Corrente',
      weekdays: ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'],
      studyHours: 'Ore di Studio',
      sessions: 'Sessioni',
      assignmentsDone: 'Compiti Fatti',
      tasksCompleted: 'Attività Completate',
      avgEnergy: 'Energia Media',
      jumpToDaily: 'Apri Bacheca Giornaliera',
    },
    examples: {
      badge: 'Esempio',
      generalSubject: 'Generale',
      quickStartTitle: 'Inizia da zero — inserisci le tue materie e il tuo piano',
      quickStartDesc:
        'Il tuo spazio parte pulito. Segui gli esempi tratteggiati qui sotto come guida visiva oppure aggiungi subito la tua prima materia.',
      step1Title: '1. Aggiungi le materie',
      step1Example: 'BIO 101 · Biologia Cellulare · 6h/sett',
      step2Title: '2. Scegli le Top 3',
      step2Example: 'Ripassare Cap. 4 e fare quiz',
      step3Title: '3. Pianifica le ore',
      step3Example: '09:00 · 1.5h · Blocco di studio intenso',
      addFirstSubject: 'Aggiungi la Prima Materia',
      loadSampleData: 'Vedi Dati di Esempio',
      dismissGuide: 'Nascondi',
      agendaExampleTitle: 'Blocco Mattina — Riassunto Capitolo 3',
      agendaExampleMeta: '09:00 · 1.5h',
      agendaExampleTag: 'BIO 101',
      scheduleExampleTitle: 'Leggi Capitolo 3 e scrivi domande di richiamo attivo',
      scheduleExampleBreak: 'Passeggiata fuori + acqua',
      scheduleExampleHint:
        'Guida visiva — aggiungi un blocco sopra o trascina un’attività su qualsiasi ora.',
      top3Example1: 'Rivedere le slide e segnare i dubbi',
      top3Example2: 'Completare 10 esercizi a tempo',
      top3Example3: '15 min di ripasso spaziato la sera',
      taskExampleTitle: 'Schema Relazione e Tabella Dati',
      taskExampleMeta: 'Alta · BIO 101 · 45m',
      breakExampleText: 'Passeggiata al sole e stretching',
      blockPlaceholder: 'es., Ripasso Cap. 3 BIO 101',
      top3Placeholder: 'es., Finire bozza Lab 1',
      taskPlaceholder: 'es., Risolvere 10 esercizi',
      breakPlaceholder: 'es., Passeggiata fuori, stretching',
      subjectsEmptyTitle: 'Esempio di materia — aggiungi la tua sopra',
      subjectsEmptyCode: 'BIO 101',
      subjectsEmptyName: 'Biologia Cellulare e Molecolare',
      subjectsEmptyGoal: 'Obiettivo 6h/sett',
      subjectsEmptyTopic: 'Settimana 1: Struttura della Membrana',
      assignmentsEmptyTitle: 'Esercizi #1 — Trasporto Cellulare',
      examsEmptyTitle: 'Esame Parziale (Capitoli 1–5)',
      examsEmptyLocation: 'Aula Scienze 204',
      gradesEmptyTitle: 'Quiz 1: Respirazione Cellulare',
      gradesEmptyCategory: 'Quiz',
      resourcesEmptyTitle: 'Biologia di Campbell (Cap. 4–6)',
      resourcesEmptyNote: 'Pagine 92–118 · Leggere prima del laboratorio',
      subjectsHint:
        'Inserisci Codice (es. BIO 101), Nome Materia e Obiettivo Settimanale sopra per iniziare.',
      assignmentsHint:
        'Inserisci titolo, materia, scadenza e priorità sopra per tracciare i compiti.',
      examsHint:
        'Aggiungi nome, data e aula dell’esame sopra per vedere il conto alla rovescia.',
      gradesHint:
        'Inserisci prova, voto, massimo e peso % sopra per calcolare la media ponderata.',
      resourcesHint:
        'Aggiungi libri, articoli o video sopra per gestire la lista di lettura.',
    },
  },
};
