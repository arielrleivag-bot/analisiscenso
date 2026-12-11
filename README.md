# analisiscenso

Análisis y visualización de los resultados definitivos del **Censo Nacional de
Población, Hogares y Viviendas 2022** (INDEC), con foco en la provincia de
Catamarca.

El repositorio contiene un tablero web interactivo (HTML + CSS + Chart.js) que
recorre los principales indicadores del operativo: población, hogares,
viviendas, servicios, educación, salud y distribución territorial.

## Estado

- Tablero web terminado y verificado en `web/`.
- Datos fuente copiados a `data/` y exportados a `web/assets/data.js` con un
  script reproducible.
- Publicado en GitHub Pages:
  <https://arielrleivag-bot.github.io/analisiscenso/> (se actualiza
  automáticamente con cada push a `main`).

## Estructura del proyecto

```
analisiscenso/
├─ README.md
├─ data/
│  └─ datos_censo_2022.xlsx     # planilla fuente (INDEC, resultados definitivos)
├─ scripts/
│  └─ export_data.py            # exporta las hojas del Excel a web/assets/data.js
├─ .github/
│  └─ workflows/
│     └─ deploy-pages.yml        # publicación automática en GitHub Pages
└─ web/
   ├─ index.html                # tablero (una sección por hoja del Excel)
   └─ assets/
      ├─ styles.css             # estilos, layout y mapa de calor
      ├─ app.js                 # lógica de gráficos, tablas y navegación
      ├─ data.js                # datos generados (no editar a mano)
      └─ vendor/
         └─ chart.umd.min.js    # Chart.js 4.4.1 (MIT), incluido para uso offline
```

## Ver el tablero

No requiere instalación ni conexión. Basta con abrir `web/index.html` en el
navegador. Si se prefiere servirlo por HTTP:

```bash
python -m http.server 8000 --directory web
# luego abrir http://localhost:8000
```

### Publicación

GitHub Pages sirve el contenido de `web/` mediante el workflow
`.github/workflows/deploy-pages.yml`: cada push a `main` empaqueta esa carpeta
y la despliega. No hace falta compilar nada.

En Vercel, alcanza con importar el repositorio y dejar la configuración por
defecto: `vercel.json` reescribe las rutas hacia `web/`. Alternativamente, se
puede fijar **Root Directory = `web`** en la configuración del proyecto
(en ese caso `vercel.json` no se usa).

## Datos

Única fuente: `data/datos_censo_2022.xlsx`, planilla de trabajo del curso
(Clase 08) armada con datos del INDEC. Tiene 14 hojas:

| Hoja | Contenido | Visualización usada |
| --- | --- | --- |
| Inicio | Índice y sugerencias de gráficos | — |
| 1 Totales | Indicadores de Argentina y Catamarca | KPI animados, velocímetros, barras de progreso |
| 2 Provincias | Población, crecimiento, superficie y densidad | Barras, burbujas, tabla |
| 3 Cocina | Combustible usado para cocinar | Barras apiladas al 100 %, dona |
| 4 Servicios | Cobertura de servicios por provincia | Mapa de calor |
| 5 Catamarca vs pais | Brechas provincia–país | Radar, barras |
| 6 Densidad e internet | Densidad vs. hogares conectados | Dispersión (ejes log) |
| 7 Censos 1869-2022 | Serie histórica de población | Líneas, área, barras de variación |
| 8 Mayores de 65 | Envejecimiento relativo | Dos líneas |
| 9 Salud y sexo | Cobertura de salud y sexo registrado | Dona, área polar |
| 10 Educacion | Máximo nivel alcanzado (acumulado) | Embudo |
| 11 Nivel educativo | Completo vs. incompleto | Barras apiladas, tabla |
| 12 Edades | Población por edad y sexo | Pirámide (barras horizontales) |
| 13 Deptos Catamarca | Departamentos, 2010–2022 | Barras, tabla |

Cada hoja indica en la fila 2 qué gráficos conviene usar; el tablero respeta
esas recomendaciones.

### Regenerar los datos

Si se actualiza la planilla:

```bash
python scripts/export_data.py data/datos_censo_2022.xlsx
```

El script genera `web/assets/data.js` (`window.CENSO_DATA`) leyendo el Excel con
`openpyxl`. No transcribe valores a mano.

## Requisitos

- Navegador moderno (Chrome, Edge, Firefox o Safari).
- Python 3.10+ y `openpyxl` solo para regenerar los datos.

```bash
pip install openpyxl
```

## Convenciones

- Nombres de archivos en minúsculas y con guiones.
- `web/assets/data.js` es un archivo generado: no editarlo a mano.
- Un script por tarea; documentar las decisiones metodológicas relevantes.
- Los porcentajes se calculan sobre el total de hogares de cada hoja.

## Historial de cambios

### 2026-12-11

- Creación del README con descripción, estructura propuesta, requisitos y
  convenciones de trabajo.
- Incorporación de la planilla fuente `data/datos_censo_2022.xlsx` y del script
  `scripts/export_data.py`, que exporta las 14 hojas a `web/assets/data.js`.
- Desarrollo del tablero en `web/`: 13 secciones con KPI, velocímetros, barras,
  burbujas, mapa de calor, radar, dispersión, líneas, área, embudo, pirámide y
  tablas; navegación lateral, diseño responsive y Chart.js local para uso
  offline.
- Verificación en navegador: 22 gráficos + embudo renderizados sin errores de
  consola, sin desbordes horizontales entre 360 y 1920 px.
- Publicación en GitHub Pages con despliegue automático desde `web/`.

## Mantenimiento

Este README se actualiza cada vez que se agrega una estructura, script,
dependencia o resultado relevante al repositorio.
