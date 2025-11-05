import express from "express";
import bcrypt from "bcrypt";
import User from "../models/user.js";
import { runUpdate } from "../utils/jenaClient.js";

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { correo, contrasena, datosOntologia } = req.body;

    const hashed = await bcrypt.hash(contrasena, 10);
    const user = await User.create({ correo, contrasena: hashed });

    // Insertar en Fuseki
    const id = `:usuario_${Date.now()}`;
    const { nombre, apellido, perfil, nivel, habilidades } = datosOntologia;

    const update = `
      PREFIX : <http://example.org/outskilled#>
      INSERT DATA {
        ${id} a :Usuario ;
          :nombreUsuario "${nombre} ${apellido}" ;
          :emailUsuario "${correo}" ;
          :perfilUsuario "${perfil}" ;
          :nivelProfesional "${nivel}" .
      }`;

    await runUpdate(update);

    // (Opcional) agregar habilidades
    if (habilidades?.length) {
      for (const hab of habilidades) {
        const insertHab = `
          PREFIX : <http://example.org/outskilled#>
          INSERT DATA { ${id} :tieneHabilidad :${hab} . }`;
        await runUpdate(insertHab);
      }
    }

    res.json({ ok: true, message: "Usuario registrado en Mongo y Fuseki" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

export default router;
