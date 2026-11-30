# Matriz de trazabilidad — 30 HU core de RutaAccesible

## Criterio de selección
Se seleccionaron 30 historias de usuario del Product Backlog del informe:
- 12 historias con prioridad **Must have**.
- 16 historias con prioridad **Should have**.
- 2 historias con prioridad **Could have** que complementan directamente el uso del mapa y el seguimiento de reportes.

Las historias seleccionadas son: HU-01, HU-02, HU-03, HU-04, HU-06, HU-07, HU-08, HU-09, HU-10, HU-11, HU-12, HU-13, HU-14, HU-15, HU-17, HU-19, HU-20, HU-22, HU-23, HU-25, HU-26, HU-31, HU-32, HU-33, HU-35, HU-36, HU-37, HU-38, HU-39 y HU-41.

## Estado de implementación en el prototipo front-end

| ID | Historia resumida según el Product Backlog | Evidencia en la Landing Page | Estado honesto |
|---|---|---|---|
| HU-01 | Registro de nueva cuenta | Formulario de cuenta de prueba con validación local de correo y contraseña | Simulado; falta autenticación y correo real |
| HU-02 | Selección de perfil de movilidad | Perfil editable y guardado en el navegador | Implementado localmente |
| HU-03 | Inicio de sesión | Formulario de acceso de demostración | Simulado; falta servidor de autenticación |
| HU-04 | Recuperación de contraseña | Acción de recuperación en el diálogo de cuenta | Simulado; falta envío de enlace y expiración |
| HU-06 | Historial de reportes propios | Pantalla «Mis reportes» con estados y filtros | Implementado localmente |
| HU-07 | Visualización del mapa de accesibilidad | Mapa esquemático con marcadores de obstáculos | Parcial; no usa cartografía/GPS real |
| HU-08 | Filtrado de obstáculos por tipo | Filtros por categoría y persistencia local | Implementado localmente |
| HU-09 | Visualización de detalle de un reporte | Diálogo con descripción, ubicación, fecha y confirmaciones | Parcial; falta foto almacenada en servidor |
| HU-10 | Cambio entre vista de mapa y vista de lista | Control «Ver como lista / Ver como mapa» | Implementado en interfaz |
| HU-11 | Visualización de cruces de riesgo vial | Categoría e icono de cruce de riesgo | Parcial; falta agregación real de reportes por cruce |
| HU-12 | Visualización de fecha de vigencia | Etiqueta de actualización y aviso tras 30 días | Implementado con fechas locales de demostración |
| HU-13 | Creación de un reporte de obstáculo | Formulario con categoría, descripción, ubicación manual y vista previa de foto | Parcial; falta captura GPS y almacenamiento de foto |
| HU-14 | Reporte de vehículo bloqueando una rampa | Categoría específica en filtros y formulario | Implementado en interfaz |
| HU-15 | Reporte de desnivel o vereda deteriorada | Categoría y descripción del obstáculo | Implementado en interfaz |
| HU-17 | Eliminación de un reporte propio erróneo | Acción de eliminar con confirmación | Implementado localmente |
| HU-19 | Confirmación de vigencia de un reporte | Botón de confirmación y bloqueo local por 24 horas | Parcial; no distingue usuarios reales entre dispositivos |
| HU-20 | Marcar un reporte como resuelto | Contador de marcas y cambio de estado al alcanzar tres | Simulado localmente; requiere usuarios y servidor |
| HU-22 | Reporte de información falsa o inapropiada | Acción de denuncia con motivo | Parcial; falta panel de moderación |
| HU-23 | Visualización del número de confirmaciones | Contador y etiqueta de alta confiabilidad desde cinco confirmaciones | Implementado en interfaz |
| HU-25 | Alerta de proximidad a un obstáculo reportado | Preferencia de avisos en perfil y avisos informativos en planificación | Parcial; falta GPS y notificación push |
| HU-26 | Alerta de cruce de riesgo cercano | Categoría de cruce de riesgo y preferencia de avisos | Parcial; falta geolocalización y notificación push |
| HU-31 | Planificación de ruta accesible entre dos puntos | Formulario de origen/destino y alternativas de ejemplo | Parcial; no calcula rutas reales |
| HU-32 | Recálculo automático ante un nuevo obstáculo | Ruta activa + «Simular nuevo reporte en el tramo restante»: detecta el obstáculo y ofrece una alternativa aceptable o rechazable | Simulado localmente; falta seguimiento GPS real |
| HU-33 | Comparación de rutas alternativas | Presentación de dos alternativas demostrativas | Parcial; distancias y tiempos son datos ficticios |
| HU-35 | Indicación de tramos sin información suficiente | Aviso que aclara que ausencia de reportes no garantiza accesibilidad | Implementado como advertencia |
| HU-36 | Selección de perfil de ruta según movilidad | La planificación utiliza el perfil guardado en Mi perfil | Parcial; falta motor de rutas accesibles |
| HU-37 | Modo de alto contraste | Control persistente de alto contraste | Implementado localmente |
| HU-38 | Ajuste del tamaño de letra | Controles A− / A+ y opciones normal, grande y muy grande | Implementado localmente |
| HU-39 | Compatibilidad con lector de pantalla | Etiquetas, textos alternativos, navegación por teclado y estados accesibles | Parcial; requiere pruebas con lectores de pantalla reales |
| HU-41 | Iconografía clara acompañada de texto | Categorías con iconos y etiquetas textuales consistentes | Implementado en interfaz |

## Limitaciones técnicas que deben declararse
La versión entregada es un prototipo front-end construido con HTML, CSS y JavaScript. El almacenamiento se realiza en `localStorage` del navegador y no equivale a una base de datos compartida. El mapa, las distancias y los tiempos de rutas son demostrativos. Para completar los criterios que requieren servicios externos se necesita desarrollar e integrar backend, autenticación, base de datos, geolocalización, cartografía/ruteo y notificaciones.

No se debe afirmar que las 30 HU están completamente implementadas en producción. La matriz diferencia las funciones visibles que ya se pueden probar de aquellas que necesitan integración técnica.

## Cambios de la versión 3 (tras las pruebas de aceptación)
| Prueba | Corrección en el prototipo |
|---|---|
| PA-01 | Validación de correo (formato) y contraseña (mínimo 8); confirmación de registro; rechaza correos repetidos |
| PA-02 | Perfil de movilidad con selección múltiple, guardado y editable |
| PA-03 | Inicio de sesión contra cuentas locales (cuenta demo: alex.rios@ejemplo.com / Demo2026); la sesión persiste |
| PA-04 | Recuperación simulada con vigencia de 30 min y formulario para definir nueva contraseña |
| PA-05 | Filtro por tipo de obstáculo en «Mis reportes» |
| PA-06 | Mapa con zoom (botones, rueda, teclado), desplazamiento por arrastre y centrado en la ubicación del usuario |
| PA-08 | Foto del reporte en el detalle (o aviso de «sin foto») y botón «Ya no existe» |
| PA-09 | Orden «Más cercanos» (por defecto) con distancia aproximada en cada reporte |
| PA-10 | Un marcador por cruce con contador; con 3 o más reportes se destaca y el contador baja si disminuyen |
| PA-11 | «Confirmar vigencia» renueva la fecha de actualización y quita la marca de desactualizado |
| PA-13 | Vehículo en rampa: bloqueo temporal, despeje estimado y aviso (simulado) a usuarios cercanos |
| PA-17 | A 3 marcas el reporte se retira del mapa; el historial conserva quién y cuándo |
| PA-18 | Denuncia con motivo; a 3 denuncias el reporte se oculta («En revisión») |
| PA-20 / 21 | «Simular recorrido» muestra avisos con tipo y distancia (≤100 m obstáculos, ≤150 m cruces), una vez por cruce; se desactivan desde el perfil |
| PA-22 / 24 / 26 | Rutas calculadas sobre el mapa esquemático: evitan obstáculos activos, muestran tiempo según el perfil, ofrecen 2–3 opciones elegibles y el perfil temporal no cambia el guardado |
| PA-28 | Tamaños de letra en `rem`, por lo que 100 / 112 / 125 % escalan toda la interfaz |

Nota: los votos de «resuelto» y las denuncias adicionales simulan a otros usuarios; con backend se validarían usuarios reales.
