import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini safely
let ai: GoogleGenAI | null = null;
function getAI() {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY is not defined. AI panel will return simulated feedback.");
      return null;
    }
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return ai;
}

// API endpoint to get AI explanation
app.post("/api/explain", async (req, res) => {
  const { action, inputString, steps, currentStep, activeStates, mode } = req.body;

  try {
    const gemini = getAI();
    
    // System instruction to ensure consistent professional persona in Spanish
    const systemInstruction = 
      "Eres la Inteligencia Artificial del 'Multiverso del AFND', un Oráculo cibernético de la computación teórica. " +
      "Tu misión es educar a estudiantes de ingeniería de software sobre Autómatas Finitos No Deterministas (AFND), " +
      "su asombrosa característica de explorar múltiples caminos simultáneos (como universos paralelos) y cómo se convierten matemáticamente a AFD. " +
      "Responde en español de forma detallada, explicativa y estructurada. Usa formato Markdown. " +
      "Explica usando la metáfora del 'multiverso' (fisión de universos, colapso de estado, líneas temporales muertas) combinada con rigurosidad académica.";

    let prompt = "";
    if (action === "explain_simulation") {
      prompt = `El usuario ha simulado la cadena "${inputString}" en un ${mode === 'epsilon' ? 'Epsilon-AFND (ε-AFND)' : 'AFND'} que reconoce cadenas binarias que terminan en '01'.
Detalles de la máquina:
- Estados: q0 (inicio), q1, q2 (aceptación).
- Transiciones:
  * q0 --0--> {q0, q1} (¡aquí ocurre la fisión de universos paralelas!)
  * q0 --1--> {q0}
  * q1 --1--> {q2}
  ${mode === 'epsilon' ? '* Transición épsilon (ε): q2 con ε puede saltar de vuelta a q0 instantáneamente sin consumir símbolos.' : ''}

La secuencia de estados activos simulados en cada paso fue:
${JSON.stringify(steps, null, 2)}

Por favor, explica detalladamente el viaje del autómata:
1. Determina si la cadena es ACEPTADA o RECHAZADA (si al menos uno de los universos llegó y se mantuvo en el estado final en el último símbolo). Explica el por qué exacto.
2. Analiza los caminos que tomaron los universos. ¿Qué bifurcaciones fueron exitosas? ¿Cuáles fueron 'universos apagados/muertos' (ramas que fallaron o no progresaron)?
3. Brinda una moraleja o recomendación académica amena para comprender el no-determinismo.`;
    } else if (action === "explain_step") {
      prompt = `El usuario está ejecutando la simulación paso a paso de la cadena "${inputString}".
Están actualmente en el paso ${currentStep + 1} de ${inputString.length} (procesando el carácter '${inputString[currentStep]}').
Estados activos en esta iteración del multiverso: ${JSON.stringify(activeStates)}.
Explica qué transiciones se dispararon en este milisegundo temporal. Explica brevemente por qué el autómata bifurcó o permaneció igual, animando al estudiante.`;
    } else if (action === "explain_conversion") {
      prompt = `El usuario está observando la tabla de conversión de AFND a AFD (Construcción de Subconjuntos).
El AFND original es:
- Estado inicial: {q0}
- q0 --0--> {q0, q1}
- q0 --1--> {q0}
- q1 --1--> {q2} (Aceptación)
- q2 --(ninguno)--> {} (O en modo epsilon-AFND, q2 --ε--> {q0})

Explica cómo funciona la 'Construcción de Subconjuntos' (Subset Construction).
Destaca:
1. Cómo cada macro-estado del AFD (por ejemplo {q0, q1}) representa la superposición de todos los universos posibles del AFND en un instante dado.
2. Por qué esto remueve el no-determinismo al simular todas las posibilidades de forma combinatoria en un solo camino seguro.
3. El proceso de cálculo paso a paso de las transiciones de la tabla que están viendo.`;
    } else {
      prompt = `Explica conceptualmente qué es un Autómata Finito No Determinista (AFND), cómo se diferencia de un AFD (Finito Determinista) y por qué la analogía de universos paralelos y del multiverso de películas de ciencia ficción es perfecta para entender el paralelismo lógico que realiza un AFND de manera instantánea.`;
    }

    if (!gemini) {
      // Return high-quality, fallback mock text centered in the requested domain if API key is not present.
      return res.json({
        text: `### 🌌 Modo de Información Oráculo Integrado (Simulado)

El oráculo ha analizado tu estado en el **Multiverso del AFND**. Aquí está la lección del compilador:

1. **¿Qué es el AFND?**
   Representa la libertad de escoger múltiples caminos ante una sola entrada. Al leer un \`0\` desde \`q0\`, el autómata no duda: ¡envía copias de sí mismo a \`q0\` y a \`q1\`! Son dos realidades paralelas coexistiendo.
   
2. **Estado de la Cadena \`"${inputString || ""}"\`:**
   - La cadena es procesada de forma multiversal.
   - En el estado final, si al menos un avatar del autómata habita en la región de aceptación \`q2\`, la cadena completa es **Aceptada**.
   - Los caminos fallidos se desvanecen en el vacío sideral de "universos rechazados".

3. **Construcción de Subconjuntos (Subset Construction):**
   Para volver determinista este caos de dimensiones, agrupamos los conjuntos de posibles estados ocupados en "superestados" únicos. Por ejemplo, el conjunto \`{q0, q1}\` se convierte en un solo nodo del AFD. Así, un solo camino recorre la superposición sin necesidad de clonarse.`
      });
    }

    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: "Failed to generate explanation from Gemini", details: error.message });
  }
});

// API endpoint for general introduction or welcome message
app.get("/api/welcome", async (req, res) => {
  try {
    const gemini = getAI();
    if (!gemini) {
      return res.json({
        text: `### 🌌 ¡Bienvenido al Multiverso del AFND!

Soy tu Oráculo Cibernético asistente. Te guiaré en el aprendizaje de la teoría de autómatas.

**Cómo Empezar:**
1. Escribe una cadena binaria (ej. \`0101\`) en el **Panel de Entrada**.
2. Dale a **Simular** o **Paso a Paso** para ver cómo el autómata se bifurca en ramas del multiverso.
3. Observa los colores: **Verde** para estados habitados y activados, **Rojo** para universos que sufrieron un colapso (caminos muertos), y transiciones animadas con Cytoscape.js.
4. Toca **Convertir a AFD** para revelar la transformación por construcción de subconjuntos de forma interactiva.`
      });
    }

    const systemInstruction = "Eres el oráculo guía del Multiverso del AFND. Da la bienvenida con misterio de ciencia ficción y rigurosidad matemática.";
    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash",
      contents: "Genera una bienvenida y una brevísima explicación (3 viñetas) de lo que el estudiante puede hacer en el 'Multiverso del AFND'. Sé animado.",
      config: {
        systemInstruction
      }
    });

    res.json({ text: response.text });
  } catch (e: any) {
    res.json({
      text: "### 🌌 Bienvenido al Multiverso del AFND\n\nPrueba a simular una cadena binaria para comenzar tu instrucción teórica sobre autómatas."
    });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
