# analisiscenso

Análisis de datos del censo.

Repositorio de trabajo para procesar, limpiar y analizar información censal
(tablas, indicadores y visualizaciones).

## Estado

- Repositorio inicializado.
- Pendiente: incorporar los datos fuente y definir el alcance del análisis.

## Estructura del proyecto

```
analisiscenso/
├─ README.md
├─ data/          # datos fuente (no versionar archivos pesados o sensibles)
├─ scripts/       # scripts de procesamiento y análisis
├─ notebooks/     # cuadernos de exploración
├─ output/        # resultados, tablas y gráficos generados
└─ docs/          # documentación y notas metodológicas
```

> Las carpetas se irán creando a medida que se agregue contenido.

## Requisitos

- Python 3.10+ (sugerido: 3.12 o superior)
- Librerías habituales de análisis: `pandas`, `numpy`, `openpyxl`, `matplotlib`
- Git

Instalación sugerida:

```bash
python -m venv .venv
# Windows
.venv\Scripts\activate
pip install pandas numpy openpyxl matplotlib
```

## Uso

1. Colocar los datos fuente en `data/`.
2. Ejecutar los scripts de `scripts/` o los notebooks de `notebooks/`.
3. Revisar los resultados en `output/`.

## Datos

- No se versionan archivos de datos pesados ni información sensible.
- Los datos crudos deben mantenerse fuera del control de versiones o en un
  almacenamiento externo, dejando constancia de su origen en `docs/`.

## Convenciones

- Nombres de archivos en minúsculas y con guiones (`analisis-por-edad.py`).
- Un script por tarea y salidas claramente identificadas en `output/`.
- Documentar cada decisión metodológica relevante en `docs/`.

## Historial de cambios

### 2026-12-11

- Creación del README con descripción, estructura propuesta, requisitos y
  convenciones de trabajo.

## Mantenimiento

Este README se actualiza cada vez que se agrega una estructura, script,
dependencia o resultado relevante al repositorio.
