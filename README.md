# 🌌 El Multiverso del AFND

**El Multiverso del AFND** (Automata Finitos No Deterministas) es una aplicación web educativa interactiva diseñada con una estética **Cyberpunk / Sci-Fi** para enseñar y simular visualmente la teoría detrás del No-Determinismo, las transiciones épsilon (ε-AFND) y el algoritmo matemático de conversión a AFD (Construcción de Subconjuntos).

La característica principal es la analogía de los **"Universos Paralelos"**. Cuando un Autómata Finito No Determinista se divide en múltiples posibilidades simultáneas, el estudiante puede observar de forma interactiva ("en paralelo") cada línea temporal, viendo cuáles ramas colapsan por error (universos muertos) y cuáles alcanzan los estados de aceptación.

---

## 🚀 Características del Simulador

### 1. Panel de Entrada de Cintas
- Admite entradas de cadenas binarias sobre el alfabeto $\Sigma = \{0, 1\}$.
- Permite la ejecución continua (**Simular**) o paso a paso (**Paso a Paso**).
- Soporta control interactivo de velocidad del flujo.

### 2. Reconocimiento de Patrón
- El AFND principal reconoce el lenguaje de cadenas terminado en `01`.
- Transiciones definidas:
  - $q_0 \xrightarrow{0} \{q_0, q_1\}$ (Fisión de Universos paralelos)
  - $q_0 \xrightarrow{1} \{q_0\}$
  - $q_1 \xrightarrow{1} \{q_2\}$ (Estado de Aceptación)

### 3. Modo Épsilon ($\epsilon$-AFND)
- Opción de habilitar transiciones cuánticas invisibles.
- Añade un túnel automático gratuito desde $q_2 \xrightarrow{\epsilon} q_0$, permitiendo computar clausuras épsilon visualmente de forma interactiva.

### 4. Visualización Gráfica Interactiva (Cytoscape.js)
- Panel de simulación interactiva con iluminaciones dinámicas.
- Estados activos resaltados en **Verde de Éxito**, estados inactivos en cian sombreado y los de aceptación destacados dinámicamente.
- Incorpora también el **AFD Determinista Equivalente** renderizado bajo leyes de sincronismo estricto.

### 5. Consola Multiversal de Dimensiones
- Detalla cronológicamente la historia de cada universo paralelo activo.
- Marca los caminos fallidos ("Colapso [Red]") y las líneas de éxito ("¡ÉXITO $q_2$!").

### 6. Cuadro Educativo & Oráculo de IA (Gemini API)
- Explica de forma amigable y amena el viaje del autómata usando la metáfora del multiverso de ciencia ficción y rigurosidad computacional.
- Provee un tutor interactivo con un sintonizador del Oráculo que responde preguntas académicas sobre lenguaje formal y autómatas en tiempo real.

### 7. Dashboard de Aprendizaje Integrado
- **Modo Estudiante:** Con un tutorial interactivo paso a paso guiado y análisis predictivo de pistas.
- **Modo Profesor:** Permite crear ejercicios personalizados con soluciones pre-definidas y evaluar de forma automatizada las predicciones lógicas de los alumnos. Genera también secuencias binarias aleatorias.
- **Analytics:** Mide errores cometidos, notas acumulativas de la sesión, estados del multiverso habitados y el tiempo transcurrido en el laboratorio.

---

## 🛠️ Tecnologías Utilizadas

- **Framework:** [React 19](https://react.dev/) + [Vite](https://vite.dev/)
- **Estilo:** [Tailwind CSS v4](https://tailwindcss.com/) (Tema Immersive UI Cyber)
- **Visualización de Grafos:** [Cytoscape.js](https://js.cytoscape.org/)
- **Animaciones:** [Framer Motion / Motion](https://motion.dev/)
- **API de Inteligencia Artificial:** [Google GenAI SDK (@google/genai)](https://www.npmjs.com/package/@google/genai) con modelo Gemini 3.5 Flash
- **Servidor Backend:** [Express.js](https://expressjs.com/) (Node.js en CJS / ESM para balanceo y proxies seguros de claves API)

---

## 📦 Desarrollo y Ejecución Local

Sigue los siguientes comandos para iniciar el compilador simulador en tu propio laboratorio local:

### 1. Clonar el repositorio
```bash
git clone https://github.com/tu-usuario/el-multiverso-del-afnd.git
cd el-multiverso-del-afnd
```

### 2. Configurar Variables de Entorno
Crea un archivo `.env` en la raíz del proyecto. Agrega tu clave de API para activar el oráculo educativo con Gemini:
```env
GEMINI_API_KEY="TU_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
```

### 3. Instalar las dependencias
```bash
npm install
```

### 4. Ejecutar el Servidor de Desarrollo
```bash
npm run dev
```
La aplicación se servirá en el host local central: `http://localhost:3000`.

### 5. Compilar para Producción
```bash
npm run build
npm run start
```

---

## 🎓 Conclusión Teórica de la Conversión (Subconjuntos)

La equivalencia lógica entre el AFND y el AFD radica en la **Construcción de Subconjuntos**. Mientras que el AFND tiene la libertad de explorar múltiples caminos simultáneos (superposición cuántica), el AFD simula este comportamiento agrupando el conjunto completo de estados que el AFND puede ocupar en un momento dado en superestados únicos:

- Estado **A** representa $\{q_0\}$
- Estado **B** representa $\{q_0, q_1\}$
- Estado **C** representa $\{q_0, q_2\}$

¡Esperamos que disfrutes del viaje computacional a través de las infinitas dimensiones del multiverso teórico! 🌌🤖
