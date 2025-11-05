import { consultarHabilidades, crearHabilidad, eliminarHabilidad } from "../utils/jenaClient.js";

/**
 * GET /api/habilidades
 */
export const getHabilidades = async (req, res) => {
  try {
    const habilidades = await consultarHabilidades();
    return res.status(200).json(habilidades);
  } catch (error) {
    console.error("Error al consultar habilidades:", error);
    return res.status(500).json({ error: "Error al consultar Jena" });
  }
};

/**
 * POST /api/habilidades
 * body: { nombre_habilidad: string }
 */
export const createHabilidad = async (req, res) => {
  try {
    const { nombre_habilidad } = req.body || {};
    if (!nombre_habilidad?.trim()) {
      return res.status(400).json({ error: "nombre_habilidad es requerido" });
    }
    const nueva = await crearHabilidad(nombre_habilidad.trim());
    return res.status(201).json(nueva);
  } catch (error) {
    console.error("Error al crear habilidad:", error);
    return res.status(500).json({ error: "Error al crear en Jena" });
  }
};

/**
 * DELETE /api/habilidades/:id
 */
export const deleteHabilidad = async (req, res) => {
  try {
    const { id } = req.params;
    await eliminarHabilidad(id);
    return res.status(204).send();
  } catch (error) {
    console.error("Error al eliminar habilidad:", error);
    return res.status(500).json({ error: "Error al eliminar de Jena" });
  }
};
