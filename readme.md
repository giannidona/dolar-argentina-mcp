# 🇦🇷 dolar-argentina MCP

> Real-time Argentine dollar exchange rates for Claude — blue, oficial, MEP, CCL, cripto and more.

[![npm version](https://img.shields.io/npm/v/dolar-argentina-mcp)](https://www.npmjs.com/package/dolar-argentina-mcp)
[![license](https://img.shields.io/npm/l/dolar-argentina-mcp)](LICENSE)

---

## ¿Qué es esto?

Un servidor [MCP (Model Context Protocol)](https://modelcontextprotocol.io) que le da a Claude acceso en tiempo real a los tipos de cambio del dólar en Argentina. Una vez instalado, Claude puede consultar precios actualizados automáticamente cuando trabajás con presupuestos, tablas comparativas, conversiones y cualquier análisis que involucre divisas.

---

## Instalación

### Requisitos

- [Node.js](https://nodejs.org) v18 o superior
- [Claude Desktop](https://claude.ai/download)

### 1. Abrí el config de Claude

**Claude Desktop → Settings → Developer → Edit Config**

### 2. Pegá esto en el archivo

```json
{
  "mcpServers": {
    "dolar-argentina": {
      "command": "npx",
      "args": ["-y", "dolar-argentina-mcp"]
    }
  }
}
```

> Si ya tenés otros MCPs configurados, agregá solo el bloque `"dolar-argentina"` dentro de `"mcpServers"`.

### 3. Reiniciá Claude Desktop

Cerrá completamente (Cmd+Q en Mac / Alt+F4 en Windows) y volvé a abrir. El servidor debería aparecer activo en Settings → Developer.

Eso es todo. No hace falta clonar el repo ni instalar nada manualmente — `npx` se encarga de bajarlo y mantenerlo actualizado.

---

## Tools disponibles

| Tool                | Descripción                                                                     |
| ------------------- | ------------------------------------------------------------------------------- |
| `get_dolar_prices`  | Todos los tipos de cambio (oficial, blue, MEP, CCL, mayorista, cripto, tarjeta) |
| `get_dolar_blue`    | Precio actual del dólar blue (compra / venta / promedio)                        |
| `get_dolar_oficial` | Precio actual del dólar oficial (compra / venta / promedio)                     |
| `convert_currency`  | Convierte un monto entre ARS y USD a la cotización del momento                  |

`convert_currency` toma tres parámetros: `amount` (número positivo), `from`
(`ARS` o `USD`) y `casa` (opcional, `blue` por defecto). Usa el lado correcto
de la cotización: compra si vendés dólares, venta si los comprás.

**Ejemplo de respuesta de `get_dolar_prices`:**

```
Cotizaciones del dólar en Argentina

Oficial: compra $ 1.465,00 · venta $ 1.515,00 · promedio $ 1.490,00
Blue: compra $ 1.535,00 · venta $ 1.555,00 · promedio $ 1.545,00
Bolsa: compra $ 1.514,20 · venta $ 1.521,00 · promedio $ 1.517,60
Contado con liquidación: compra $ 1.574,50 · venta $ 1.575,50 · promedio $ 1.575,00
Mayorista: compra $ 1.486,00 · venta $ 1.495,00 · promedio $ 1.490,50
Cripto: compra $ 1.578,61 · venta $ 1.582,73 · promedio $ 1.580,67
Tarjeta: compra $ 1.904,50 · venta $ 1.969,50 · promedio $ 1.937,00

Actualizado: 18/8/26, 3:00 p. m.
```

El promedio es el punto medio entre compra y venta, que es como se suele citar
"el precio" de cada dólar.

**Ejemplo de `convert_currency`:**

```
US$ 100,00 = $ 153.500,00
Cotización usada: Blue (compra $ 1.535,00) · 18/8/26, 5:56 p. m.
```

---

## Uso recomendado

Para que Claude consulte los precios automáticamente sin que tengas que pedirlo cada vez, agregá esto en **Claude → Settings → Profile → Personal preferences**:

```
Cuando trabajés con presupuestos, precios o tablas comparativas en pesos y dólares,
consultá siempre el MCP dolar-argentina para usar los valores actualizados del día
(blue, oficial, MEP, etc.) sin que yo tenga que pedirlo explícitamente.
```

---

## Ejemplos de uso

Una vez instalado, podés pedirle a Claude cosas como:

- _"Hacé una tabla comparativa de estos servicios en USD y pasalos a pesos al blue y al oficial"_
- _"¿Cuánto sale este producto en dólares al precio de hoy?"_
- _"Armá un presupuesto en ARS usando el dólar MEP"_
- _"¿Cuánto es $500 USD al blue ahora mismo?"_

---

## Fuente de datos

Los precios se obtienen de [dolarapi.com](https://dolarapi.com), actualizados en tiempo real.

---

## Contribuciones

¡PRs y feedback bienvenidos! Si encontrás algún bug o querés sugerir una nueva feature, abrí un [issue](https://github.com/giannidona/dolar-argentina-mcp/issues).

---

## Licencia

MIT
