import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";

// Controladores RDF (Fuseki)
import { getHabilidades, createHabilidad, deleteHabilidad } from "./controllers/habilidades.controller.js";
import { getNiveles, createNivel, deleteNivel } from "./controllers/niveles.controller.js";
import { obtenerOfertas } from "./controllers/oferta.controller.js";

// Rutas
import empresasRoutes from "./routes/empresas.js";
import usuariosOntologiaRoutes from "./routes/usuarios.ontologia.js"; // Usuarios en Fuseki (ontología)
import usuariosMongoRoutes from "./routes/usuarios.mongo.js"; // Usuarios en MongoDB (correo, password)
import ofertasRoutes from "./routes/ofertas.js";
import authRoutes from "./routes/auth.js"; // Login y registro (JWT + Mongo)

dotenv.config();

const app = express();

// =========================
// ⚙️ Middlewares
// =========================

// Permitir solicitudes desde tus orígenes locales y frontend
const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:5500",
  "http://localhost:5500",
  "http://127.0.0.1:3000",
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.error("❌ CORS bloqueado para origen:", origin);
        callback(new Error("No permitido por CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json()); // ✅ necesario para leer JSON del body

// =========================
// 🌐 Conexión a MongoDB (Railway o local)
// =========================
mongoose
  .connect(process.env.MONGO_URI || "mongodb://localhost:27017/outskilled", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ Conectado a MongoDB"))
  .catch((err) => console.error("❌ Error al conectar a MongoDB:", err));

// =========================
// 🧠 Conexión con Fuseki (Ontología RDF)
// =========================
app.get("/api/habilidades", getHabilidades);
app.post("/api/habilidades", createHabilidad);
app.delete("/api/habilidades/:id", deleteHabilidad);

app.get("/api/niveles", getNiveles);
app.post("/api/niveles", createNivel);
app.delete("/api/niveles/:id", deleteNivel);

app.get("/api/ofertas", obtenerOfertas);

// =========================
// 🚀 Rutas REST principales
// =========================
app.use("/api/empresas", empresasRoutes);
app.use("/api/usuarios", usuariosMongoRoutes); // Datos en Mongo (auth)
app.use("/api/usuario-ontologia", usuariosOntologiaRoutes); // Datos RDF (Fuseki)
app.use("/api/ofertas", ofertasRoutes);
app.use("/api/auth", authRoutes);

// =========================
// 🖥️ Inicialización del servidor
// =========================
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ Servidor API ejecutándose en http://localhost:${PORT}`);
});
