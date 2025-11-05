import express from "express";
import { runQuery, runUpdate } from "../utils/jenaClient.js";

const router = express.Router();

// Obtener todos los usuarios
router.get("/", async (req, res) => {
  const query = `
    PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
    PREFIX : <http://example.org/outskilled#>
    SELECT ?usuario ?nombre ?email ?perfil ?experiencia ?cv
    WHERE {
      ?usuario rdf:type :Usuario ;
              :nombreUsuario ?nombre ;
              :emailUsuario ?email ;
              :perfilUsuario ?perfil ;
              :experienciaUsuario ?experiencia ;
              :cvUsuario ?cv .
    }
  `;
  try {
    const data = await runQuery(query);
    const results = data.results.bindings.map(b => ({
      id: b.usuario.value,
      nombre: b.nombre.value,
      email: b.email.value,
      perfil: b.perfil.value,
      experiencia: b.experiencia.value
    }));
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: "Error al consultar Fuseki", detalle: err.message });
  }
});

// Obtener usuario por ID
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  const query = `
    PREFIX : <http://example.org/outskilled#>
    SELECT ?nombre ?email ?perfil ?experiencia
    WHERE {
      :${id} a :Usuario ;
            :nombre_usuario ?nombre ;
            :email_usuario ?email ;
            :perfil_usuario ?perfil ;
            :experiencia_usuario ?experiencia .
    }
  `;
  try {
    const data = await runQuery(query);
    if (data.results.bindings.length === 0) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    const usuario = data.results.bindings[0];
    res.json({
      id,
      nombre: usuario.nombre.value,
      email: usuario.email.value,
      perfil: usuario.perfil.value,
      experiencia: usuario.experiencia.value
    });
  } catch (err) {
    res.status(500).json({ error: "Error al consultar Fuseki", detalle: err.message });
  }
});

export default router;
