import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.js";
import { runUpdate } from "../utils/jenaClient.js";

const router = express.Router();

// ============================
// 🧩 Registro de usuario o empresa
// ============================
router.post("/register", async (req, res) => {
  try {
    const { correo, contrasena, role, datos } = req.body;

    // Validar campos
    if (!correo || !contrasena || !role)
      return res.status(400).json({ error: "Faltan campos requeridos" });

    const existingUser = await User.findOne({ correo });
    if (existingUser)
      return res.status(400).json({ error: "El correo ya está registrado" });

    // Encriptar contraseña
    const hashedPassword = await bcrypt.hash(contrasena, 10);

    // Crear usuario en Mongo
    const mongoUser = await User.create({
      correo,
      contrasena: hashedPassword,
      role,
    });

    // ============================
    // 🔗 Crear recurso en Fuseki
    // ============================
    const jenaId = `:${role}_${mongoUser._id}`;
    let insertQuery = "";

    if (role === "usuario") {
      const { nombre, apellido, telefono, perfil, nivelProfesional, habilidades } = datos;
      insertQuery = `
        PREFIX : <http://example.org/outskilled#>
        PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
        INSERT DATA {
          ${jenaId} rdf:type :Usuario ;
                     :nombre_usuario "${nombre}" ;
                     :apellido_usuario "${apellido}" ;
                     :telefono_usuario "${telefono}" ;
                     :perfil_profesional_usuario "${perfil}" ;
                     :nivelProfesional :${nivelProfesional} .
          ${habilidades
            .map((h) => `${jenaId} :tieneHabilidad :${h} .`)
            .join("\n")}
        }
      `;
    } else if (role === "empresa") {
      const { nombre, nit, telefono } = datos;
      insertQuery = `
        PREFIX : <http://example.org/outskilled#>
        PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
        INSERT DATA {
          ${jenaId} rdf:type :Empresa ;
                     :nombre_empresa "${nombre}" ;
                     :nit_empresa "${nit}" ;
                     :telefono_empresa "${telefono}" .
        }
      `;
    }

    await runUpdate(insertQuery);

    // Guardar ID RDF en Mongo
    mongoUser.jenaId = jenaId.replace(":", "");
    await mongoUser.save();

    res.status(201).json({
      message: "Usuario registrado correctamente",
      user: { correo: mongoUser.correo, role: mongoUser.role, jenaId: mongoUser.jenaId },
    });
  } catch (err) {
    console.error("❌ Error en registro:", err);
    res.status(500).json({ error: "Error al registrar el usuario", detalle: err.message });
  }
});

// ============================
// 🔐 Login de usuario/empresa
// ============================
router.post("/login", async (req, res) => {
  try {
    const { correo, contrasena } = req.body;

    const user = await User.findOne({ correo });
    if (!user) return res.status(400).json({ error: "Usuario no encontrado" });

    const isMatch = await bcrypt.compare(contrasena, user.contrasena);
    if (!isMatch) return res.status(400).json({ error: "Contraseña incorrecta" });

    // Generar token JWT
    const token = jwt.sign(
      { id: user._id, role: user.role, jenaId: user.jenaId },
      process.env.JWT_SECRET || "supersecret",
      { expiresIn: "8h" }
    );

    res.json({
      message: "Inicio de sesión exitoso",
      token,
      user: {
        id: user._id,
        correo: user.correo,
        role: user.role,
        jenaId: user.jenaId,
      },
    });
  } catch (err) {
    console.error("❌ Error en login:", err);
    res.status(500).json({ error: "Error al iniciar sesión", detalle: err.message });
  }
});

export default router;
