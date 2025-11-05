import { consultarNiveles, crearNivel, eliminarNivel } from "../utils/jenaClient.js";

/**
 * GET /api/niveles
 */
export const getNiveles = async (req, res) => {
  try {
    const niveles = await consultarNiveles();
    return res.status(200).json(niveles);
  } catch (error) {
    console.error("Error al consultar niveles:", error);
    return res.status(500).json({ error: "Error al consultar Jena" });
  }
};


export const createNivel = async (req, res) => {
  try {
    const { nombre_nivel } = req.body || {};
    if (!nombre_nivel?.trim()) {
      return res.status(400).json({ error: "nombre_nivel es requerido" });
    }
    const nuevo = await crearNivel(nombre_nivel.trim());
    return res.status(201).json(nuevo);
  } catch (error) {
    console.error("Error al crear nivel:", error);
    return res.status(500).json({ error: "Error al crear en Jena" });
  }
};

/**
 * DELETE /api/niveles/:id
 */
export const deleteNivel = async (req, res) => {
  try {
    const { id } = req.params;
    await eliminarNivel(id);
    return res.status(204).send();
  } catch (error) {
    console.error("Error al eliminar nivel:", error);
    return res.status(500).json({ error: "Error al eliminar de Jena" });
  }
};
