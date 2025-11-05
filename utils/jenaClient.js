// utils/jenaClient.js
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

// ============================
// 🔗 Configuración de conexión a Fuseki
// ============================
// Usa variables .env para mayor flexibilidad
const FUSEKI_BASE = process.env.FUSEKI_URL || "http://localhost:3030/bd"; // Cambia "bd" por tu dataset
const QUERY_URL = `${FUSEKI_BASE}/query`;   // SELECT, ASK, CONSTRUCT
const UPDATE_URL = `${FUSEKI_BASE}/update`; // INSERT, DELETE

// Credenciales si Fuseki requiere autenticación
const FUSEKI_USER = process.env.FUSEKI_USER || "admin";
const FUSEKI_PASSWORD = process.env.FUSEKI_PASSWORD || "admin";

// Prefijos comunes de la ontología
const PREFIX = `
  PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
  PREFIX : <http://example.org/outskilled#>
`;

// ============================
// 📘 Ejecutar consultas (SELECT)
// ============================
export async function runQuery(query) {
  try {
    const response = await axios.post(
      QUERY_URL,
      `query=${encodeURIComponent(query)}`,
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/sparql-results+json",
        },
        auth: {
          username: "admin",
          password: "admin123",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("❌ Error al consultar Fuseki:", error.response?.status, error.response?.data || error.message);
    throw new Error(`Error Fuseki (query): ${error.response?.status || ""} ${error.message}`);
  }
}

// ============================
// 🧩 Ejecutar actualizaciones (INSERT / DELETE)
// ============================
export async function runUpdate(update) {
  try {
    const response = await axios.post(
      UPDATE_URL,
      `update=${encodeURIComponent(update)}`,
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        auth: {
          username: "admin",
          password: "admin123",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("❌ Error al actualizar Fuseki:", error.response?.status, error.response?.data || error.message);
    throw new Error(`Error Fuseki (update): ${error.response?.status || ""} ${error.message}`);
  }
}

// ============================
// 💼 Consultar ofertas
// ============================
export async function consultarOfertas() {
  const query = `${PREFIX}
    SELECT ?oferta ?titulo ?descripcion ?salario ?estado
    WHERE {
      ?oferta rdf:type :OfertaEmpleo ;
              :titulo_ofertaempleo ?titulo ;
              :descripcion_ofertaempleo ?descripcion ;
              :salario_ofertaempleo ?salario ;
              :estado_ofertaempleo ?estado .
    }`;
  const data = await runQuery(query);
  return data.results.bindings.map((b) => ({
    id: b.oferta.value,
    titulo: b.titulo.value,
    descripcion: b.descripcion.value,
    salario: b.salario.value,
    estado: b.estado.value,
  }));
}

// ============================
// 🧠 Consultar habilidades
// ============================
export async function consultarHabilidades() {
  const query = `${PREFIX}
    SELECT ?habilidad ?nombre ?nivel
    WHERE {
      ?habilidad rdf:type :Habilidad ;
                 :nombreHabilidad ?nombre ;
                 :nivelHabilidad ?nivel .
    }`;
  const data = await runQuery(query);
  return data.results.bindings.map((b) => ({
    _id: b.habilidad.value,
    nombre: b.nombre.value,
    nivel: b.nivel.value,
  }));
}

// ============================
// ➕ Crear habilidad
// ============================
export async function crearHabilidad(nombre, nivel) {
  const id = `:habilidad_${Date.now()}`;
  const update = `${PREFIX}
    INSERT DATA {
      ${id} rdf:type :Habilidad ;
           :nombreHabilidad "${nombre}" ;
           :nivelHabilidad "${nivel}" .
    }`;
  await runUpdate(update);
  return { _id: id, nombre, nivel };
}

// ============================
// 🧭 Consultar niveles
// ============================
export async function consultarNiveles() {
  const query = `${PREFIX}
    SELECT ?nivel ?nombre ?descripcion
    WHERE {
      ?nivel rdf:type :NivelProfesional ;
             :nombreNivel ?nombre ;
             :descripcionNivel ?descripcion .
    }`;
  const data = await runQuery(query);
  return data.results.bindings.map((b) => ({
    _id: b.nivel.value,
    nombre: b.nombre.value,
    descripcion: b.descripcion.value,
  }));
}

// ============================
// ➕ Crear nivel
// ============================
export async function crearNivel(nombre) {
  const id = `:nivel_${Date.now()}`;
  const update = `${PREFIX}
    INSERT DATA {
      ${id} a :NivelProfesional ;
           :nombreNivel "${nombre}" .
    }`;
  await runUpdate(update);
  return { _id: id, nombre_nivel: nombre };
}

// ============================
// ❌ Eliminar nivel o habilidad
// ============================
export async function eliminarNivel(id) {
  const update = `${PREFIX}
    DELETE WHERE { :${id} ?p ?o . }`;
  return runUpdate(update);
}

export async function eliminarHabilidad(id) {
  const update = `${PREFIX}
    DELETE WHERE { :${id} ?p ?o . }`;
  return runUpdate(update);
}
