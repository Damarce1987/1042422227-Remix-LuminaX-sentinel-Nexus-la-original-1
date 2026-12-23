import { YACIMIENTOS_COLOMBIA_DATA, YacimientoColombia } from '../data/colombiaYacimientos';

export interface EquationModel {
  id: string;
  disciplina: string;
  nombre: string;
  formulaLaTeX: string;
  formulaExcel: string;
  formulaTexto: string;
  variables: string;
  constantes: string;
  yacimientosAplicacion: string;
  descripcionFisica: string;
  relevanciaCientifica: string;
}

export const ECUACIONES_CIENTIFICAS_COLOMBIA: EquationModel[] = [
  {
    id: 'EQ-01',
    disciplina: 'Geocronología Isotópica y Decaimiento Radiactivo',
    nombre: 'Ley Fundamental de Desintegración Radiactiva y Datación U-Pb / K-Ar / Ar-Ar',
    formulaLaTeX: 'N(t) = N_0 \\cdot e^{-\\lambda t} \\implies t = \\frac{1}{\\lambda} \\cdot \\ln\\left(1 + \\frac{D}{P}\\right)',
    formulaExcel: '=(1/LAMBDA)*LN(1 + (D_HIJOS / P_PADRES))',
    formulaTexto: 'N(t) = N₀ · e^(-λ · t) ⇒ t = (1 / λ) · ln(1 + D / P)',
    variables: 'N₀ = Átomos inestables iniciales; N(t) = Átomos remanentes al tiempo t; D = Isótopos hijos radiogénicos (e.g. 206Pb, 40Ar); P = Isótopos padres remanentes (e.g. 238U, 40K); t = Tiempo transcurrido (años)',
    constantes: 'λ_238U = 1.55125 × 10^-10 año^-1 (t1/2 = 4.468 Ga); λ_40K = 5.543 × 10^-10 año^-1 (t1/2 = 1.25 Ga); λ_14C = 1.2097 × 10^-4 año^-1 (t1/2 = 5,730 años)',
    yacimientosAplicacion: 'Cratón de Guainía-Mitú (1.750 Ma, U-Pb en zircones), Batolito de Segovia (155 Ma), Batolito de Norosí (140 Ma), Pórfidos de Buriticá (7.4 Ma), Marmato (5.6 Ma), California-Vetas (10.9 Ma)',
    descripcionFisica: 'Cuantifica la tasa exponencial constante e inmutable de desintegración nuclear espontánea en minerales silicatados y accesorios ígneos/metamórficos.',
    relevanciaCientifica: 'Permite fechar la formación de la corteza continental más antigua de Colombia y los pulsos magmáticos que dieron origen a los pórfidos auríferos y esmeraldíferos.'
  },
  {
    id: 'EQ-02',
    disciplina: 'Paleotermometría Isotópica y Geoquímica de Carbonatos',
    nombre: 'Ecuación Paleotermal de Epstein, Buchsbaum, Lowenstam & Mayeda (δ¹⁸O)',
    formulaLaTeX: 'T(^{\\circ}\\text{C}) = 16.9 - 4.2 \\cdot (\\delta^{18}\\text{O}_{\\text{calcita}} - \\delta^{18}\\text{O}_{\\text{agua}}) + 0.13 \\cdot (\\delta^{18}\\text{O}_{\\text{calcita}} - \\delta^{18}\\text{O}_{\\text{agua}})^2',
    formulaExcel: '=16.9 - 4.2*(d18O_calcita - d18O_agua) + 0.13*(d18O_calcita - d18O_agua)^2',
    formulaTexto: 'T(°C) = 16.9 - 4.2 · (δ¹⁸O_calcita - δ¹⁸O_agua) + 0.13 · (δ¹⁸O_calcita - δ¹⁸O_agua)²',
    variables: 'T = Temperatura paleomarina del agua en °C; δ¹⁸O_calcita = Fraccionamiento isotópico medido en la concha fosilizada (‰ PDB); δ¹⁸O_agua = Composición isotópica estimada del agua de mar cretácica (‰ SMOW, ~ -1.0‰ en mundos sin hielo)',
    constantes: 'Constante empírica base = 16.9 °C; Coeficiente lineal = -4.2 °C/‰; Coeficiente cuadrático = 0.13 °C/‰²',
    yacimientosAplicacion: 'Yacimiento Fosilífero de Villa de Leyva y Sáchica (Amonitas y Pliosaurios, Aptiano-Albiano 125 Ma), Calizas de Zapatoca (130 Ma), Formación La Luna en el VMM (90 Ma)',
    descripcionFisica: 'El fraccionamiento termodinámico entre 18O y 16O al precipitar CaCO3 es inversamente proporcional a la temperatura del agua marina.',
    relevanciaCientifica: 'Evidencia que el mar epicontinental que cubría el centro de Colombia durante el Cretácico oscilaba entre 24.5 °C y 28.5 °C, confirmando el efecto invernadero mesozoico.'
  },
  {
    id: 'EQ-03',
    disciplina: 'Geodinámica y Cinemática de Placas Tectónicas',
    nombre: 'Vector de Convergencia y Subducción de la Placa de Nazca bajo el Bloque Norandino',
    formulaLaTeX: '\\vec{v}_{\\text{rel}} = \\vec{\\omega}_{\\text{Euler}} \\times \\vec{r}_{\\text{punto}} \\quad \\implies \\quad |\\vec{v}| \\approx 54 - 65 \\text{ mm/año} \\quad (\\text{Azimut N78}^{\\circ}\\text{E})',
    formulaExcel: '=V_ANGULAR * RADIO_TERRESTRE * SEN(LATITUD_EULER)',
    formulaTexto: 'v_rel = ω × r ≈ 54 a 65 mm/año (Azimut N78°E a N82°E)',
    variables: 'v_rel = Velocidad relativa de convergencia de placas; ω = Vector polo de rotación de Euler (Nazca - Suramérica); r = Vector de posición geodésica del yacimiento sobre el elipsoide WGS84',
    constantes: 'Polo de Euler Nazca-Suramérica: Lat 55.6°N, Long 90.1°W, Tasa de rotación angular = 0.72°/Ma; Radio medio de la Tierra R = 6,371 km',
    yacimientosAplicacion: 'Depósito de Pórfido de Oro de La Colosa (Cajamarca, Tolima), Yacimiento Subterráneo de Buriticá (Antioquia), Cinturón Esmeraldífero Oriental y Occidental de Boyacá',
    descripcionFisica: 'La subducción de ángulo bajo (flat-slab) de la Placa de Nazca transmite esfuerzos compresivos transpresionales que deforman la corteza y canalizan fluidos hidrotermales mineralizantes.',
    relevanciaCientifica: 'Explica el levantamiento diferencial de las Cordilleras Occidental, Central y Oriental de Colombia y la trampa tectónica que albergó las esmeraldas y pórfidos auríferos.'
  },
  {
    id: 'EQ-04',
    disciplina: 'Geoquímica Orgánica del Petróleo y Carbón (Pirólisis Rock-Eval)',
    nombre: 'Índice de Hidrógeno (IH), Potencial Generador y Madurez Térmica',
    formulaLaTeX: 'IH = \\left( \\frac{S_2}{COT} \\right) \\times 100 \\quad [\\text{mg HC / g COT}], \\quad IP = \\frac{S_1}{S_1 + S_2}',
    formulaExcel: '=(S2 / COT) * 100',
    formulaTexto: 'IH = (S2 / COT) · 100 [mg HC / g COT]; IP = S1 / (S1 + S2) [Índice de Producción]',
    variables: 'COT = Carbono Orgánico Total (% en peso de la roca); S1 = Hidrocarburos libres preexistentes desorbidos a 300°C (mg HC/g roca); S2 = Hidrocarburos craqueados térmicamente a partir del kerógeno a 300-650°C (mg HC/g roca)',
    constantes: 'Kerógeno Tipo I (Lacolustre): IH > 600; Kerógeno Tipo II (Marino Algal - Fm. La Luna): IH = 300-600; Kerógeno Tipo III (Continental - Cerrejón/La Jagua): IH = 50-200; Tmax ventana de petróleo = 435°C - 465°C',
    yacimientosAplicacion: 'Cuenca del Valle Medio del Magdalena (Formación La Luna, Turoniano-Coniaciano 90 Ma), Cuenca Carbonífera de Cerrejón (La Guajira 58 Ma), Cuenca de La Jagua-El Paso (Cesar 55 Ma)',
    descripcionFisica: 'Mide la cantidad de hidrógeno disponible en la materia orgánica fósil para convertirse en hidrocarburos líquidos o gaseosos bajo enterramiento sedimentario y gradiente geotérmico.',
    relevanciaCientifica: 'Confirma que la Formación La Luna en Colombia es una de las rocas generadoras marinas más ricas del planeta (COT > 4-11%, IH > 500 mg HC/g COT).'
  },
  {
    id: 'EQ-05',
    disciplina: 'Cristalografía de Rayos X y Nanoestructuras de Gemas',
    nombre: 'Ecuación de Scherrer para el Tamaño de Cristalito y Difracción de Bragg',
    formulaLaTeX: 'n\\lambda = 2d\\sin\\theta \\quad \\land \\quad \\tau = \\frac{K \\cdot \\lambda}{\\beta \\cdot \\cos\\theta}',
    formulaExcel: '=(K * LAMBDA_RX) / (BETA_RAD * COS(THETA_RAD))',
    formulaTexto: 'n·λ = 2·d·sin(θ)  y  τ = (K · λ) / (β · cos(θ))',
    variables: 'd = Espaciamiento interplanar reticular en el berilo / esmeralda (Å); θ = Ángulo de difracción de Bragg (grados/radianes); τ = Tamaño medio del dominio cristalino ordenado (nm); β = Ancho a la mitad de la altura máxima (FWHM en radianes); K = Factor de forma adimensional (~0.94 para cristales hexagonales)',
    constantes: 'λ_Cu-Kα = 0.15418 nm (Longitud de onda de radiación de rayos X); K = 0.94',
    yacimientosAplicacion: 'Esmeraldas de Muzo y Coscuez (Boyacá, 35 Ma), Esmeraldas Trapiche de Gachalá y Chivor (65 Ma), Zircones metamórficos del Cratón de Mitú (1.750 Ma)',
    descripcionFisica: 'La interferencia constructiva de ondas electromagnéticas sobre la red hexagonal del berilo (Be3Al2(SiO3)6) permite identificar la pureza cristalina y las sustituciones isomórficas de Cr³⁺ y V³⁺.',
    relevanciaCientifica: 'Diferencia a nivel atómico y espectroscópico las esmeraldas hidrotermales sedimentarias colombianas de cualquier otra gema magmática del mundo.'
  },
  {
    id: 'EQ-06',
    disciplina: 'Geofísica Planetaria y Resonancia Electromagnética',
    nombre: 'Frecuencia Fundamental de Resonancia Schumann y Cavidad Ionosférica (Coherencia Gaia)',
    formulaLaTeX: 'f_n = \\frac{c}{2\\pi a} \\sqrt{n(n + 1)} \\quad [\\text{Hz}], \\quad f_1 \\approx 7.83 \\text{ Hz}, \\quad f_{\\text{armónicos}} \\in \\{14.3, 20.8, 27.3, 33.8\\}',
    formulaExcel: '=(VEL_LUZ / (2 * PI() * RADIO_TIERRA)) * SQRT(N * (N + 1))',
    formulaTexto: 'fn = (c / (2·π·a)) · √(n·(n + 1))  [Hz]',
    variables: 'fn = Frecuencia del n-ésimo modo transversal electromagnético de la cavidad Tierra-Ionosfera; c = Velocidad de propagación de la luz en el vacío; a = Radio medio terrestre (6,371,000 m); n = Modo armónico resonante (1, 2, 3...)',
    constantes: 'c = 299,792,458 m/s; a = 6.371 × 10^6 m; π = 3.14159265359; Frecuencia Solfeggio de calibración armónica = 432 Hz / 528 Hz',
    yacimientosAplicacion: 'Sincronización global con EarthViewer y calibración espectral de basamentos cratónicos antiguos (Mitú-Guainía, Cerros de Mavecure).',
    descripcionFisica: 'Ondas estacionarias electromagnéticas globales excitadas por las descargas eléctricas de tormentas en la guía de onda formada entre la superficie terrestre conductora y la ionosfera.',
    relevanciaCientifica: 'Proporciona una escala de frecuencia armónica física que vincula los ritmos biogeoquímicos planetarios con la estabilidad cortical a través de los eones geológicos.'
  }
];

// Helper: Escape CSV string fields
function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '""';
  const str = String(value).replace(/"/g, '""');
  return `"${str}"`;
}

// Download CSV file to client with UTF-8 BOM
export function downloadCsvFile(csvContent: string, filename: string): void {
  // UTF-8 BOM so Excel opens accents and symbols (δ, λ, °, ‰, ², etc.) correctly
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// 1. Generate CSV for Yacimientos Colombia
export function exportYacimientosToCsv(yacimientos: YacimientoColombia[] = YACIMIENTOS_COLOMBIA_DATA): string {
  const headers = [
    'ID Registro',
    'Nombre del Yacimiento',
    'Categoria',
    'Etiqueta Categoria',
    'Departamento',
    'Municipio',
    'Latitud (WGS84)',
    'Longitud (WGS84)',
    'Altitud (msnm)',
    'Era Geologica',
    'Periodo / Epoca',
    'Millones de Anos (Ma)',
    'Formacion Geologica',
    'Tipo de Roca',
    'Descripcion Cientifica',
    'Hallazgos Clave (Fosiles / Minerales)',
    'Relevancia Geoclimatica',
    'Metodo de Datacion',
    'Estado de Conservacion',
    'Coherencia Gaia (Hz)',
    'O2 Estimado (%)',
    'CO2 Estimado (ppm)',
    'Temperatura Estimada (°C)',
    'Mineral Predominante'
  ];

  const rows = yacimientos.map((y) => [
    escapeCsvCell(y.id),
    escapeCsvCell(y.nombre),
    escapeCsvCell(y.categoria),
    escapeCsvCell(y.categoriaLabel),
    escapeCsvCell(y.departamento),
    escapeCsvCell(y.municipio),
    escapeCsvCell(y.lat),
    escapeCsvCell(y.lng),
    escapeCsvCell(y.altitudMsnm),
    escapeCsvCell(y.eraGeologica),
    escapeCsvCell(y.periodoEpoca),
    escapeCsvCell(y.mya),
    escapeCsvCell(y.formacionGeologica),
    escapeCsvCell(y.tipoRoca),
    escapeCsvCell(y.descripcionCientifica),
    escapeCsvCell(y.hallazgosClave.join('; ')),
    escapeCsvCell(y.relevanciaGeoclimatica),
    escapeCsvCell(y.metodoDatacion),
    escapeCsvCell(y.estadoConservacion),
    escapeCsvCell(y.coherenciaGaiaFreq),
    escapeCsvCell(y.indicadoresQuimicos.o2Estimado),
    escapeCsvCell(y.indicadoresQuimicos.co2Estimado),
    escapeCsvCell(y.indicadoresQuimicos.temperaturaEstimadaC),
    escapeCsvCell(y.indicadoresQuimicos.mineralPredominante)
  ]);

  return [headers.map(escapeCsvCell).join(','), ...rows.map(r => r.join(','))].join('\r\n');
}

// 2. Generate CSV for Scientific Equations & Mathematical Models
export function exportEquationsToCsv(equations: EquationModel[] = ECUACIONES_CIENTIFICAS_COLOMBIA): string {
  const headers = [
    'Codigo Ecuacion',
    'Disciplina Cientifica',
    'Nombre del Modelo Matematico',
    'Formula Estandar (Texto)',
    'Formula LaTeX Formal',
    'Formula Computacional (Formato Hoja de Calculo / Excel)',
    'Definicion de Variables',
    'Constantes Fisico-Quimicas',
    'Yacimientos Colombianos de Aplicacion Directa',
    'Fundamento Fisico / Termodinamico',
    'Relevancia Cientifica y Geocronologica'
  ];

  const rows = equations.map((eq) => [
    escapeCsvCell(eq.id),
    escapeCsvCell(eq.disciplina),
    escapeCsvCell(eq.nombre),
    escapeCsvCell(eq.formulaTexto),
    escapeCsvCell(eq.formulaLaTeX),
    escapeCsvCell(eq.formulaExcel),
    escapeCsvCell(eq.variables),
    escapeCsvCell(eq.constantes),
    escapeCsvCell(eq.yacimientosAplicacion),
    escapeCsvCell(eq.descripcionFisica),
    escapeCsvCell(eq.relevanciaCientifica)
  ]);

  return [headers.map(escapeCsvCell).join(','), ...rows.map(r => r.join(','))].join('\r\n');
}

// 3. Generate CSV for Paleoclimate Timeline (4500 Ma to Present)
export function exportTimelineToCsv(timeline: any[]): string {
  const headers = [
    'Millones de Anos (Ma)',
    'Nombre de la Epoca',
    'Era Geologica',
    'Oxigeno Atmosferico (%)',
    'CO2 Atmosferico (ppm)',
    'Temperatura Media Global (°C)',
    'Duracion del Dia (Horas)',
    'Luminosidad Solar (%)',
    'Descripcion Tectonica y Continental',
    'Biota / Vida Activa Registrada',
    'Extension Glaciar (0-1)',
    'Actividad Volcanica (0-1)'
  ];

  const rows = timeline.map((ep) => [
    escapeCsvCell(ep.mya),
    escapeCsvCell(ep.name),
    escapeCsvCell(ep.era),
    escapeCsvCell(ep.o2Percent),
    escapeCsvCell(ep.co2Ppm),
    escapeCsvCell(ep.temperatureC),
    escapeCsvCell(ep.dayLengthHours),
    escapeCsvCell(ep.luminosityPercent),
    escapeCsvCell(ep.continentsDescription),
    escapeCsvCell(ep.activeLife),
    escapeCsvCell(ep.glacierExtents),
    escapeCsvCell(ep.volcanicActivity)
  ]);

  return [headers.map(escapeCsvCell).join(','), ...rows.map(r => r.join(','))].join('\r\n');
}

// 4. Generate CSV for Field Research Notes / Ledger
export function exportNotesToCsv(notes: any[]): string {
  const headers = [
    'ID Registro',
    'Millones de Anos (Ma)',
    'Yacimiento / Epoca Geologica',
    'Investigador',
    'Frecuencia Gaia (Hz)',
    'Timestamp (Fecha y Hora)',
    'Hash Criptografico Inmutable',
    'Contenido de la Nota Cientifica'
  ];

  const rows = notes.map((n) => [
    escapeCsvCell(n.id),
    escapeCsvCell(n.mya),
    escapeCsvCell(n.epochName),
    escapeCsvCell(n.researcher),
    escapeCsvCell(n.vibrationalFreq),
    escapeCsvCell(n.timestamp),
    escapeCsvCell(n.txHash),
    escapeCsvCell(n.note)
  ]);

  return [headers.map(escapeCsvCell).join(','), ...rows.map(r => r.join(','))].join('\r\n');
}

// 5. Trigger High-Fidelity Printable PDF View via Browser Print Dialog
export function triggerPrintablePdf(): void {
  window.print();
}
