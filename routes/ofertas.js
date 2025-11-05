import express from "express";
import { runQuery } from "../utils/jenaClient.js";

const router = express.Router();

router.get("/", async (req, res) => {
    const query = `
    PREFIX : <http://example.org/outskilled#>
SELECT ?titulo ?descripcion ?salario ?estado
WHERE {
  ?oferta a :OfertaEmpleo ;
          :titulo_ofertaempleo ?titulo ;
          :descripcion_ofertaempleo ?descripcion ;
          :salario_ofertaempleo ?salario ;
          :estado_ofertaempleo ?estado .
  FILTER regex(str(?estado), "Activa", "i")
}
  `;
    try {
        const data = await runQuery(query);
        const results = data.results.bindings.map(b => ({
            titulo: b.titulo.value,
            descripcion: b.descripcion.value,
            salario: b.salario.value,
            estado: b.estado.value
        }));
        res.json(results);
    } catch (err) {
        res.status(500).json({ error: "Error al consultar Fuseki", detalle: err.message });
    }
});

export default router;
