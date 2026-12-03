# Sistema de censo de salud escolar

Sistema web y móvil que desarrollé para el Centro de Salud Chambo (Ecuador), entre septiembre de 2024 y diciembre de 2025.

> Este repositorio contiene una copia del código para mostrar el proyecto. No incluye datos de estudiantes ni claves.

## El problema

El censo de salud escolar se registraba a mano, en fichas de papel.

## La solución

- **Aplicación móvil:** funciona sin internet y luego envía los datos al servidor.
- **Plataforma web:** permite administrar, ver y analizar la información.
- **Panel de gráficos:** muestra los resultados con gráficos interactivos.
- **Carga desde Excel:** detecta datos repetidos y campos vacíos.
- **Acceso por roles:** cada persona ve solo lo que le corresponde.

Módulos: alimentación y nutrición, vacunación, tamizaje visual, salud oral, salud mental, e higiene y saneamiento.

## Tecnologías

| Parte | Herramientas |
|---|---|
| Móvil | Flutter, Dart, SQLite |
| Web | React, Node.js, Recharts |
| Base de datos | PostgreSQL |
| Pruebas y validación de datos | JMeter, k6, Python (Pandas) |
| Metodología | Mobile-D |

## Carpetas

- `censo_salud`: aplicación móvil
- `censo-salud-web`: plataforma web
- `backend-censo-nuevo`: servidor

## Autora

Michelle Silva · [LinkedIn](https://www.linkedin.com/in/michelle-silva-70b902284)
