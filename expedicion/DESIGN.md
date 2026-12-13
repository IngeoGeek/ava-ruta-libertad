---
name: Ruta de la Libertad · Expedición
description: Mapa de aprendizaje y editor para docentes
colors:
  navy: "#102e4c"
  ink: "#132f4b"
  gold: "#ffca39"
  paper: "#fffdf7"
  sky: "#e6f3ff"
  green: "#0b8757"
typography:
  title:
    fontFamily: "Baloo 2, Nunito, sans-serif"
    fontSize: "24px"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Nunito, sans-serif"
    fontSize: "16px"
    fontWeight: 700
    lineHeight: 1.4
rounded:
  field: "10px"
  action: "15px"
  panel: "16px"
spacing:
  small: "8px"
  medium: "12px"
  large: "24px"
components:
  navigation:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.paper}"
  field:
    padding: "9px 11px"
    rounded: "{rounded.field}"
  mission:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  action:
    rounded: "{rounded.action}"
    padding: "10px 15px 12px"
  step:
    backgroundColor: "{colors.sky}"
    padding: "7px 11px"
---

# Ruta de la Libertad · Expedición

## Overview

El estudiante elige una misión en un paisaje ilustrado. Kuntur presenta la ayuda y la ficha de la misión reúne el objetivo, los recursos y las estaciones. El creador prioriza la edición y muestra una copia interactiva del resultado.

## Colors

El azul oscuro sostiene el menú y los rótulos del mapa. El dorado destaca el destino elegido y la acción principal. Las marcas de verificación verdes, los números y los candados distinguen el estado de las misiones incluso sin percibir el color.

## Typography

Baloo 2 da forma a títulos y acciones principales. Nunito identifica controles y facilita leer las fuentes y las opciones. Ambas familias están integradas en la distribución de base.

## Layout

En escritorio el mapa ocupa la columna flexible y la ficha queda a la derecha. La ficha pasa debajo en formato vertical o hasta 900 px. A 790 px cambian las coordenadas y el menú del estudiante. En el editor, la previsualización tiene su propia pantalla hasta 980 px y las herramientas pasan a un selector hasta 750 px.

## Elevation & Depth

Una sombra separa cabecera, ficha y mensajes del paisaje. El marcador seleccionado crece y recibe una flecha. Se respeta la preferencia de movimiento reducido.

## Shapes

Círculos para las misiones y rectángulos redondeados para ilustraciones, opciones de respuesta y superficies de lectura. Los iconos de actividades comparten un trazo redondeado.

## Components

- La línea de la ruta y los destinos usan el mismo conjunto de coordenadas.
- La ficha reserva espacio al número de misión y las flechas. El botón principal sigue visible al desplazar la lista.
- El diálogo de reto conserva el fragmento, su procedencia y las opciones durante el reintento. Explica el acierto y enlaza la bitácora.
- La vista del docente separa el progreso de prueba del progreso real.

## Do's and Don'ts

Conserva los nombres accesibles y los indicadores de foco. Comprueba títulos largos, cada dirección del desplazamiento y el retorno a la actividad actual. Evita presentar el paisaje o las imágenes interpretativas como evidencia histórica o cartográfica.
