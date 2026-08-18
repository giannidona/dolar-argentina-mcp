#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const { version } = JSON.parse(
  readFileSync(new URL("./package.json", import.meta.url), "utf8"),
);

const API = "https://dolarapi.com/v1/dolares";
const TIMEOUT_MS = 8000;

const CASAS = [
  "oficial",
  "blue",
  "bolsa",
  "contadoconliqui",
  "mayorista",
  "cripto",
  "tarjeta",
];

const pesos = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 2,
});

const dolares = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

/**
 * dolarapi puede tardar o estar caída. Sin timeout la tool queda colgada para
 * siempre y el cliente MCP no recibe nunca una respuesta.
 */
async function pedir(ruta = "") {
  const res = await fetch(`${API}${ruta}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { accept: "application/json" },
  });

  if (!res.ok) {
    throw new Error(`dolarapi.com respondió ${res.status} ${res.statusText}`);
  }

  return res.json();
}

/** La API puede devolver null en un valor puntual; no queremos imprimir "$undefined". */
function monto(valor, formato = pesos) {
  return typeof valor === "number" ? formato.format(valor) : "s/d";
}

/** El punto medio entre compra y venta, que es como se suele citar "el precio". */
function promedio(compra, venta) {
  return typeof compra === "number" && typeof venta === "number"
    ? (compra + venta) / 2
    : null;
}

function fecha(iso) {
  const d = new Date(iso ?? "");
  return Number.isNaN(d.getTime())
    ? "sin fecha"
    : d.toLocaleString("es-AR", {
        timeZone: "America/Argentina/Buenos_Aires",
        dateStyle: "short",
        timeStyle: "short",
      });
}

const texto = (t) => ({ content: [{ type: "text", text: t }] });

/**
 * Devolver isError deja que el modelo vea qué pasó y lo cuente, en vez de que
 * la excepción se pierda como un fallo opaco del servidor.
 */
const falla = (e) => ({
  content: [
    { type: "text", text: `No se pudo consultar la cotización: ${e.message}` },
  ],
  isError: true,
});

const server = new McpServer({ name: "dolar-argentina", version });

server.tool(
  "get_dolar_prices",
  "Obtiene todos los tipos de cambio del dólar en Argentina (oficial, blue, MEP/bolsa, CCL, mayorista, cripto y tarjeta)",
  {},
  async () => {
    try {
      const data = await pedir();
      const filas = data.map(
        (c) =>
          `${c.nombre}: compra ${monto(c.compra)} · venta ${monto(c.venta)} · promedio ${monto(promedio(c.compra, c.venta))}`,
      );
      return texto(
        `Cotizaciones del dólar en Argentina\n\n${filas.join("\n")}\n\nActualizado: ${fecha(data[0]?.fechaActualizacion)}`,
      );
    } catch (e) {
      return falla(e);
    }
  },
);

server.tool(
  "get_dolar_blue",
  "Obtiene el precio actual del dólar blue",
  {},
  async () => {
    try {
      const d = await pedir("/blue");
      return texto(
        `Dólar Blue — Compra: ${monto(d.compra)} | Venta: ${monto(d.venta)} | Promedio: ${monto(promedio(d.compra, d.venta))} | Actualizado: ${fecha(d.fechaActualizacion)}`,
      );
    } catch (e) {
      return falla(e);
    }
  },
);

server.tool(
  "get_dolar_oficial",
  "Obtiene el precio del dólar oficial",
  {},
  async () => {
    try {
      const d = await pedir("/oficial");
      return texto(
        `Dólar Oficial — Compra: ${monto(d.compra)} | Venta: ${monto(d.venta)} | Promedio: ${monto(promedio(d.compra, d.venta))} | Actualizado: ${fecha(d.fechaActualizacion)}`,
      );
    } catch (e) {
      return falla(e);
    }
  },
);

server.tool(
  "convert_currency",
  "Convierte un monto entre pesos argentinos y dólares usando la cotización del momento",
  {
    amount: z.number().positive().describe("Monto a convertir"),
    from: z
      .enum(["ARS", "USD"])
      .describe("Moneda de origen: ARS para pesos, USD para dólares"),
    casa: z
      .enum(CASAS)
      .default("blue")
      .describe("Tipo de cambio a usar. Por defecto, blue"),
  },
  async ({ amount, from, casa }) => {
    try {
      const d = await pedir(`/${casa}`);

      // Comprar dólares se paga a la venta de la casa; venderlos se cobra a la compra.
      const tasa = from === "ARS" ? d.venta : d.compra;
      if (typeof tasa !== "number" || tasa <= 0) {
        throw new Error(`la cotización "${casa}" no tiene un valor usable`);
      }

      const resultado =
        from === "ARS"
          ? { valor: amount / tasa, formato: dolares }
          : { valor: amount * tasa, formato: pesos };

      const origen = from === "ARS" ? pesos.format(amount) : dolares.format(amount);
      const lado = from === "ARS" ? "venta" : "compra";

      return texto(
        `${origen} = ${monto(resultado.valor, resultado.formato)}\n` +
          `Cotización usada: ${d.nombre} (${lado} ${monto(tasa)}) · ${fecha(d.fechaActualizacion)}`,
      );
    } catch (e) {
      return falla(e);
    }
  },
);

await server.connect(new StdioServerTransport());
