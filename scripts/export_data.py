# -*- coding: utf-8 -*-
"""Exporta las hojas del Excel del Censo 2022 a un archivo JS para la web.

Uso:
    python scripts/export_data.py "C:\\ruta\\datos_censo_2022.xlsx"

Genera: web/assets/data.js  con  window.CENSO_DATA = { ... }
"""
import json
import os
import sys

import openpyxl

# Hoja -> (fila de encabezado, filas de datos) usando indices base 0.
SHEETS = {
    "1 Totales": (5, 15),
    "2 Provincias": (5, 29),
    "3 Cocina": (4, 28),
    "4 Servicios": (5, 29),
    "5 Catamarca vs pais": (4, 10),
    "6 Densidad e internet": (5, 29),
    "7 Censos 1869-2022": (4, 15),
    "8 Mayores de 65": (4, 10),
    "9 Salud y sexo": (5, 10),
    "10 Educacion": (5, 10),
    "11 Nivel educativo": (4, 13),
    "12 Edades": (4, 25),
    "13 Deptos Catamarca": (4, 20),
}


def tabla(rows, header_idx, last_idx):
    header = [str(c).strip() if c is not None else "" for c in rows[header_idx]]
    out = []
    for row in rows[header_idx + 1:last_idx + 1]:
        if row is None or row[0] is None:
            continue
        item = {}
        for h, v in zip(header, row):
            if not h:
                continue
            item[h] = v
        out.append(item)
    return header, out


def main():
    src = sys.argv[1] if len(sys.argv) > 1 else r"C:\Users\Mayorista\Downloads\datos_censo_2022.xlsx"
    wb = openpyxl.load_workbook(src, data_only=True)

    def rows_of(name):
        return [list(r) for r in wb[name].iter_rows(values_only=True)]

    data = {}

    h, data["totales"] = tabla(rows_of("1 Totales"), *SHEETS["1 Totales"])
    h, data["provincias"] = tabla(rows_of("2 Provincias"), *SHEETS["2 Provincias"])
    h, data["cocina"] = tabla(rows_of("3 Cocina"), *SHEETS["3 Cocina"])
    h, data["servicios"] = tabla(rows_of("4 Servicios"), *SHEETS["4 Servicios"])
    h, data["catamarcaPais"] = tabla(rows_of("5 Catamarca vs pais"), *SHEETS["5 Catamarca vs pais"])
    h, data["densidadInternet"] = tabla(rows_of("6 Densidad e internet"), *SHEETS["6 Densidad e internet"])
    h, data["censos"] = tabla(rows_of("7 Censos 1869-2022"), *SHEETS["7 Censos 1869-2022"])
    h, data["mayores65"] = tabla(rows_of("8 Mayores de 65"), *SHEETS["8 Mayores de 65"])
    h, data["saludSexo"] = tabla(rows_of("9 Salud y sexo"), *SHEETS["9 Salud y sexo"])
    h, data["educacion"] = tabla(rows_of("10 Educacion"), *SHEETS["10 Educacion"])
    h, data["nivelEducativo"] = tabla(rows_of("11 Nivel educativo"), *SHEETS["11 Nivel educativo"])
    h, data["edades"] = tabla(rows_of("12 Edades"), *SHEETS["12 Edades"])
    h, data["deptos"] = tabla(rows_of("13 Deptos Catamarca"), *SHEETS["13 Deptos Catamarca"])

    here = os.path.dirname(os.path.abspath(__file__))
    out_dir = os.path.join(os.path.dirname(here), "web", "assets")
    os.makedirs(out_dir, exist_ok=True)
    out = os.path.join(out_dir, "data.js")
    with open(out, "w", encoding="utf-8") as f:
        f.write("/* Generado por scripts/export_data.py — no editar a mano. */\n")
        f.write("window.CENSO_DATA = ")
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write(";\n")
    print("OK", out)
    for k, v in data.items():
        print(f"  {k}: {len(v)} filas")


if __name__ == "__main__":
    main()
