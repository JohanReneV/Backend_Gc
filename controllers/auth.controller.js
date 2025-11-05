import bcrypt from "bcryptjs"
import UserAuth from "../models/UserAuth.js"

// ✅ Registrar nuevo usuario
export const registerUser = async (req, res) => {
  try {
    const { correo, password, rol } = req.body

    if (!correo || !password) {
      return res.status(400).json({ message: "Correo y contraseña son obligatorios" })
    }

    // Verificar si ya existe
    const existing = await UserAuth.findOne({ correo })
    if (existing) {
      return res.status(400).json({ message: "El correo ya está registrado" })
    }

    // Hashear contraseña
    const hashed = await bcrypt.hash(password, 10)

    const newUser = new UserAuth({
      correo,
      password: hashed,
      rol: rol || "usuario",
    })

    await newUser.save()

    res.status(201).json({ message: "Usuario registrado con éxito", user: newUser })
  } catch (error) {
    console.error("❌ Error en registerUser:", error)
    res.status(500).json({ message: "Error al registrar usuario", error: error.message })
  }
}

// ✅ Iniciar sesión
export const loginUser = async (req, res) => {
  try {
    const { correo, password } = req.body

    const user = await UserAuth.findOne({ correo })
    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(401).json({ message: "Contraseña incorrecta" })
    }

    res.status(200).json({
      message: "Inicio de sesión exitoso",
      user,
    })
  } catch (error) {
    console.error("❌ Error en loginUser:", error)
    res.status(500).json({ message: "Error al iniciar sesión", error: error.message })
  }
}
