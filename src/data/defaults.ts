import { DayBlock, DayKey, TaskItem } from '../types';

export const DAY_KEYS: DayKey[] = [
  'lunes',
  'martes',
  'miercoles',
  'jueves',
  'viernes',
  'sabado',
  'domingo',
];

export const DAY_LABELS: Record<DayKey, string> = {
  lunes: 'Lunes',
  martes: 'Martes',
  miercoles: 'Miércoles',
  jueves: 'Jueves',
  viernes: 'Viernes',
  sabado: 'Sábado',
  domingo: 'Domingo',
};

export interface MicroCleaningConfig {
  title: string;
  duration: string;
  tasks: string[];
}

export const MICRO_CLEANING_BY_DAY: Record<DayKey, MicroCleaningConfig> = {
  lunes: {
    title: 'Cocina (estufa, superficies y trastes)',
    duration: '15–20 min',
    tasks: [
      'Lavar trastes acumulados y vaciar escurridor',
      'Limpiar estufa, barra y superficies de cocina',
      'Sacar basura orgánica si ya está llena',
    ],
  },
  martes: {
    title: 'Baño',
    duration: '15–20 min',
    tasks: [
      'Tallar lavabo, espejo y grifería',
      'Limpieza rápida de WC y regadera',
      'Cambiar toalla de manos y tirar bote',
    ],
  },
  miercoles: {
    title: 'Sala y comedor',
    duration: '15–20 min',
    tasks: [
      'Levantar objetos fuera de lugar y despejar mesa',
      'Sacudir muebles y acomodar cojines',
      'Barrido / aspirado rápido de sala y comedor',
    ],
  },
  jueves: {
    title: 'Los 2 cuartos (orden, barrer y sacudir)',
    duration: '15–20 min',
    tasks: [
      'Ordenar superficies, ropa y camas en los 2 cuartos',
      'Sacudir burós, escritorios y muebles',
      'Barrer ambos cuartos y pasillo',
    ],
  },
  viernes: {
    title: 'Lavar ropa + orden general rápido',
    duration: '20 min activos',
    tasks: [
      'Poner tanda de ropa a lavar / tender',
      'Doblar y guardar ropa pendiente',
      'Ronda de 5 min de orden general para fin de semana',
    ],
  },
  sabado: {
    title: 'Repaso ligero / cambio de sábanas / súper',
    duration: '20 min + súper',
    tasks: [
      'Cambio de sábanas y fundas',
      'Repaso ligero en zonas de más uso',
      'Compras del súper (revisar lista en Vida, Casa y Juan)',
    ],
  },
  domingo: {
    title: 'Descanso total',
    duration: '0 min',
    tasks: ['Sin tareas de limpieza hoy: descansar y recargar energía'],
  },
};

export const ROUTINE_OPTIONS = [
  'Pecho y tríceps',
  'Espalda y bíceps',
  'Pierna y core',
  'Hombro y brazo',
  'Full body funcional',
  'Cardio y movilidad',
  'Fuerza superior',
  'Descanso oficial',
];

export function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function getTodayISO(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentDayKey(date = new Date()): DayKey {
  const jsDay = date.getDay(); // 0 domingo .. 6 sabado
  const map: DayKey[] = [
    'domingo',
    'lunes',
    'martes',
    'miercoles',
    'jueves',
    'viernes',
    'sabado',
  ];
  return map[jsDay];
}

export function formatLongDateMX(date = new Date()): string {
  return new Intl.DateTimeFormat('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatShortDateMX(iso: string): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function formatMXN(amount: number, hidden = false): string {
  if (hidden) return '$••,•••';
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function computeStreak(dates: string[], todayISO = getTodayISO()): number {
  if (dates.length === 0) return 0;
  const set = new Set(dates);
  let cursor = new Date(
    Number(todayISO.slice(0, 4)),
    Number(todayISO.slice(5, 7)) - 1,
    Number(todayISO.slice(8, 10)),
  );
  // Si hoy no está sellado, permite continuar la racha desde ayer
  if (!set.has(getTodayISO(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!set.has(getTodayISO(cursor))) return 0;
  }
  let streak = 0;
  while (set.has(getTodayISO(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function buildDefaultBlocks(dayKey: DayKey, juanAutonomous: boolean): DayBlock[] {
  const isSunday = dayKey === 'domingo';
  const aseo = MICRO_CLEANING_BY_DAY[dayKey];

  const gymTasks: TaskItem[] = isSunday
    ? [
        {
          id: uid('t'),
          text: 'Domingo de descanso oficial — sin culpa ni alarma rígida',
          done: false,
        },
        {
          id: uid('t'),
          text: 'Preparar mentalmente la semana y revisar meal prep',
          done: false,
          optional: true,
        },
      ]
    : [
        { id: uid('t'), text: 'Despertar, hidratarse (500 ml agua) y café ligero', done: false },
        { id: uid('t'), text: 'Entrenamiento en gimnasio (rutina del día)', done: false },
        { id: uid('t'), text: 'Regreso, baño y arranque despejado antes de 8:30 AM', done: false },
      ];

  const chimal1Tasks: TaskItem[] = [
    { id: uid('t'), text: 'Revisar pendientes críticos y correos de la mañana', done: false },
    { id: uid('t'), text: 'Avanzar entregable principal de Grupo Chimal', done: false },
    { id: uid('t'), text: 'Dejar notas de seguimiento para la tarde', done: false, optional: true },
  ];

  const juanTasks: TaskItem[] = juanAutonomous
    ? [
        {
          id: uid('t'),
          text: 'Confirmar mensaje de llegada segura de Juan',
          done: false,
          micro: true,
        },
        {
          id: uid('t'),
          text: 'Bloque liberado: descanso breve o adelantar pendientes clave',
          done: false,
          optional: true,
        },
      ]
    : [
        { id: uid('t'), text: 'Salir por Juan a la escuela', done: false },
        { id: uid('t'), text: 'Plática rápida de cómo le fue en su día', done: false },
        { id: uid('t'), text: 'Revisar si hay tarea, aviso escolar o práctica de ruta', done: false, optional: true },
      ];

  const comidaTasks: TaskItem[] = [
    { id: uid('t'), text: 'Calentar meal prep de olla express (comida rápida sin estrés)', done: false },
    { id: uid('t'), text: 'Tomar 2 vasos de agua y evitar refresco / botanas', done: false },
    { id: uid('t'), text: 'Recoger platos en 5 min antes de volver a trabajo', done: false, optional: true },
  ];

  const chimal2Tasks: TaskItem[] = [
    { id: uid('t'), text: 'Cerrar pendientes prioritarios de Grupo Chimal (Bloque 2)', done: false },
    { id: uid('t'), text: 'Dejar bandeja lista para mañana y cerrar sesión laboral a las 6:00 PM', done: false },
    ...aseo.tasks.map((txt, idx) => ({
      id: uid('t'),
      text: `Micro-aseo (${DAY_LABELS[dayKey]}): ${txt}`,
      done: false,
      optional: isSunday || idx === 2,
      micro: !isSunday,
    })),
  ];

  const automatikaTasks: TaskItem[] = [
    {
      id: uid('t'),
      text: 'Enviar 2 mensajes de seguimiento a prospectos (15 min)',
      done: false,
      micro: true,
    },
    {
      id: uid('t'),
      text: 'Revisar pitch o demo de 1 producto listo en catálogo (15 min)',
      done: false,
      micro: true,
    },
    {
      id: uid('t'),
      text: 'Bloque principal Automatika (50/50 vender vs. construir)',
      done: false,
    },
    {
      id: uid('t'),
      text: 'Documentar avance o preparar propuesta en Mini-CRM',
      done: false,
      optional: true,
      micro: true,
    },
  ];

  const cenaTasks: TaskItem[] = [
    { id: uid('t'), text: 'Cena ligera antes del límite de las 7:30 PM', done: false },
    { id: uid('t'), text: 'Sellar "Cero Chatarra" y revisar vasos de agua', done: false, micro: true },
  ];

  const juegoTasks: TaskItem[] = [
    { id: uid('t'), text: '1 hora oficial de juego / distracción sin culpa', done: false },
    { id: uid('t'), text: 'Apagar consola/pantalla al terminar el bloque', done: false, optional: true },
  ];

  const cierreTasks: TaskItem[] = [
    { id: uid('t'), text: 'Abrir Modal de Cierre Nocturno (2 min)', done: false, micro: true },
    { id: uid('t'), text: 'Definir las 3 prioridades de mañana (Vida/Juan, Chimal, Automatika)', done: false, micro: true },
  ];

  return [
    {
      id: 'blk-gym',
      timeRange: '6:00 AM – 8:30 AM',
      title: isSunday ? 'Descanso Oficial + Arranque' : 'Despertar + Gimnasio',
      subtitle: isSunday
        ? 'Domingo de recuperación total'
        : 'Lun–Sáb para estar de regreso y arrancar a las 8:30 AM',
      category: 'gym',
      tasks: gymTasks,
    },
    {
      id: 'blk-chimal-1',
      timeRange: '8:30 AM – 1:00 PM',
      title: 'Grupo Chimal · Bloque 1',
      subtitle: 'Enfoque principal de mañana (Home Office por defecto)',
      category: 'chimal',
      tasks: chimal1Tasks,
    },
    {
      id: 'blk-juan',
      timeRange: '1:00 PM – 2:45 PM',
      title: juanAutonomous ? 'Bloque Liberado (Juan en camión)' : 'Ir por Juan a la escuela',
      subtitle: juanAutonomous
        ? 'Juan ya viaja solo — bloque flexible recuperado'
        : 'Ancla fija familiar · conmutable cuando avance Misión Autonomía',
      category: 'juan',
      protectedBlock: !juanAutonomous,
      tasks: juanTasks,
    },
    {
      id: 'blk-comida',
      timeRange: '2:45 PM – 3:30 PM',
      title: 'Comida Rápida (Olla Express)',
      subtitle: 'Meal prep listo para comer bien sin perder tiempo cocinando',
      category: 'comida',
      tasks: comidaTasks,
    },
    {
      id: 'blk-chimal-2',
      timeRange: '3:30 PM – 6:00 PM',
      title: 'Grupo Chimal · Bloque 2 + Micro-aseo',
      subtitle: `Hoy (${DAY_LABELS[dayKey]}): ${aseo.title} · ${aseo.duration}`,
      category: 'chimal',
      tasks: chimal2Tasks,
    },
    {
      id: 'blk-automatika',
      timeRange: '6:00 PM – 7:30 PM',
      title: 'Bloque Sagrado Automatika',
      subtitle: '60–90 min para construir activos y vender (regla 50/50)',
      category: 'automatika',
      protectedBlock: true,
      tasks: automatikaTasks,
    },
    {
      id: 'blk-cena',
      timeRange: '7:30 PM (Límite)',
      title: 'Cena Temprana',
      subtitle: 'Límite saludable para descansar mejor y cuidar racha',
      category: 'comida',
      tasks: cenaTasks,
    },
    {
      id: 'blk-juego',
      timeRange: '8:00 PM – 9:00 PM',
      title: '1 Hora Oficial de Juego / Distracción',
      subtitle: 'Bloque protegido de desconexión real',
      category: 'juego',
      protectedBlock: true,
      tasks: juegoTasks,
    },
    {
      id: 'blk-cierre',
      timeRange: '9:30 PM',
      title: 'Cierre Nocturno (2 min)',
      subtitle: 'Registra cómo te fue y deja listas las 3 prioridades de mañana',
      category: 'cierre',
      tasks: cierreTasks,
    },
  ];
}

export interface ClassificationResult {
  blockId: string;
  blockLabel: string;
  reason: string;
  isMicro?: boolean;
  addToGrocery?: boolean;
}

const KEYWORD_RULES: Array<{
  blockId: string;
  blockLabel: string;
  keywords: string[];
  reason: string;
  isMicro?: boolean;
  addToGrocery?: boolean;
}> = [
  {
    blockId: 'blk-automatika',
    blockLabel: 'Bloque Sagrado Automatika',
    keywords: [
      'automatika',
      'cotiza',
      'cotizador',
      'pos',
      'crm',
      'n8n',
      'ia',
      'demo',
      'pitch',
      'prospecto',
      'cliente',
      'venta',
      'vender',
      'propuesta',
      'landing',
      'web',
      'ecommerce',
      'e-commerce',
      'flujo',
      'whatsapp',
      'seguimiento',
      'factur',
      'cobrar',
      'deploy',
    ],
    reason: 'Palabra clave de negocio/producto',
    isMicro: true,
  },
  {
    blockId: 'blk-chimal-1',
    blockLabel: 'Grupo Chimal · Bloque 1',
    keywords: [
      'chimal',
      'junta',
      'reunion',
      'reunión',
      'correo',
      'mail',
      'oficina',
      'jefe',
      'reporte',
      'excel',
      'nomina',
      'nómina',
      'proveedor',
      'equipo',
      'sprint',
    ],
    reason: 'Trabajo / Grupo Chimal',
  },
  {
    blockId: 'blk-juan',
    blockLabel: 'Juan / Escuela',
    keywords: [
      'juan',
      'escuela',
      'prepa',
      'tarea',
      'camion',
      'camión',
      'ruta',
      'uniforme',
      'colegiatura',
      'maestra',
      'maestro',
      'examen',
    ],
    reason: 'Relacionado con Juan o escuela',
  },
  {
    blockId: 'blk-gym',
    blockLabel: 'Despertar + Gimnasio',
    keywords: [
      'gym',
      'gimnasio',
      'entrena',
      'pecho',
      'espalda',
      'pierna',
      'brazo',
      'hombro',
      'cardio',
      'proteina',
      'proteína',
      'pesas',
      'correr',
    ],
    reason: 'Entrenamiento / Gimnasio',
  },
  {
    blockId: 'blk-comida',
    blockLabel: 'Comida / Olla Express',
    keywords: [
      'super',
      'súper',
      'olla',
      'meal',
      'comida',
      'pollo',
      'pechuga',
      'carne',
      'frijol',
      'arroz',
      'receta',
      'cocinar',
      'comprar',
      'despensa',
      'verdura',
      'huevo',
      'atun',
      'atún',
    ],
    reason: 'Comida / Olla Express / Súper',
    addToGrocery: true,
  },
  {
    blockId: 'blk-chimal-2',
    blockLabel: 'Bloque 2 + Micro-aseo',
    keywords: [
      'limpia',
      'aseo',
      'lavar',
      'ropa',
      'baño',
      'bano',
      'cocina',
      'trastes',
      'estufa',
      'barrer',
      'sacudir',
      'sala',
      'comedor',
      'cuarto',
      'sábanas',
      'sabanas',
      'basura',
      'ordenar',
    ],
    reason: 'Limpieza / Micro-aseo de casa',
    isMicro: true,
  },
  {
    blockId: 'blk-cena',
    blockLabel: 'Cena Temprana',
    keywords: ['cena', 'cenar', 'agua', 'refresco', 'chatarra', 'tostada', 'ensalada', 'atole', 'te', 'té'],
    reason: 'Cena o hábito alimenticio',
  },
  {
    blockId: 'blk-juego',
    blockLabel: '1 Hora Oficial de Juego',
    keywords: ['jugar', 'juego', 'xbox', 'play', 'pc', 'fifa', 'serie', 'pelicula', 'película', 'anime', 'distraccion', 'distracción'],
    reason: 'Ocio / descanso protegido',
  },
];

export function classifyQuickCapture(input: string): ClassificationResult {
  const normalized = input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  for (const rule of KEYWORD_RULES) {
    const matched = rule.keywords.find((kw) => {
      const k = kw.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      return normalized.includes(k);
    });
    if (matched) {
      return {
        blockId: rule.blockId,
        blockLabel: rule.blockLabel,
        reason: `${rule.reason} ("${matched}")`,
        isMicro: rule.isMicro,
        addToGrocery:
          rule.addToGrocery &&
          (normalized.includes('comprar') ||
            normalized.includes('super') ||
            normalized.includes('despensa')),
      };
    }
  }

  return {
    blockId: 'blk-chimal-1',
    blockLabel: 'Grupo Chimal · Bloque 1',
    reason: 'Asignación por defecto (sin palabra clave)',
  };
}
