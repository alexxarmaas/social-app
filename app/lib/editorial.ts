export type EditorialArticle = { slug: string; title: string; description: string; category: string; sections: { heading: string; body: string }[]; related: { href: string; label: string }[] };

export const editorialArticles: EditorialArticle[] = [
  {
    "slug": "concentraciones-coches-canarias",
    "title": "Concentraciones de coches en Canarias: cómo encontrar tu próxima quedada",
    "description": "Cómo descubrir encuentros del motor, preparar tu visita y participar de forma responsable en Gran Canaria y el resto de islas.",
    "category": "Eventos",
    "sections": [
      {
        "heading": "Dónde buscar encuentros",
        "body": "Consulta primero el calendario de Tramassso y las comunicaciones oficiales de los clubes u organizadores. Antes de desplazarte, verifica la fecha, el municipio, el lugar exacto y si el evento requiere inscripción. Una concentración puede tener aforo limitado o condiciones especiales para exponer un vehículo."
      },
      {
        "heading": "Prepara tu participación",
        "body": "Revisa si la organización admite acompañantes, solicita documentación o distingue visitantes de vehículos participantes. Conserva la confirmación de inscripción y comprueba las condiciones de acceso. Si tienes un coche preparado, presenta el proyecto con fotografías y una descripción clara en tu Garage."
      },
      {
        "heading": "Una comunidad responsable",
        "body": "Respeta las instrucciones del personal, las zonas de estacionamiento, los horarios y a los vecinos. Evita aceleraciones, derrapes o demostraciones en vías abiertas. Pide permiso antes de publicar fotografías identificables de otras personas o vehículos."
      },
      {
        "heading": "Después del evento",
        "body": "Comparte tu experiencia con el club, descubre otros proyectos y consulta el archivo de eventos para conocer encuentros anteriores. El calendario de Tramassso muestra las citas publicadas; si todavía no aparece una fecha, consulta directamente al organizador."
      }
    ],
    "related": [
      {
        "href": "/events",
        "label": "Consultar calendario de eventos"
      },
      {
        "href": "/clubs",
        "label": "Explorar clubes"
      },
      {
        "href": "/garage",
        "label": "Descubrir el Garage"
      }
    ]
  },
  {
    "slug": "preparar-ruta-coche-gran-canaria",
    "title": "Cómo preparar una ruta en coche por Gran Canaria",
    "description": "Guía práctica para planificar un recorrido por Gran Canaria, revisar el vehículo y conducir de forma segura.",
    "category": "Rutas",
    "sections": [
      {
        "heading": "Elige el recorrido antes de salir",
        "body": "Define un punto de partida, un destino y paradas realistas. Comprueba el estado de las carreteras, las restricciones temporales y la meteorología antes de conducir. En carreteras de montaña los tiempos pueden variar mucho respecto a la distancia."
      },
      {
        "heading": "Revisa el coche y prepara el viaje",
        "body": "Comprueba neumáticos, luces, niveles, combustible o autonomía. Lleva agua, planifica descansos y descarga el itinerario si existe cobertura irregular. Si vas en grupo, acordad lugares de reunión y evitad bloquear cruces o deteneros en zonas no habilitadas."
      },
      {
        "heading": "Conduce para disfrutar del paisaje",
        "body": "Adapta la velocidad a la vía y a la visibilidad. Respeta las distancias, los límites y a ciclistas y peatones. Una ruta turística no es un tramo de competición: no utilices cronómetros ni hagas pruebas de velocidad en vías abiertas."
      },
      {
        "heading": "Comparte el recorrido",
        "body": "Consulta el explorador de rutas de Tramassso cuando haya recorridos publicados. Un archivo GPX es una referencia de navegación, no una confirmación de que una carretera esté abierta o sea adecuada para tu vehículo. Comprueba siempre las condiciones reales."
      }
    ],
    "related": [
      {
        "href": "/routes",
        "label": "Explorar rutas publicadas"
      },
      {
        "href": "/events",
        "label": "Ver próximos encuentros"
      }
    ]
  },
  {
    "slug": "documentar-proyecto-coche-garage",
    "title": "Cómo documentar las modificaciones de tu coche",
    "description": "Organiza las fotografías, especificaciones y evolución de tu proyecto de coche en un garage digital.",
    "category": "Garage",
    "sections": [
      {
        "heading": "Empieza por la ficha del vehículo",
        "body": "Anota marca, modelo, año y una descripción de lo que hace especial tu coche. Indica qué componentes son originales y cuáles has cambiado, y evita afirmar cifras de potencia si no tienes una medición fiable. Una ficha honesta facilita comparar proyectos."
      },
      {
        "heading": "Organiza las modificaciones",
        "body": "Agrupa las mejoras por áreas: mantenimiento, estética, ruedas, suspensión, interior y mecánica. Guarda documentación e información de las piezas para uso privado. Antes de instalar cambios que puedan afectar a la homologación, consulta a profesionales y verifica los requisitos aplicables."
      },
      {
        "heading": "Fotografía la evolución",
        "body": "Utiliza fotografías nítidas con buena iluminación y encuadres consistentes. Una vista general y detalles de las piezas ayudan a entender el proyecto. Evita publicar matrículas, documentos, ubicaciones privadas o rostros sin autorización."
      },
      {
        "heading": "Comparte tu historia",
        "body": "Explica por qué elegiste cada mejora, qué aprendiste y cuáles son tus objetivos. Actualiza la ficha cuando cambie el vehículo y comparte el enlace público del Garage con otros aficionados. El valor de un proyecto no depende únicamente de su presupuesto."
      }
    ],
    "related": [
      {
        "href": "/garage",
        "label": "Ver proyectos del Garage"
      },
      {
        "href": "/empezar",
        "label": "Empezar en Tramassso"
      },
      {
        "href": "/partners",
        "label": "Descubrir colaboradores"
      }
    ]
  }
];
