import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fetch from "node-fetch";

const server = new McpServer({
  name: "dolar-argentina",
  version: "1.0.0",
});

// Tool: todos los tipos de cambio
server.tool(
  "get_dolar_prices",
  "Obtiene todos los tipos de cambio del dólar en Argentina (blue, oficial, MEP, CCL, crypto)",
  {},
  async () => {
    const res = await fetch("https://dolarapi.com/v1/dolares");
    const data = await res.json();
    return {
      content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    };
  },
);

// Tool: solo el blue
server.tool(
  "get_dolar_blue",
  "Obtiene el precio actual del dólar blue",
  {},
  async () => {
    const res = await fetch("https://dolarapi.com/v1/dolares/blue");
    const data = await res.json();
    return {
      content: [
        {
          type: "text",
          text: `Dólar Blue — Compra: $${data.compra} | Venta: $${data.venta} | Actualizado: ${data.fechaActualizacion}`,
        },
      ],
    };
  },
);

// Tool: dólar oficial
server.tool(
  "get_dolar_oficial",
  "Obtiene el precio del dólar oficial",
  {},
  async () => {
    const res = await fetch("https://dolarapi.com/v1/dolares/oficial");
    const data = await res.json();
    return {
      content: [
        {
          type: "text",
          text: `Dólar Oficial — Compra: $${data.compra} | Venta: $${data.venta} | Actualizado: ${data.fechaActualizacion}`,
        },
      ],
    };
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
