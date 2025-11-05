import express from "express";
import { runQuery, runUpdate } from "../utils/jenaClient.js";

const router = express.Router();

// Obtener todas las empresas
router.get("/", async (req, res) => {
  const query = `
    PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
    PREFIX : <http://example.org/outskilled#>
    SELECT ?empresa ?nombre ?descripcion ?sector ?ubicacion ?email
    WHERE {
      ?empresa rdf:type :Empresa ;
              :nombreEmpresa ?nombre ;
              :descripcionEmpresa ?descripcion ;
              :sectorEmpresa ?sector ;
              :ubicacionEmpresa ?ubicacion ;
              :emailEmpresa ?email .
    }
  `;
  try {
    const data = await runQuery(query);
    const results = data.results.bindings.map(b => ({
      id: b.empresa.value,
      nombre: b.nombre.value,
      descripcion: b.descripcion.value,
      sector: b.sector.value,
      ubicacion: b.ubicacion.value
    }));
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: "Error al consultar Fuseki", detalle: err.message });
  }
});

// Obtener empresa por ID
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  const query = `
    PREFIX : <http://example.org/outskilled#>
    SELECT ?nombre ?descripcion ?sector ?ubicacion
    WHERE {
      :${id} a :Empresa ;
            :nombre_empresa ?nombre ;
            :descripcion_empresa ?descripcion ;
            :sector_empresa ?sector ;
            :ubicacion_empresa ?ubicacion .
    }
  `;
  try {
    const data = await runQuery(query);
    if (data.results.bindings.length === 0) {
      return res.status(404).json({ error: "Empresa no encontrada" });
    }
    const empresa = data.results.bindings[0];
    res.json({
      id,
      nombre: empresa.nombre.value,
      descripcion: empresa.descripcion.value,
      sector: empresa.sector.value,
      ubicacion: empresa.ubicacion.value
    });
  } catch (err) {
    res.status(500).json({ error: "Error al consultar Fuseki", detalle: err.message });
  }
});

export default router;
