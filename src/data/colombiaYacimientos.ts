export interface YacimientoColombia {
  id: string;
  nombre: string;
  categoria: 'paleontologico' | 'mineral_gemas' | 'metalico' | 'energetico' | 'craton_precambrico';
  categoriaLabel: string;
  departamento: string;
  municipio: string;
  lat: number;
  lng: number;
  altitudMsnm: number;
  eraGeologica: string;
  periodoEpoca: string;
  mya: number; // Millones de años
  formacionGeologica: string;
  tipoRoca: string;
  descripcionCientifica: string;
  hallazgosClave: string[];
  relevanciaGeoclimatica: string;
  metodoDatacion: string;
  estadoConservacion: 'Patrimonio Protegido' | 'Explotación Activa' | 'En Investigación' | 'Reserva Geológica';
  coherenciaGaiaFreq: number; // Hz resonancia
  indicadoresQuimicos: {
    o2Estimado: number;
    co2Estimado: number;
    temperaturaEstimadaC: number;
    mineralPredominante: string;
  };
}

export const YACIMIENTOS_COLOMBIA_DATA: YacimientoColombia[] = [
  {
    id: 'COL-PAL-01',
    nombre: 'Yacimiento Fosilífero de Villa de Leyva y Sáchica',
    categoria: 'paleontologico',
    categoriaLabel: 'Paleontológico Marino',
    departamento: 'Boyacá',
    municipio: 'Villa de Leyva / Sáchica / Sutamarchán',
    lat: 5.6328,
    lng: -73.5269,
    altitudMsnm: 2146,
    eraGeologica: 'Mesozoico',
    periodoEpoca: 'Cretácico Inferior (Aptiano - Albiano)',
    mya: 125,
    formacionGeologica: 'Formación Paja (Miembros Arcillolitas Abigarradas y Nivel de Amonitas)',
    tipoRoca: 'Lutitas negras marinas, calizas bituminosas y concreciones calcáreas',
    descripcionCientifica: 'Antiguo mar epicontinental tropical somero de aguas cálidas y alta productividad biológica que cubría el centro de Colombia. Uno de los reservorios de reptiles marinos mesozoicos más importantes del hemisferio occidental.',
    hallazgosClave: [
      'Monquirasaurus boyacensis (El Fósil) - Pliosaurio gigante de 10 metros',
      'Sachicasaurus vitae - Pliosaurio carnívoro ápice',
      'Kyhytysuka sachicarum - Ictiosaurio de dientes cortantes',
      'Desmatochelys padillai - Tortuga marina fósil más antigua registrada (~120 Ma)',
      'Crioceratites, Pseudohaploceras y amonitas gigantes heteromorfas'
    ],
    relevanciaGeoclimatica: 'Evidencia de mares interiores cálidos con ciclos anóxicos globales (OAE1a) durante el apogeo del efecto invernadero cretácico.',
    metodoDatacion: 'Bioestratigrafía de amonitas y nanofósiles calcáreos combinada con isótopos de estroncio (87Sr/86Sr)',
    estadoConservacion: 'Patrimonio Protegido',
    coherenciaGaiaFreq: 528,
    indicadoresQuimicos: {
      o2Estimado: 24.5,
      co2Estimado: 1400,
      temperaturaEstimadaC: 25.8,
      mineralPredominante: 'Carbonato de calcio (CaCO3), pirita framboidal, yeso'
    }
  },
  {
    id: 'COL-PAL-02',
    nombre: 'Desierto de La Tatacoa y Fauna de La Venta',
    categoria: 'paleontologico',
    categoriaLabel: 'Paleontológico Continental',
    departamento: 'Huila',
    municipio: 'Villavieja / Neiva',
    lat: 3.2325,
    lng: -75.1661,
    altitudMsnm: 440,
    eraGeologica: 'Cenozoico',
    periodoEpoca: 'Mioceno Medio (Piso Laventense)',
    mya: 13.5,
    formacionGeologica: 'Grupo Honda (Formaciones La Victoria y Villavieja)',
    tipoRoca: 'Limos arcillosos abigarrados, areniscas fluviales y paleosuelos rojizos',
    descripcionCientifica: 'En el Mioceno, La Tatacoa no era un desierto sino una exuberante selva tropical lluviosa y sistema de llanuras de inundación fluvial previo al levantamiento de la Cordillera Oriental.',
    hallazgosClave: [
      'Stupendemys geographicus - Tortuga de agua dulce gigante (carapacho >3.2 m)',
      'Purussaurus neivensis y Gryposuchus colombianus - Caimanes y gaviales gigantes',
      'Stirtonia tatacoensis y Cebupithecia sarmientoi - Primates fósiles del Nuevo Mundo',
      'Granastrapotherium snorki y Astrapotheriidae - Mamíferos ungulados extintos sudamericanos',
      'Peces pulmonados (Lepidosiren paradoxa fósil) y bagres gigantes'
    ],
    relevanciaGeoclimatica: 'Registro del Óptimo Climático del Mioceno Medio (MMCO), clave para entender la evolución de la Amazonía y del proto-río Magdalena.',
    metodoDatacion: 'Magnetoestratigrafía y datación radiométrica 40Ar/39Ar en tobas volcánicas interestratificadas',
    estadoConservacion: 'Patrimonio Protegido',
    coherenciaGaiaFreq: 432,
    indicadoresQuimicos: {
      o2Estimado: 21.0,
      co2Estimado: 500,
      temperaturaEstimadaC: 28.5,
      mineralPredominante: 'Esmectitas, caolinita, óxidos de hierro (hematita/goethita)'
    }
  },
  {
    id: 'COL-PAL-03',
    nombre: 'Yacimiento Paleoceno de Cerrejón',
    categoria: 'paleontologico',
    categoriaLabel: 'Paleo-bosque Tropical & Fósiles',
    departamento: 'La Guajira',
    municipio: 'Barrancas / Albania',
    lat: 11.0872,
    lng: -72.6025,
    altitudMsnm: 160,
    eraGeologica: 'Cenozoico',
    periodoEpoca: 'Paleoceno Superior - Eoceno Temprano',
    mya: 58,
    formacionGeologica: 'Formación Cerrejón (secuencias lagunares y estuarinas costeras)',
    tipoRoca: 'Mantones de carbón bituminoso interestratificados con lutitas grises y areniscas finas',
    descripcionCientifica: 'El bosque lluvioso tropical neotropical más antiguo conocido tras la extinción K-Pg. Reveló que los ecosistemas ecuatoriales prosperaron bajo temperaturas hipertermales.',
    hallazgosClave: [
      'Titanoboa cerrejonensis - La serpiente más grande que haya existido (13-14 metros, 1.1 toneladas)',
      'Carbonemys cofrinii - Tortuga gigante carnívora con mandíbulas de trituración',
      'Cerrejonisuchus improcerus y Acherontisuchus guajiraensis - Dyrosáuridos marinos adaptados a ríos',
      'Inmensa flora fósil de leguminosas, palmas y aráceas que fundaron la Amazonía moderna'
    ],
    relevanciaGeoclimatica: 'Punto de calibración termoclimática global: demostró que la temperatura ecuatorial rondaba los 32-34 °C durante el Máximo Térmico del Paleoceno-Eoceno (PETM).',
    metodoDatacion: 'Palinología (polen fósil) de alta resolución y bioestratigrafía de foraminíferos',
    estadoConservacion: 'Reserva Geológica',
    coherenciaGaiaFreq: 396,
    indicadoresQuimicos: {
      o2Estimado: 21.5,
      co2Estimado: 1100,
      temperaturaEstimadaC: 33.0,
      mineralPredominante: 'Macerale vitrinita, pirita singenética, cuarzo autigénico'
    }
  },
  {
    id: 'COL-MIN-01',
    nombre: 'Cinturón Esmeraldífero Oriental (Chivor - Gachalá - Ubalá)',
    categoria: 'mineral_gemas',
    categoriaLabel: 'Gemas Hidrotermales Únicas',
    departamento: 'Boyacá / Cundinamarca',
    municipio: 'Chivor / Santa María / Gachalá',
    lat: 4.8872,
    lng: -73.3644,
    altitudMsnm: 1850,
    eraGeologica: 'Mesozoico / Cenozoico',
    periodoEpoca: 'Cretácico Tardío - Paleógeno (mineralización hidrotermal 65 Ma)',
    mya: 65,
    formacionGeologica: 'Formación Guavio, Lutitas de Macanal y Fm. Las Juntas',
    tipoRoca: 'Lutitas negras carbonosas, brechas tectónicas hidrotermales y vetas de calcita-albita-pirita',
    descripcionCientifica: 'Únicas en el mundo: a diferencia de las esmeraldas magmáticas globales ligadas a pegmatitas, las esmeraldas colombianas se originaron por circulación hidrotermal sedimentaria a temperaturas entre 290°C y 360°C.',
    hallazgosClave: [
      'Esmeraldas verde azuladas de alta pureza cristalina',
      'Inclusiones trifásicas diagnósticas (líquido salino + burbuja de CO2 + cristal cúbico de halita)',
      'Cristales asociados de euclasa, pirita octaédrica y calcita'
    ],
    relevanciaGeoclimatica: 'Registro de fluidos de cuenca hipersalinos expulsados durante la compresión orogénica de la Cordillera Oriental.',
    metodoDatacion: '40Ar/39Ar en fuchsite y berilo, y U-Pb en rutilos y calcitas hidrotermales',
    estadoConservacion: 'Explotación Activa',
    coherenciaGaiaFreq: 528,
    indicadoresQuimicos: {
      o2Estimado: 21.0,
      co2Estimado: 850,
      temperaturaEstimadaC: 18.0,
      mineralPredominante: 'Berilo con trazas de Cr3+ y V3+ (Be3Al2(SiO3)6), albita, dolomita'
    }
  },
  {
    id: 'COL-MIN-02',
    nombre: 'Cinturón Esmeraldífero Occidental (Muzo - Coscuez - Peñas Blancas)',
    categoria: 'mineral_gemas',
    categoriaLabel: 'Gemas Hidrotermales Únicas',
    departamento: 'Boyacá',
    municipio: 'Muzo / San Pablo de Borbur / Otanche / Quípama',
    lat: 5.5342,
    lng: -74.1086,
    altitudMsnm: 815,
    eraGeologica: 'Cenozoico',
    periodoEpoca: 'Eoceno - Oligoceno (mineralización hidrotermal 32-38 Ma)',
    mya: 35,
    formacionGeologica: 'Formación Rosablanca, Paja y Muzo (Grupo Villeta)',
    tipoRoca: 'Lutitas calcáreas negras fosilíferas intensamente replegadas y brechadas',
    descripcionCientifica: 'Famosas por producir las esmeraldas "gota de aceite" y las raras esmeraldas "trapiche" con patrón estrellado de seis brazos de inclusiones carbonosas.',
    hallazgosClave: [
      'Esmeralda Fura (11.000 quilates) y Esmeralda Tena (2.000 quilates)',
      'Esmeraldas Trapiche de simetría hexagonal fija',
      'Parisita-(Ce) (fluoro-carbonato de tierras raras cerio-lantano) descubierta aquí'
    ],
    relevanciaGeoclimatica: 'Tectónica de escape y descompresión de sal evaporítica cretácica en el antepaís andino.',
    metodoDatacion: 'Datación 40Ar/39Ar en micas de alteración hidrotermal y Re-Os en piritas singenéticas',
    estadoConservacion: 'Explotación Activa',
    coherenciaGaiaFreq: 528,
    indicadoresQuimicos: {
      o2Estimado: 21.0,
      co2Estimado: 600,
      temperaturaEstimadaC: 22.0,
      mineralPredominante: 'Berilo variedad esmeralda rica en vanadio/cromo, calcita, fluorita, parisita'
    }
  },
  {
    id: 'COL-CRA-01',
    nombre: 'Escudo Guayanés Colombiano y Cratón de Guainía-Mitú',
    categoria: 'craton_precambrico',
    categoriaLabel: 'Corteza Precámbrica Antigua',
    departamento: 'Vaupés / Guainía / Vichada',
    municipio: 'Mitú / Inírida / Puerto Carreño',
    lat: 1.2583,
    lng: -70.2333,
    altitudMsnm: 200,
    eraGeologica: 'Proterozoico',
    periodoEpoca: 'Paleoproterozoico a Mesoproterozoico',
    mya: 1750,
    formacionGeologica: 'Complejo Mitú, Formación Roraima y Granito de Parguaza',
    tipoRoca: 'Gneises bandeados, granulitas cuarzo-feldespáticas, migmatitas y granitos rapakivi',
    descripcionCientifica: 'Las rocas más antiguas y estables del territorio colombiano. Constituyen el basamento cristalino autóctono sudamericano sobre el que colisionaron los terrenos alóctonos andinos.',
    hallazgosClave: [
      'Tepuyes e inselbergs monolíticos (Cerros de Mavecure)',
      'Zircones detríticos metamórficos con edades de hasta 2.200 Ma',
      'Potencial metalogenético de coltan (columbita-tantalita) y elementos de tierras raras (REE)',
      'Registro del ensamble del supercontinente Columbia (Nuna)'
    ],
    relevanciaGeoclimatica: 'Testigo del período posterior a la Gran Oxidación (GOE) y la estabilización de la corteza continental ecuatorial.',
    metodoDatacion: 'Geocronología U-Pb (LA-ICP-MS y SHRIMP) en zircones magmáticos y metamórficos',
    estadoConservacion: 'Reserva Geológica',
    coherenciaGaiaFreq: 432,
    indicadoresQuimicos: {
      o2Estimado: 2.0,
      co2Estimado: 9000,
      temperaturaEstimadaC: 22.0,
      mineralPredominante: 'Cuarzo, microclino, biotita, granate almandino, monacita'
    }
  },
  {
    id: 'COL-MET-01',
    nombre: 'Distrito Aurífero de Segovia - Remedios',
    categoria: 'metalico',
    categoriaLabel: 'Yacimiento Metálico Orogénico',
    departamento: 'Antioquia',
    municipio: 'Segovia / Remedios',
    lat: 7.0811,
    lng: -74.7003,
    altitudMsnm: 730,
    eraGeologica: 'Mesozoico',
    periodoEpoca: 'Jurásico Superior - Cretácico',
    mya: 155,
    formacionGeologica: 'Batolito de Segovia y Formación Cajamarca',
    tipoRoca: 'Dioritas, granodioritas y vetas de cuarzo mesotermal sulfuroso',
    descripcionCientifica: 'Uno de los distritos de oro orogénico de más alto tenor y más larga historia minera continua en América del Sur (>150 años de explotación tecnificada con leyes superiores a 12 g/t Au).',
    hallazgosClave: [
      'Vetas El Silencio, Providencia y Sandra K con sulfuros masivos auríferos',
      'Electrum (aleación natural Au-Ag) y teluros de oro',
      'Asociación con pirita, galena, esfalerita y calcopirita'
    ],
    relevanciaGeoclimatica: 'Circulación de fluidos hidrotermales profundos impulsados por la subducción proto-pacífica jurásica.',
    metodoDatacion: 'U-Pb en zircones del batolito hospedante y 40Ar/39Ar en sericitas hidrotermales de veta',
    estadoConservacion: 'Explotación Activa',
    coherenciaGaiaFreq: 528,
    indicadoresQuimicos: {
      o2Estimado: 26.0,
      co2Estimado: 1200,
      temperaturaEstimadaC: 24.0,
      mineralPredominante: 'Oro nativo (Au), pirita (FeS2), galena (PbS), cuarzo lechoso'
    }
  },
  {
    id: 'COL-MET-02',
    nombre: 'Depósito de Níquel Laterítico de Cerro Matoso',
    categoria: 'metalico',
    categoriaLabel: 'Yacimiento Supérgeno Laterítico',
    departamento: 'Córdoba',
    municipio: 'Montelíbano',
    lat: 7.9542,
    lng: -75.5686,
    altitudMsnm: 110,
    eraGeologica: 'Mesozoico a Cenozoico',
    periodoEpoca: 'Cretácico (protolito) a Cuaternario (meteorización laterítica)',
    mya: 90,
    formacionGeologica: 'Complejo Ultramáfico de Montelíbano / Fm. Uré',
    tipoRoca: 'Peridotitas serpentinizadas (harzburgitas/dunitas) con perfil laterítico de saprolita',
    descripcionCientifica: 'Uno de los depósitos de ferroníquel a cielo abierto más importantes del mundo. Se formó por la meteorización química hiperintensa de rocas ultramáficas de fondo oceánico obducidas.',
    hallazgosClave: [
      'Saprolita niquelífera rica en garnierita (silicatos hidratados de Ni-Mg)',
      'Limonita superior enriquecida en cobalto y hierro',
      'Evidencia de corteza oceánica cretácica acrecionada al margen noroccidental de Colombia'
    ],
    relevanciaGeoclimatica: 'Intensa meteorización química tropical propiciada por altas tasas de precipitación y temperaturas del Cenozoico.',
    metodoDatacion: 'K-Ar en flogopita de corteza y datación paleomagnética de perfiles de laterita',
    estadoConservacion: 'Explotación Activa',
    coherenciaGaiaFreq: 432,
    indicadoresQuimicos: {
      o2Estimado: 21.0,
      co2Estimado: 450,
      temperaturaEstimadaC: 29.0,
      mineralPredominante: 'Garnierita, goethita niquelífera, serpentina (antigorita/crisotilo)'
    }
  },
  {
    id: 'COL-MET-03',
    nombre: 'Distrito Minero Aurífero de Marmato',
    categoria: 'metalico',
    categoriaLabel: 'Pórfido & Epitermal Au-Ag',
    departamento: 'Caldas',
    municipio: 'Marmato / Supía',
    lat: 5.4789,
    lng: -75.6014,
    altitudMsnm: 1310,
    eraGeologica: 'Cenozoico',
    periodoEpoca: 'Mioceno Tardío - Plioceno',
    mya: 5.6,
    formacionGeologica: 'Complejo Pórfido de Marmato y Formación Combia',
    tipoRoca: 'Pórfidos dacíticos a andesíticos intrusivos con vetas mesotermales a epitermales',
    descripcionCientifica: 'Centro minero histórico continuo desde épocas precolombinas. El cerro El Burro alberga una densa red de vetas sulfurosas de cuarzo-pirita-esfalerita-oro con mineralización diseminada tipo pórfido.',
    hallazgosClave: [
      'Oro libre de grano fino y electrum asociado a sulfuros de pirita y esfalerita',
      'Stockwork de pórfido profundo con potencial masivo de baja ley',
      'Evidencia de magmatismo de arco calco-alcalino neógeno'
    ],
    relevanciaGeoclimatica: 'Enfriamiento global del Mioceno terminal y compresión tectónica en el valle del río Cauca.',
    metodoDatacion: 'Datación radiométrica 40Ar/39Ar en hornblendas magmáticas y Re-Os en molibdenitas asociadas',
    estadoConservacion: 'Explotación Activa',
    coherenciaGaiaFreq: 528,
    indicadoresQuimicos: {
      o2Estimado: 20.9,
      co2Estimado: 380,
      temperaturaEstimadaC: 17.5,
      mineralPredominante: 'Electrum (Au-Ag), pirita, esfalerita, calcopirita, pirrotina'
    }
  },
  {
    id: 'COL-MET-04',
    nombre: 'Yacimiento Subterráneo de Oro de Buriticá',
    categoria: 'metalico',
    categoriaLabel: 'Epitermal CBM de Alto Tenor',
    departamento: 'Antioquia',
    municipio: 'Buriticá',
    lat: 6.7167,
    lng: -75.9167,
    altitudMsnm: 1650,
    eraGeologica: 'Cenozoico',
    periodoEpoca: 'Mioceno Tardío',
    mya: 7.4,
    formacionGeologica: 'Intrusivos del Grupo Buriticá / Complejo Quebradagrande',
    tipoRoca: 'Cuerpos subvolcánicos andesíticos y brechas hidrotermales polimícticas',
    descripcionCientifica: 'Uno de los yacimientos subterráneos de oro y plata de más alta ley del planeta (tenores medios >9 g/t Au). Sistema epitermal de carbonato-metales base (CBM) con vetas Yaraguá y Veta Sur.',
    hallazgosClave: [
      'Vetas Yaraguá y San Antonio con bonanzas de oro nativo y telururos',
      'Alteración fílica y propilítica penetrante en intrusivos terciarios',
      'Asociación polimetálica: oro, plata, zinc, plomo y cobre'
    ],
    relevanciaGeoclimatica: 'Tectónica compresiva del Bloque Chocó-Panamá acrecionado a la margen occidental colombiana.',
    metodoDatacion: 'Geocronología U-Pb en zircones y 40Ar/39Ar en sericitas hidrotermales',
    estadoConservacion: 'Explotación Activa',
    coherenciaGaiaFreq: 528,
    indicadoresQuimicos: {
      o2Estimado: 20.9,
      co2Estimado: 410,
      temperaturaEstimadaC: 18.0,
      mineralPredominante: 'Oro nativo, electrum, esfalerita rica en Fe, galena, carbonatos'
    }
  },
  {
    id: 'COL-MET-05',
    nombre: 'Distrito Minero de California - Vetas',
    categoria: 'metalico',
    categoriaLabel: 'Epitermal / Pórfido de Oro',
    departamento: 'Santander',
    municipio: 'California / Vetas',
    lat: 7.3503,
    lng: -72.9464,
    altitudMsnm: 2800,
    eraGeologica: 'Cenozoico',
    periodoEpoca: 'Mioceno Tardío (mineralización hidrotermal 10.9 Ma)',
    mya: 10.9,
    formacionGeologica: 'Neis de Bucaramanga y Granito de Pescadero (intruido por pórfidos terciarios)',
    tipoRoca: 'Gneises bandeados precámbricos, granitos triásicos y pórfidos dacíticos miocenos',
    descripcionCientifica: 'Zona histórica de minería subterránea en alta montaña. Alberga los proyectos La Bodega y La Mascota con mineralización epitermal de sulfuración intermedia a alta superpuesta a corteza antigua.',
    hallazgosClave: [
      'Vetas de cuarzo y carbonatos con oro libre y telururos (calaverita, silvanita)',
      'Minerales de uranio asociados (uraninita y pechblenda)',
      'Asociación con sulfosales de plata (pirargirita, proustita)'
    ],
    relevanciaGeoclimatica: 'Levantamiento acelerado del Macizo de Santander e intensificación de paleovientos andinos.',
    metodoDatacion: '40Ar/39Ar en adularia hidrotermal y U-Pb en zircones de los pórfidos intruidos',
    estadoConservacion: 'Explotación Activa',
    coherenciaGaiaFreq: 528,
    indicadoresQuimicos: {
      o2Estimado: 21.0,
      co2Estimado: 480,
      temperaturaEstimadaC: 14.0,
      mineralPredominante: 'Oro nativo, pirita aurífera, enargita, marcasita, uraninita'
    }
  },
  {
    id: 'COL-MET-06',
    nombre: 'Depósito de Pórfido de Oro de La Colosa',
    categoria: 'metalico',
    categoriaLabel: 'Pórfido Gigante de Au-Cu',
    departamento: 'Tolima',
    municipio: 'Cajamarca',
    lat: 4.4419,
    lng: -75.4739,
    altitudMsnm: 2900,
    eraGeologica: 'Cenozoico',
    periodoEpoca: 'Mioceno Tardío',
    mya: 8.1,
    formacionGeologica: 'Complejo Cajamarca (Esquistos) intruido por Pórfidos Dacíticos de La Colosa',
    tipoRoca: 'Esquistos cuarzo-sericíticos paleozoicos y pórfidos dacíticos con alteración potásica',
    descripcionCientifica: 'Uno de los mayores descubrimientos de pórfidos de oro del siglo XXI en el cinturón metalogénico de la Cordillera Central de Colombia (recursos estimados >28 millones de onzas de Au).',
    hallazgosClave: [
      'Alteración potásica masiva con biotita secundaria y feldespato potásico',
      'Stockwork denso de vetillas tipo A y B con oro microscópico diseminado',
      'Preservación del domo subvolcánico de alta cota'
    ],
    relevanciaGeoclimatica: 'Cinturón volcánico neógeno vinculado a subducción de ángulo bajo (flat-slab) de la Placa de Nazca.',
    metodoDatacion: 'U-Pb en zircones ígneos (LA-ICP-MS) y 40Ar/39Ar en biotita hidrotermal',
    estadoConservacion: 'En Investigación',
    coherenciaGaiaFreq: 432,
    indicadoresQuimicos: {
      o2Estimado: 20.9,
      co2Estimado: 420,
      temperaturaEstimadaC: 13.5,
      mineralPredominante: 'Oro en inclusiones de pirita/magnetita, calcopirita, molibdenita'
    }
  },
  {
    id: 'COL-MET-07',
    nombre: 'Yacimiento Aluvial de Platino y Oro de Condoto - San Juan',
    categoria: 'metalico',
    categoriaLabel: 'Platino Aluvial & Orogénico',
    departamento: 'Chocó',
    municipio: 'Condoto / Istmina / Nóvita / Tadó',
    lat: 5.0958,
    lng: -76.6539,
    altitudMsnm: 70,
    eraGeologica: 'Cenozoico a Cuaternario',
    periodoEpoca: 'Mioceno (Complejo Zonal) a Holoceno (Placeres Aluviales)',
    mya: 20,
    formacionGeologica: 'Complejo Zonal Ultramáfico Alaskítico de Condoto / Formación Istmina',
    tipoRoca: 'Dunitas, clinopiroxenitas serpentinizadas y gravas aluviales aurífero-platiníferas',
    descripcionCientifica: 'La principal provincia platinífera de América Latina. Las dunitas del complejo tipo Alaska alimentaron durante millones de años los aluviones de los ríos Condoto, Opogodó y San Juan.',
    hallazgosClave: [
      'Pepitas de platino nativo e isoferroplatino (Pt3Fe)',
      'Aleaciones naturales raras de osmio-iridio (osmiridio) y laurita (RuS2)',
      'Oro aluvial de alta pureza coexistente'
    ],
    relevanciaGeoclimatica: 'Régimen hiperpluvial ecuatorial (>10.000 mm de lluvia/año) que maximizó la erosión y concentración de metales pesados.',
    metodoDatacion: 'K-Ar en biotitas de diques pegmatíticos y datación Re-Os en aleaciones de Pt-Fe',
    estadoConservacion: 'Explotación Activa',
    coherenciaGaiaFreq: 528,
    indicadoresQuimicos: {
      o2Estimado: 21.0,
      co2Estimado: 350,
      temperaturaEstimadaC: 28.0,
      mineralPredominante: 'Isoferroplatino (Pt3Fe), oro nativo, cromita, magnetita'
    }
  },
  {
    id: 'COL-MET-08',
    nombre: 'Distrito Minero de la Serranía de San Lucas',
    categoria: 'metalico',
    categoriaLabel: 'Oro Orogénico Mesotermal',
    departamento: 'Bolívar / Antioquia',
    municipio: 'Santa Rosa del Sur / Simití / Montecristo',
    lat: 7.9622,
    lng: -74.1539,
    altitudMsnm: 850,
    eraGeologica: 'Mesozoico',
    periodoEpoca: 'Jurásico Superior - Cretácico Temprano',
    mya: 140,
    formacionGeologica: 'Batolito de Norosí / Batolito de Santa Rosa y Fm. San Lucas',
    tipoRoca: 'Monzogranitos, granodioritas y fajas cizalladas con vetas de cuarzo-sulfuros',
    descripcionCientifica: 'Uno de los bloques metalogénicos menos explorados y más prometedores de Colombia. Las estructuras de falla N-S canalizaron fluidos hidrotermales profundos de oro orogénico.',
    hallazgosClave: [
      'Sistemas de vetas Mina Walter, Mina Caribona con altas leyes de Au-Ag',
      'Alteración sericítica y carbonatada en bordes de batolito',
      'Sulfuros de cobre y bismutinita asociados'
    ],
    relevanciaGeoclimatica: 'Tectónica extensional jurásica y reactivación compresiva cretácica en el norte de Colombia.',
    metodoDatacion: 'U-Pb en zircones del Batolito de Norosí y 40Ar/39Ar en micas hidrotermales',
    estadoConservacion: 'Explotación Activa',
    coherenciaGaiaFreq: 432,
    indicadoresQuimicos: {
      o2Estimado: 24.0,
      co2Estimado: 1300,
      temperaturaEstimadaC: 26.0,
      mineralPredominante: 'Oro libre, cuarzo sacaroidal, pirita, calcopirita, arsenopirita'
    }
  },
  {
    id: 'COL-MIN-03',
    nombre: 'Yacimiento de Hierro Oolítico de Paz del Río',
    categoria: 'mineral_gemas',
    categoriaLabel: 'Hierro Oolítico Sedimentario',
    departamento: 'Boyacá',
    municipio: 'Paz de Río / Nobsa / Socha',
    lat: 5.9861,
    lng: -72.7533,
    altitudMsnm: 2450,
    eraGeologica: 'Cenozoico',
    periodoEpoca: 'Eoceno Tardío - Oligoceno Temprano',
    mya: 38,
    formacionGeologica: 'Formación Concentración',
    tipoRoca: 'Areniscas ferruginosas, limolitas y mantones de mineral de hierro oolítico',
    descripcionCientifica: 'El yacimiento de mineral de hierro más importante de la historia siderúrgica nacional (Acerías Paz del Río). Estratos formados en ambientes marino-marginales someros ricos en hierro.',
    hallazgosClave: [
      'Oolitos concéntricos milimétricos de goethita, hematita y chamosita',
      'Fósiles de gasterópodos y bivalvos completamente sustituidos por óxidos de hierro',
      'Asociación directa con calizas de la Fm. Belencito y mantones de carbón coquizables'
    ],
    relevanciaGeoclimatica: 'Intensa meteorización química continental en el Eoceno que lixivió hierro hacia las cuencas deltaicas.',
    metodoDatacion: 'Bioestratigrafía de polen fósil (palinología) y correlación secuencial estratigráfica',
    estadoConservacion: 'Explotación Activa',
    coherenciaGaiaFreq: 432,
    indicadoresQuimicos: {
      o2Estimado: 21.0,
      co2Estimado: 650,
      temperaturaEstimadaC: 21.0,
      mineralPredominante: 'Goethita (FeO(OH)), hematita (Fe2O3), chamosita, siderita'
    }
  },
  {
    id: 'COL-MIN-04',
    nombre: 'Yacimiento de Fosforitas y Uranio de Pesca y Turmequé',
    categoria: 'mineral_gemas',
    categoriaLabel: 'Fosforitas & Uranio Sedimentario',
    departamento: 'Boyacá / Cundinamarca',
    municipio: 'Pesca / Iza / Turmequé',
    lat: 5.5833,
    lng: -73.0500,
    altitudMsnm: 2600,
    eraGeologica: 'Mesozoico',
    periodoEpoca: 'Cretácico Superior (Campaniano - Maastrichtiano)',
    mya: 75,
    formacionGeologica: 'Formación Plaeners y Formación Arenisca Dura (Grupo Guadalupe)',
    tipoRoca: 'Fosforitas granulares peloidales, cherts, liditas y lutitas silíceas',
    descripcionCientifica: 'Depósitos fosfáticos originados por surgencias costeras marinas (upwelling) ricas en nutrientes en el mar cretácico. Contienen concentraciones anómalas de uranio y tierras raras.',
    hallazgosClave: [
      'Peloides de francolita (carbonato-fluorapatita) con tenores de P2O5 >24%',
      'Presencia de autunita y uraninita adsorbida en la matriz fosfática',
      'Abundantes restos de escamas y vértebras de peces cretácicos fósiles'
    ],
    relevanciaGeoclimatica: 'Máximo afloramiento marino ecuatorial impulsado por corrientes oceánicas mesozoicas.',
    metodoDatacion: 'Espectrometría gamma de alta resolución, biozonación de foraminíferos y U-Pb en apatitas',
    estadoConservacion: 'Explotación Activa',
    coherenciaGaiaFreq: 432,
    indicadoresQuimicos: {
      o2Estimado: 22.5,
      co2Estimado: 1200,
      temperaturaEstimadaC: 23.0,
      mineralPredominante: 'Francolita (Ca10(PO4,CO3)6F2), cuarzo microcristalino, autunita'
    }
  },
  {
    id: 'COL-ENE-02',
    nombre: 'Cuenca Carbonífera de La Jagua - El Paso (Cesar)',
    categoria: 'energetico',
    categoriaLabel: 'Carbón Térmico de Exportación',
    departamento: 'Cesar',
    municipio: 'La Jagua de Ibirico / El Paso / Becerril',
    lat: 9.5639,
    lng: -73.3333,
    altitudMsnm: 130,
    eraGeologica: 'Cenozoico',
    periodoEpoca: 'Paleoceno - Eoceno Temprano',
    mya: 55,
    formacionGeologica: 'Formación Los Cuervos y Formación Barco',
    tipoRoca: 'Mantones de carbón bituminoso A de alto volátil interestratificados con areniscas deltaicas',
    descripcionCientifica: 'Uno de los mayores complejos de minería de carbón térmico a cielo abierto de Sudamérica (Pribbenow, Calenturitas, La Jagua). Carbón de bajo contenido de azufre y cenizas.',
    hallazgosClave: [
      'Hasta 60 mantones de carbón explotables en secuencias de llanura deltaica',
      'Improntas foliares paleobotánicas de bosques pantanosos ecuatoriales',
      'Troncos petrificados y resinas fósiles ámbar'
    ],
    relevanciaGeoclimatica: 'Secuestro colosal de carbono atmosférico en turbas ecuatoriales durante el Eoceno.',
    metodoDatacion: 'Reflectancia de la vitrinita (%Ro), palinología estratigráfica y pirólisis',
    estadoConservacion: 'Explotación Activa',
    coherenciaGaiaFreq: 396,
    indicadoresQuimicos: {
      o2Estimado: 21.0,
      co2Estimado: 950,
      temperaturaEstimadaC: 30.0,
      mineralPredominante: 'Vitrinitas, inertinitas, caolinita, cuarzo detrítico'
    }
  },
  {
    id: 'COL-PAL-04',
    nombre: 'Yacimiento Paleozoico de Floresta',
    categoria: 'paleontologico',
    categoriaLabel: 'Fauna Marina Paleozoica',
    departamento: 'Boyacá',
    municipio: 'Floresta / Busbanzá / Santa Rosa de Viterbo',
    lat: 5.8611,
    lng: -72.9183,
    altitudMsnm: 2500,
    eraGeologica: 'Paleozoico',
    periodoEpoca: 'Devónico Medio (Givetiano - Eifeliano)',
    mya: 390,
    formacionGeologica: 'Formación Floresta',
    tipoRoca: 'Areniscas arcillosas amarillentas, limolitas y calizas fosilíferas',
    descripcionCientifica: 'El registro fósil paleozoico marino más rico y completo de los Andes del Norte. Muestra la conexión de Colombia con el mar del Dominio Malvinocáfrico y la fauna de Gondwana.',
    hallazgosClave: [
      'Trilobites devónicos (Phacops, Dalmanites, Odontochile florestana)',
      'Braquiópodos articulados abundantes (Tropidoleptus carinatus, Australostrophia)',
      'Briozoos fenestélidos y crinoideos marinos',
      'Corales rugosos solitarios y bivalvos fósiles'
    ],
    relevanciaGeoclimatica: 'Marcador paleogeográfico fundamental de la margen septentrional de Gondwana durante el calentamiento del Devónico Medio.',
    metodoDatacion: 'Biozonación fósil de braquiópodos y conodontos marinos',
    estadoConservacion: 'Reserva Geológica',
    coherenciaGaiaFreq: 396,
    indicadoresQuimicos: {
      o2Estimado: 18.0,
      co2Estimado: 2800,
      temperaturaEstimadaC: 22.0,
      mineralPredominante: 'Sílice criptocristalina, moldes fosilizados en limonita y caolín'
    }
  },
  {
    id: 'COL-PAL-05',
    nombre: 'Yacimiento Fosilífero Cretácico de Zapatoca',
    categoria: 'paleontologico',
    categoriaLabel: 'Paleoherpetología & Amonitas',
    departamento: 'Santander',
    municipio: 'Zapatoca / San Vicente de Chucurí',
    lat: 6.8167,
    lng: -73.2667,
    altitudMsnm: 1720,
    eraGeologica: 'Mesozoico',
    periodoEpoca: 'Cretácico Inferior (Valanginiano - Barremiano)',
    mya: 130,
    formacionGeologica: 'Formaciones Rosablanca y Paja (Miembro Yeso y Calizas)',
    tipoRoca: 'Calizas bioclásticas fosilíferas, yesos evaporíticos y margas',
    descripcionCientifica: 'Zona célebre por fósiles de vertebrados voladores, peces mesozoicos y campos espectaculares de amonitas y equinodermos fosilizados en cavernas y canteras.',
    hallazgosClave: [
      'Restos de pterosaurios ornitoqueiroideos (reptiles voladores cretácicos)',
      'Camadas densas de erizos de mar fósiles (Toxaster colombianus)',
      'Ictiosaurios juveniles y vértebras de plesiosaurios',
      'Peces holósteos fósiles preservados en tres dimensiones'
    ],
    relevanciaGeoclimatica: 'Refleja condiciones de mares poco profundos con lagunas evaporíticas hipersalinas en el Cretácico.',
    metodoDatacion: 'Bioestratigrafía de amonitas asociadas y análisis microfacies de foraminíferos bentónicos',
    estadoConservacion: 'En Investigación',
    coherenciaGaiaFreq: 432,
    indicadoresQuimicos: {
      o2Estimado: 23.0,
      co2Estimado: 1600,
      temperaturaEstimadaC: 26.0,
      mineralPredominante: 'Calcita esparítica, yeso hidrotermal, dolomita'
    }
  },
  {
    id: 'COL-ENE-01',
    nombre: 'Cuenca del Valle Medio del Magdalena (VMM) y Formación La Luna',
    categoria: 'energetico',
    categoriaLabel: 'Roca Generadora de Hidrocarburos',
    departamento: 'Santander / Boyacá / Antioquia / Cesar',
    municipio: 'Barrancabermeja / Puerto Boyacá / Cantagallo',
    lat: 7.0653,
    lng: -73.8547,
    altitudMsnm: 75,
    eraGeologica: 'Mesozoico',
    periodoEpoca: 'Cretácico Superior (Turoniano - Coniaciano)',
    mya: 90,
    formacionGeologica: 'Formación La Luna (Miembros Galembo, Pujamana y Salada)',
    tipoRoca: 'Lutitas bituminosas negras ricas en materia orgánica (COT > 4%), calizas micríticas fétidas y nódulos de fosforita',
    descripcionCientifica: 'Una de las rocas madre generadoras de hidrocarburos más ricas y prolíficas del planeta Tierra. Depositada durante el Evento Anóxico Oceánico 2 (OAE-2).',
    hallazgosClave: [
      'Preservación excepcional de fósiles en nódulos calcáreos con petróleo líquido atrapado',
      'Invertebrados marinos con conchas fosfatizadas',
      'Dientes de tiburones cretácicos (Squalicorax falcatus) y escamas de teleósteos'
    ],
    relevanciaGeoclimatica: 'Punto cumbre de acumulación de carbono orgánico global bajo condiciones de estancamiento oceánico profundo y vulcanismo submarino masivo.',
    metodoDatacion: 'Pirólisis Rock-Eval, cromatografía de biomarcadores esteranos/hopanos y U-Pb en bentonitas',
    estadoConservacion: 'Explotación Activa',
    coherenciaGaiaFreq: 432,
    indicadoresQuimicos: {
      o2Estimado: 22.0,
      co2Estimado: 1800,
      temperaturaEstimadaC: 28.0,
      mineralPredominante: 'Kerógeno Tipo II marino, calcita, apatita, pirita'
    }
  },
  {
    id: 'COL-PAL-06',
    nombre: 'Yacimiento de Megafauna Cuaternaria de Pubenza y Tocaima',
    categoria: 'paleontologico',
    categoriaLabel: 'Megafauna del Pleistoceno',
    departamento: 'Cundinamarca',
    municipio: 'Tocaima / Girardot / Pubenza',
    lat: 4.4583,
    lng: -74.7892,
    altitudMsnm: 400,
    eraGeologica: 'Cenozoico',
    periodoEpoca: 'Pleistoceno Tardío - Holoceno Temprano',
    mya: 0.016, // 16.000 años atrás
    formacionGeologica: 'Terrazas aluviales del Río Bogotá y Río Magdalena',
    tipoRoca: 'Gravas aluviales, arenas limosas no consolidadas y depósitos lacustres',
    descripcionCientifica: 'Registro del Gran Intercambio Biótico Americano (GABI) y de la megafauna que coexistió con los primeros grupos humanos cazadores-recolectores en Colombia.',
    hallazgosClave: [
      'Notiomastodon platensis (Haplomastodon) - Mastodonte gonfoterio',
      'Megatherium y Eremotherium laurillardi - Perezosos terrestres gigantes (>4 metros de altura)',
      'Glyptodon y Panochthus - Armadillos gigantes acorazados',
      'Smilodon populator - Felino dientes de sable',
      'Artefactos líticos tempranos en asociación con restos óseos'
    ],
    relevanciaGeoclimatica: 'Transición climática finiglacial: del Último Máximo Glacial (LGM) al Óptimo Climático del Holoceno con extinción de megaherbívoros.',
    metodoDatacion: 'Datación por Radiocarbono (Carbono-14 AMS) y luminiscencia ópticamente estimulada (OSL)',
    estadoConservacion: 'Patrimonio Protegido',
    coherenciaGaiaFreq: 432,
    indicadoresQuimicos: {
      o2Estimado: 20.9,
      co2Estimado: 280,
      temperaturaEstimadaC: 15.0,
      mineralPredominante: 'Hidroxiapatita ósea coloidal, carbonatos secundarios'
    }
  }
];
