import { consultarOfertas } from "../utils/jenaClient.js";

export const obtenerOfertas = async (req, res) => {
  try {
    const resultados = await consultarOfertas();
    // Devuelve explícitamente código 200 junto con los resultados
    return res.status(200).json(resultados);
  } catch (error) {
    console.error("Error obteniendo ofertas:", error);
    return res.status(500).json({ error: "Error al consultar Jena" });
  }
};
