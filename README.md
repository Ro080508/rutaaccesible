# RutaAccesible — Landing Page

Prototipo web responsive de **RutaAccesible**, plataforma colaborativa para consultar y reportar barreras de accesibilidad peatonal y planificar recorridos con esa información.

Proyecto del curso **HCI for UX Design (1ASI0784)** — UPC, ciclo 2026-20.

## Enlaces
- **Landing Page (GitHub Pages):** _pegar aquí la URL pública_
- **Prototipo en Figma:** _pegar aquí el enlace_

## Equipo
| Apellidos y nombres | Código | Carrera |
|---|---|---|
| _…_ | _…_ | _…_ |

## Estructura del repositorio
```
rutaaccesible/
├── index.html          # Redirige a pages/index.html (necesario para GitHub Pages)
├── favicon.ico
├── pages/index.html    # Landing Page principal
├── css/styles.css      # Estilos y adaptación responsive
├── js/main.js          # Interacciones
├── assets/             # images/, icons/, fonts/, videos/
└── docs/               # Documentación (README, matriz de trazabilidad)
```

## Cómo ejecutarlo en local
1. Clona o descarga el repositorio.
2. Abre `index.html` (o `pages/index.html`) en el navegador, o usa la extensión *Live Server* de VS Code.

## Funcionalidades
- Mapa esquemático con zoom, desplazamiento, marcadores, vista de lista (ordenada por cercanía) y filtros persistentes.
- Detalle de reportes, confirmación de vigencia, marcado como resuelto y denuncia.
- Creación de reportes con validación; historial en «Mis reportes» y eliminación de reportes propios.
- Planificación y comparación de rutas, con guardado de rutas.
- Perfil de movilidad, cuenta de prueba (registro, acceso y recuperación simulados).
- Accesibilidad: alto contraste, tamaño de texto ajustable, navegación por teclado, etiquetas y textos alternativos.
- Diseño adaptable a escritorio, tablet y móvil.

## Historias de Usuario
Las 30 HU core y su estado real de implementación están en [`docs/TRAZABILIDAD_30_HU.md`](docs/TRAZABILIDAD_30_HU.md).

## Alcance y limitaciones
Prototipo front-end con HTML, CSS y JavaScript. Los datos se guardan en `localStorage` del navegador. No incluye backend, autenticación real, GPS, cartografía ni cálculo real de rutas; mapas, distancias y tiempos son demostrativos.

## Créditos
- Tipografía: [Inter](https://fonts.google.com/specimen/Inter) (Google Fonts, licencia OFL).
