import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  correo: { type: String, required: true, unique: true },
  contrasena: { type: String, required: true },
  role: { type: String, enum: ["usuario", "empresa"], required: true },
  jenaId: { type: String }, // ID del recurso en la ontología RDF (ej: :usuario_12345)
});

export default mongoose.model("User", userSchema);
