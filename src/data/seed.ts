import { AppState } from '../types';
import {
  buildDefaultBlocks,
  getCurrentDayKey,
  getTodayISO,
  uid,
} from './defaults';

export function createInitialState(now = new Date()): AppState {
  const todayISO = getTodayISO(now);
  const dayKey = getCurrentDayKey(now);

  return {
    version: 1,
    lastSavedAt: now.toISOString(),
    currentDate: todayISO,
    energy: 'media',
    heavyDayMode: false,
    dayMode: 'home-office',
    juanAutonomous: false,
    activeAseoDayOverride: null,
    priorities: [
      {
        id: 'prio-vida',
        domain: 'vida',
        label: 'Vida / Juan',
        text: 'Gimnasio temprano + sello Cero Chatarra hoy',
        done: false,
      },
      {
        id: 'prio-chimal',
        domain: 'chimal',
        label: 'Grupo Chimal',
        text: 'Sacar entregable clave en el Bloque 1 sin distracciones',
        done: false,
      },
      {
        id: 'prio-automatika',
        domain: 'automatika',
        label: 'Automatika',
        text: 'Dar seguimiento a 2 prospectos calientes en el bloque de las 6:00 PM',
        done: false,
      },
    ],
    blocks: buildDefaultBlocks(dayKey, false),
    nightCloses: [],

    // Motor Automatika
    sellMinutes: 90,
    buildMinutes: 90,
    balanceLogs: [
      {
        id: uid('bal'),
        date: todayISO,
        type: 'vender',
        minutes: 45,
        note: 'Seguimiento por WhatsApp y envío de demo de Cotizador Web',
      },
      {
        id: uid('bal'),
        date: todayISO,
        type: 'construir',
        minutes: 45,
        note: 'Ajustes finales a plantilla de Cotizador Web',
      },
      {
        id: uid('bal'),
        date: todayISO,
        type: 'vender',
        minutes: 45,
        note: 'Llamada de diagnóstico con prospecto de clínica dental',
      },
      {
        id: uid('bal'),
        date: todayISO,
        type: 'construir',
        minutes: 45,
        note: 'Flujo n8n de recordatorio de citas por WhatsApp',
      },
    ],
    products: [
      {
        id: 'prod-cotizador',
        name: 'Cotizador Web',
        description:
          'Cotizador interactivo con cálculo en vivo, envío por WhatsApp y PDF listo para pymes.',
        priceMxn: 6500,
        status: 'listo',
        checklist: { demo: true, precio: true, pitch: true },
        pitchNote:
          'Deja de perder horas armando cotizaciones en Excel: tu cliente calcula y te llega listo a WhatsApp.',
      },
      {
        id: 'prod-pos',
        name: 'POS (Punto de Venta)',
        description:
          'Control de ventas, corte de caja, inventario básico y tickets desde celular o laptop.',
        priceMxn: 9500,
        status: 'en-proceso',
        checklist: { demo: true, precio: true, pitch: false },
        pitchNote:
          'Cobra rápido, evita fugas en caja y revisa tu corte diario desde el celular.',
      },
      {
        id: 'prod-crm',
        name: 'CRM Ligero',
        description:
          'Embudo simple de prospectos, recordatorios de seguimiento y cierre para equipos pequeños.',
        priceMxn: 8000,
        status: 'en-proceso',
        checklist: { demo: false, precio: true, pitch: true },
        pitchNote:
          'Ningún prospecto se queda en visto: ve exactamente quién va en demo, propuesta o cierre.',
      },
      {
        id: 'prod-n8n',
        name: 'Flujos n8n + IA',
        description:
          'Automatizaciones con IA para responder WhatsApp, agendar citas y clasificar leads 24/7.',
        priceMxn: 7500,
        status: 'listo',
        checklist: { demo: true, precio: true, pitch: false },
        pitchNote:
          'Un asistente conectado a tu negocio que atiende, filtra y agenda sin que estés pegado al teléfono.',
      },
      {
        id: 'prod-web',
        name: 'Web / E-commerce',
        description:
          'Landing comercial rápida o tienda en línea lista para vender con WhatsApp o pasarela.',
        priceMxn: 12000,
        status: 'listo',
        checklist: { demo: true, precio: true, pitch: true },
        pitchNote:
          'Presencia profesional rápida, optimizada para celular y enfocada en cerrar mensajes o pedidos.',
      },
    ],
    prospects: [
      {
        id: 'prosp-1',
        name: 'Carlos Méndez',
        business: 'Taller Mecánico El Rayo',
        product: 'Cotizador Web',
        amountMxn: 6500,
        stage: 'propuesta',
        nextStep: 'Confirmar cierre y anticipo del 50%',
        notes: 'Le gustó el envío directo a WhatsApp para presupuestos.',
        createdAt: todayISO,
      },
      {
        id: 'prosp-2',
        name: 'Dra. Sofía Herrera',
        business: 'Dental Sonrisa Norte',
        product: 'Flujos n8n + IA',
        amountMxn: 7500,
        stage: 'demo',
        nextStep: 'Mostrar demo de confirmación automática de citas',
        notes: 'Pierden citas por no alcanzar a confirmar a tiempo.',
        createdAt: todayISO,
      },
      {
        id: 'prosp-3',
        name: 'Laura Gómez',
        business: 'Florería Magnolia',
        product: 'Web / E-commerce',
        amountMxn: 12000,
        stage: 'contacto',
        nextStep: 'Mandar mensaje con ejemplos de catálogo',
        notes: 'Quiere prepararse para temporada alta.',
        createdAt: todayISO,
      },
    ],

    // Vida, Casa y Juan
    gymWeek: [
      {
        day: 'lunes',
        label: 'Lunes',
        shortLabel: 'Lun',
        routine: 'Pecho y tríceps',
        completed: false,
      },
      {
        day: 'martes',
        label: 'Martes',
        shortLabel: 'Mar',
        routine: 'Espalda y bíceps',
        completed: false,
      },
      {
        day: 'miercoles',
        label: 'Miércoles',
        shortLabel: 'Mié',
        routine: 'Pierna y core',
        completed: false,
      },
      {
        day: 'jueves',
        label: 'Jueves',
        shortLabel: 'Jue',
        routine: 'Hombro y brazo',
        completed: false,
      },
      {
        day: 'viernes',
        label: 'Viernes',
        shortLabel: 'Vie',
        routine: 'Full body funcional',
        completed: false,
      },
      {
        day: 'sabado',
        label: 'Sábado',
        shortLabel: 'Sáb',
        routine: 'Cardio y movilidad',
        completed: false,
      },
      {
        day: 'domingo',
        label: 'Domingo',
        shortLabel: 'Dom',
        routine: 'Descanso oficial',
        completed: false,
        isRest: true,
      },
    ],
    zeroJunkDates: [],
    waterGlasses: 3,
    waterGoal: 8,
    autonomyStages: [
      {
        id: 1,
        title: '1. Reconocimiento juntos',
        description: 'Hacer el recorrido de ida y vuelta en camión junto con Juan.',
        criteria: 'Identifica paradas, cruce seguro, tarifa exacta y ruta alterna.',
        completed: false,
      },
      {
        id: 2,
        title: '2. Él guía acompañado',
        description: 'Juan lidera el camino, paga el pasaje y decide dónde bajar contigo detrás.',
        criteria: 'Dos recorridos completos sin dudas ni distracciones con el celular.',
        completed: false,
      },
      {
        id: 3,
        title: '3. Primeros viajes solo con aviso',
        description: 'Viaja solo mandando ubicación/mensaje al salir, al subir y al llegar.',
        criteria: 'Una semana completa de avisos puntuales y confianza mutua.',
        completed: false,
      },
      {
        id: 4,
        title: '4. 100% autónomo',
        description: 'Juan ya domina la ruta a la prepa antes de mitad de año.',
        criteria: 'Al completarse, se libera automáticamente el bloque de 1:00 PM – 2:45 PM.',
        completed: false,
      },
    ],
    recipes: [
      {
        id: 'rec-tinga',
        name: 'Tinga de pollo express',
        timeMinutes: 25,
        portions: 5,
        protein: 'Pollo',
        ingredients: [
          '1 kg de pechuga de pollo',
          '4 jitomates maduros',
          '1 cebolla blanca',
          '2 dientes de ajo',
          'Chipotle en adobo al gusto',
          'Orégano y sal',
        ],
        steps:
          'Pon la pechuga con ajo, media cebolla y sal en olla express 15 min. Licúa jitomate, chipotle y cebolla; deshebra el pollo y cocina 5 min más.',
      },
      {
        id: 'rec-frijoles',
        name: 'Frijoles de la olla (base semanal)',
        timeMinutes: 35,
        portions: 8,
        protein: 'Leguminosa',
        ingredients: [
          '500 g de frijol pinto o peruano',
          '1/2 cebolla',
          '2 dientes de ajo',
          '1 rama de epazote',
          'Sal de grano',
        ],
        steps:
          'Enjuaga y remoja si hay tiempo. Olla express con 2 L de agua, cebolla, ajo y epazote por 30 min; agrega sal al final.',
      },
      {
        id: 'rec-res',
        name: 'Carne deshebrada con verduras',
        timeMinutes: 40,
        portions: 6,
        protein: 'Res',
        ingredients: [
          '1 kg de falda o chamberete de res',
          '3 zanahorias',
          '2 papas',
          '2 calabazas',
          '1 cebolla y laurel',
        ],
        steps:
          'Cuece la carne en olla express 30 min con cebolla, ajo y laurel. Deshebra y sirve con verduras al vapor o salteadas.',
      },
      {
        id: 'rec-picadillo',
        name: 'Picadillo rápido en olla express',
        timeMinutes: 20,
        portions: 5,
        protein: 'Res molida',
        ingredients: [
          '750 g de carne molida magra',
          '3 jitomates',
          '2 zanahorias en cubos',
          '2 papas en cubos',
          '1 taza de chícharos',
        ],
        steps:
          'Sofríe la carne en la misma olla sin tapa, agrega jitomate licuado, papas, zanahoria y chícharos. Cierra 8 min a presión.',
      },
    ],
    groceries: [
      { id: uid('g'), name: '1 kg pechuga de pollo', category: 'proteina', checked: false },
      { id: uid('g'), name: '750 g carne molida magra', category: 'proteina', checked: false },
      { id: uid('g'), name: '1 kg jitomate', category: 'verdura', checked: false },
      { id: uid('g'), name: 'Cebolla blanca y ajo', category: 'verdura', checked: false },
      { id: uid('g'), name: 'Garrafón / agua natural', category: 'despensa', checked: false },
      { id: uid('g'), name: 'Cloro y limpiador multiusos', category: 'limpieza', checked: false },
    ],
    notes: [
      {
        id: uid('n'),
        scope: 'juan',
        text: 'Practicar cuánto cambio exacto lleva para el camión y guardar saldo de emergencia en mochila.',
        createdAt: todayISO,
      },
      {
        id: uid('n'),
        scope: 'casa',
        text: 'Mantener libre la barra de la cocina antes de dormir facilita muchísimo arrancar el lunes.',
        createdAt: todayISO,
      },
    ],

    // Independencia
    privacyHidden: false,
    milestones: [
      {
        id: 'ms-extra',
        title: 'Ingreso extra constante',
        subtitle: 'Primer colchón mensual recurrente fuera de nómina',
        targetMxn: 10000,
      },
      {
        id: 'ms-basicos',
        title: 'Gastos básicos cubiertos',
        subtitle: 'Renta/casa, comida, servicios y escuela de Juan cubiertos',
        targetMxn: 25000,
      },
      {
        id: 'ms-sueldo',
        title: 'Sueldo reemplazado',
        subtitle: 'Punto de salida tranquila de Grupo Chimal',
        targetMxn: 40000,
      },
    ],
    monthlyGoalOverride: null,
    emergencyCurrentMxn: 18500,
    emergencyTargetMxn: 120000,
    incomes: [
      {
        id: uid('inc'),
        date: todayISO,
        source: 'Mantenimiento web mensual',
        category: 'automatika',
        amountMxn: 3500,
        note: 'Iguala activa de cliente pyme',
      },
    ],
  };
}
