# Cerverolandia · Cita previa: antes y después

Web de ejemplo para un ayuntamiento ficticio, **Cerverolandia**. Reproduce el caso práctico «Rediseño del portal de cita previa»: cada uno de los siete problemas del estudio se muestra con su versión anterior y su versión nueva, y las dos se pueden probar.

Página publicada: https://ricardocervero.github.io/cerverolandia-cita-previa/

## Qué hay en la web

| Caso | Problema del estudio | Solución mostrada | Principio |
| --- | --- | --- | --- |
| 1 | Identificación con tres opciones iguales y textos técnicos | Una opción recomendada y el resto plegado | Nielsen 2 y 8, ley de Hick |
| 2 | «Error 0x80092013» sin acción posible | Causa, tres salidas, teléfono y detalle técnico plegado | Nielsen 9 |
| 3 | 60 huecos en una lista y días sin citas que no se distinguen | Calendario mensual, días rayados, horas agrupadas, teclado | Nielsen 1 y 6, WCAG 1.4.1 |
| 4 | Confirmar y Cancelar iguales, pegados, y cancelar sin preguntar | Jerarquía, separación de 16 px y diálogo de confirmación | Nielsen 3 y 5, ley de Fitts |
| 5 | Enlaces del pie de 12 px muy juntos | 44 px de alto, 8 px de separación, letra de 16 px | Ley de Fitts, WCAG 2.5.8 |
| 6 | Solo «Operación realizada» | Justificante con código, descarga, archivo .ics y correo | Nielsen 1 y 10 |
| 7 | El lector de pantalla no anuncia los errores | Resumen con foco, `aria-invalid`, `aria-describedby` y regiones vivas | WCAG 3.3.1 y 4.1.3 |

Debajo de los casos hay seis bloques de método que responden a las preguntas del estudio:

1. Tabla de heurísticas de Nielsen incumplidas, una por problema.
2. Ley de Hick aplicada a la identificación, con las cuentas.
3. Ley de Fitts con tamaños y separaciones concretos.
4. Tabla de criterios WCAG, qué falla y cómo se corrige.
5. Plan de test de usabilidad: 3 tareas, de 6 a 8 participantes, métricas, SUS y criterio medible (abandono del 38 % al 15 % o menos).
6. Bocetos de texto de la pantalla de selección de hueco y de la de confirmación.

## Cómo se ha construido

- HTML5 semántico, sin frameworks ni dependencias.
- CSS Mobile First: los estilos base son los del móvil y se amplían con `min-width` (560, 720 y 900 px).
- Tema claro, oscuro o automático, guardado en `localStorage`.
- Un solo script, `js/app.js`, con una función por demo.
- La versión «antes» está hecha mal a propósito (letra pequeña, gris sobre gris, botones pegados) para que la comparación se vea. La versión «después» usa el estilo de la propia web.

## Accesibilidad de la propia web

- Enlace «Saltar al contenido» y un solo `h1`.
- Foco visible de 3 px en todos los controles.
- Calendario operable con teclado (flechas, Inicio y Fin).
- Los días sin citas se distinguen por rayado y guion, no solo por color.
- Mensajes de estado en regiones `role="status"` y `role="alert"`.
- Respeta `prefers-reduced-motion` y `prefers-color-scheme`.
- Sin scroll lateral desde 320 px de ancho.

## Pruebas realizadas

- `html-validate` sin errores.
- Playwright con Chrome: sin desbordes a 320, 360, 390, 768 y 1366 px, sin errores de consola, y comprobación de las interacciones de los siete casos.
- Las celdas del calendario miden 48 px de alto y entre 36 y 46 px de ancho según el móvil.
- Las capturas de la carpeta `capturas/` salen de esas pruebas, en móvil (390 px) y en escritorio (1366 px), con tema claro y oscuro.

## Qué es dato y qué es objetivo

Los datos del estudio (38 % de abandono, 15 % de mayores de 65 años, 40 personas) vienen del enunciado. El 15 % de abandono tras el rediseño es un **objetivo** que habría que comprobar con el test de usabilidad. La ley de Hick se presenta como modelo teórico, no como medición. Cerverolandia, su oficina y el teléfono 900 123 456 son inventados.

## Estructura

```
index.html
css/styles.css
js/app.js
capturas/        capturas de móvil y escritorio
README.md
```

## Probar en local

```
python -m http.server 8000
```

Después abre http://localhost:8000. También funciona abrir `index.html` con doble clic.

## Publicar en GitHub

```
git init -b main
git add .
git commit -m "feat: web de cita previa de Cerverolandia, antes y después"
git remote add origin https://github.com/RICARDOCERVERO/cerverolandia-cita-previa.git
git push -u origin main
```

Después, en el repositorio: **Settings, Pages, Source: Deploy from a branch, rama `main`, carpeta `/ (root)`, Save**. La web queda en https://ricardocervero.github.io/cerverolandia-cita-previa/ en 1 o 2 minutos.
