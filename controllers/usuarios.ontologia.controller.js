import { runQuery, runUpdate } from "../utils/jenaClient.js";

// Obtener datos del usuario desde Fuseki
export const obtenerUsuario = async (req, res) => {
  const { jenaId } = req.params;

  const query = `
    PREFIX : <http://example.org/outskilled#>
    SELECT ?nombre ?apellido ?telefono ?perfil ?nivel ?nivelNombre ?habilidad ?habilidadNombre
    WHERE {
      :${jenaId} :nombre_usuario ?nombre ;
                  :apellido_usuario ?apellido ;
                  :telefono_usuario ?telefono ;
                  :perfil_profesional_usuario ?perfil ;
                  :nivelProfesional ?nivel .
      OPTIONAL { ?nivel :nombre_nivel ?nivelNombre . }
      OPTIONAL {
        :${jenaId} :tieneHabilidad ?habilidad .
        ?habilidad :nombre_habilidad ?habilidadNombre .
      }
    }
  `;

  try {
    const data = await runQuery(query);
    if (!data.results.bindings.length)
      return res.status(404).json({ error: "Usuario no encontrado en Fuseki" });

    const base = data.results.bindings[0];
    const habilidades = [
      ...new Set(data.results.bindings.map((b) => b.habilidad?.value)),
    ]
      .filter(Boolean)
      .map((h, i) => ({
        _id: h.split("#")[1],
        nombre_habilidad: data.results.bindings[i].habilidadNombre?.value,
      }));

    const usuario = {
      nombre_usuario: base.nombre.value,
      apellido_usuario: base.apellido.value,
      telefono_usuario: base.telefono.value,
      perfil_profesional_usuario: base.perfil.value,
      nivelProfesional: {
        _id: base.nivel?.value?.split("#")[1],
        nombre_nivel: base.nivelNombre?.value,
      },
      habilidades,
    };

    res.json(usuario);
  } catch (err) {
    console.error("❌ Error al consultar usuario:", err);
    res.status(500).json({ error: "Error al consultar usuario", detalle: err.message });
  }
};

// Actualizar perfil del usuario
export const actualizarUsuario = async (req, res) => {
  const { jenaId } = req.params;
  const { nombre, apellido, telefono, perfil, nivelProfesional, habilidades } = req.body;

  try {
    const deleteQuery = `
      PREFIX : <http://example.org/outskilled#>
      DELETE {
        :${jenaId} :nombre_usuario ?n ;
                    :apellido_usuario ?a ;
                    :telefono_usuario ?t ;
                    :perfil_profesional_usuario ?p ;
                    :nivelProfesional ?niv ;
                    :tieneHabilidad ?hab .
      }
      WHERE {
        OPTIONAL { :${jenaId} :nombre_usuario ?n }
        OPTIONAL { :${jenaId} :apellido_usuario ?a }
        OPTIONAL { :${jenaId} :telefono_usuario ?t }
        OPTIONAL { :${jenaId} :perfil_profesional_usuario ?p }
        OPTIONAL { :${jenaId} :nivelProfesional ?niv }
        OPTIONAL { :${jenaId} :tieneHabilidad ?hab }
      }
    `;
    await runUpdate(deleteQuery);

    const insertQuery = `
      PREFIX : <http://example.org/outskilled#>
      PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
      INSERT DATA {
        :${jenaId} rdf:type :Usuario ;
                    :nombre_usuario "${nombre}" ;
                    :apellido_usuario "${apellido}" ;
                    :telefono_usuario "${telefono}" ;
                    :perfil_profesional_usuario "${perfil}" ;
                    :nivelProfesional :${nivelProfesional} .
        ${habilidades.map((h) => `:${jenaId} :tieneHabilidad :${h} .`).join("\n")}
      }
    `;
    await runUpdate(insertQuery);

    res.json({ message: "Perfil actualizado correctamente" });
  } catch (err) {
    console.error("❌ Error al actualizar usuario:", err);
    res.status(500).json({ error: "Error al actualizar usuario", detalle: err.message });
  }
};
