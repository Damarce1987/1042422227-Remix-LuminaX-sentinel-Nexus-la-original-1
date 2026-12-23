import express from "express";
import path from "path";
import cors from "cors";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // Initialize Gemini AI lazily
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return null;
    }
    return new GoogleGenAI({ apiKey });
  };

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", app: "Proyecto Identidad Soberana (PIS)" });
  });

  // API route for Gemini Geological & Mining Inference Engine
  app.post("/api/gemini/yacimientos-insight", async (req, res) => {
    try {
      const { yacimientoNombre, eraGeologica, periodoEpoca, mya, formacionGeologica, consultaPersonalizada } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          success: true,
          insight: `[SÍNTESIS GEOCIENTÍFICA OFFLINE / MODO DE CONTINGENCIA]
Yacimiento: ${yacimientoNombre || 'Yacimientos Geológicos de Colombia'}
Cronología: ${mya ? `${mya} Ma (${periodoEpoca}, ${eraGeologica})` : 'Tiempo Profundo'}
Formación Estratigráfica: ${formacionGeologica || 'Secuencias Andinas / Cratónicas'}

Análisis Tectono-Estratigráfico:
La evolución geodinámica del territorio colombiano responde a la interacción convergente entre las placas de Nazca, Caribe y Suramérica, conjugada con la acreción de arcos volcánicos y la subsidencia de cuencas de antepaís. Este depósito representa un hito fundamental en la comprensión de los ciclos de mineralización y radiación biológica neotropical.`
        });
      }

      const prompt = `Actúa como un Geocientífico, Paleontólogo y Metalogenista senior especialista en la Geología de Colombia y el Escudo Guayanés.
Proporciona un informe técnico, riguroso y conciso sobre:
- Yacimiento: ${yacimientoNombre}
- Cronología / Datación: ${mya} Ma (${periodoEpoca}, Era: ${eraGeologica})
- Formación Geológica: ${formacionGeologica}
${consultaPersonalizada ? `- Pregunta / Enfoque específico del investigador: "${consultaPersonalizada}"` : '- Proporciona: 1) Contexto paleogeográfico y geodinámico, 2) Génesis geoquímica / bioestratigráfica, 3) Modelos de datación radiométrica aplicables, y 4) Relevancia histórica y científica para Colombia.'}

Responde en español con formato estructurado, técnico y enriquecedor.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      res.json({
        success: true,
        insight: response.text || "No se pudo generar la síntesis geocientífica.",
      });
    } catch (err: any) {
      console.error("Error generating geological insight with Gemini:", err);
      res.status(500).json({ error: "Error en el motor de inferencia Gemini", details: err?.message });
    }
  });

  // Universal Gemini Proxy route to safely handle /gemini-api requests with server-side key
  app.use("/gemini-api", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(503).json({ error: "GEMINI_API_KEY no configurada en el servidor." });
      }

      const subPath = req.url.startsWith("/") ? req.url : `/${req.url}`;
      const targetUrl = `https://generativelanguage.googleapis.com${subPath}${subPath.includes("?") ? "&" : "?"}key=${apiKey}`;

      const fetchOptions: RequestInit = {
        method: req.method,
        headers: {
          "Content-Type": "application/json",
        },
      };

      if (req.method !== "GET" && req.method !== "HEAD" && req.body) {
        fetchOptions.body = JSON.stringify(req.body);
      }

      const response = await fetch(targetUrl, fetchOptions);
      const data = await response.json();
      res.status(response.status).json(data);
    } catch (err: any) {
      console.error("Error in Gemini API proxy:", err);
      res.status(500).json({ error: "Error en el proxy de Gemini", details: err?.message });
    }
  });

  // Example API route for Gemini Legal/ARCO assistant
  app.post("/api/generate-arco-notice", async (req, res) => {
    try {
      const { rightType, recipientEntity, userDetails, details } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        // Return structured template if Gemini key is not configured
        return res.json({
          success: true,
          noticeText: `SOLICITUD FORMAL DE EJERCICIO DE DERECHOS ARCO (${rightType?.toUpperCase() || 'SUPRESIÓN'})

A la atención de: ${recipientEntity || 'Entidad Responsable'}
Fecha: ${new Date().toLocaleDateString('es-ES')}

Por medio de la presente, el titular identificado como:
Nombre: ${userDetails?.fullName || '[Nombre del Titular]'}
Documento/Identificación: ${userDetails?.docId || '[Documento de Identificación]'}
Correo de contacto: ${userDetails?.email || '[Correo Electrónico]'}

HAGO SABER:
En virtud del ejercicio de mis derechos garantizados por la Ley 1581 / RGPD de protección de datos personales, solicito formalmente la ${rightType || 'cancelación/supresión'} de todos mis datos personales alojados en sus bases de datos.

Detalles específicos de la solicitud:
${details || 'Eliminación completa de registros de navegación, perfiles publicitarios y datos de contacto comercial.'}

Plazo Legal: Solicito respuesta dentro del término legal de 10 días hábiles. En caso de omisión, se procederá a interponer queja ante la entidad de supervisión correspondiente (SIC/AEPD).

Atentamente,
${userDetails?.fullName || '[Titular del Dato]'}`
        });
      }

      const prompt = `Genera un oficio formal y vinculante para ejercer el Derecho ARCO (${rightType}) ante la entidad "${recipientEntity}".
Titular: ${userDetails?.fullName}, ID: ${userDetails?.docId}, Email: ${userDetails?.email}.
Detalles adicionales: ${details}.
Incluye fundamentación jurídica bajo Ley 1581 (Colombia) / RGPD (España/UE) e imperativos de cumplimiento en 10 días.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      res.json({
        success: true,
        noticeText: response.text || "No se pudo generar el texto.",
      });
    } catch (err: any) {
      console.error("Error generating ARCO notice:", err);
      res.status(500).json({ error: "Error al generar la notificación legal.", details: err?.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`PIS Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
