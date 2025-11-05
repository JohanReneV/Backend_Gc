import mongoose from "mongoose"

const userAuthSchema = new mongoose.Schema(
  {
    correo: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    rol: { type: String, enum: ["usuario", "empresa"], default: "usuario" },
  },
  { timestamps: true }
)

export default mongoose.model("UserAuth", userAuthSchema)
