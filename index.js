import express from 'express';
import fs from 'fs';

const app = express();
const PORT = 3000;

app.use(express.json())

const readData = () =>{
  try {
  const data = fs.readFileSync("./users.json", "utf-8")
  return JSON.parse(data)
  } catch(error){
    console.error("Error leyendo el archivo:", error);
    return {users: [] };
  }
};

const writeData = (data) => {
  try {
  fs.writeFileSync("./users.json", JSON.stringify(data, null, 2))
  } catch(error){
    console.error("Error al escribir en el archivo:", error);
  }
}

const getNextId = (users) => {
  if (users.length === 0) return 1;

  const maxId = Math.max(...users.map(u => u.id));
  return maxId + 1;
};

app.get("/users", (req, res) =>{
  const data = readData();
  res.status(200).json(data.users || []);
})

app.get("/users/:id", (req, res) =>{
  const data = readData();
  const id = parseInt(req.params.id, 10)

  if (isNaN(id)) {
    return res.status(400).json({ message: "ID inválido" });
  }

  const user = data.users.find(u => u.id === id)

  if (!user){
     return res.status(404).json({ message: "Usuario no encontrado" });
  }

  res.status(200).json(user)
})

app.post("/users", (req, res) =>{
  const data = readData();
  const {name, email, age, isActive} = req.body;

  if (!name || !email || age === undefined || isActive === undefined) {
    return res.status(400).json({
      message: "Campos requeridos faltantes: name, email, age, isActive"
    });
  }

  if (typeof name !== "string" || typeof email !== "string") {
    return res.status(400).json({ message: "El nombre y el correo deben ser texto" });
  }

  if (!email.includes("@")) {
    return res.status(400).json({ message: "Email inválido" });
  }

  if (typeof age !== "number") {
    return res.status(400).json({ message: "La edad debe ser un numero" });
  } else if (age <= 0){
    return res.status(400).json({ message: "La edad debe ser mayor a 0" });
  }

  if (typeof isActive !== "boolean") {
    return res.status(400).json({ message: "isActive debe ser un valor booleano" });
  }

  const exists = data.users.find(u => u.email === email);

  if (exists) {
    return res.status(400).json({ message: "El email ya existe" });
  }

  const newUser = {
    id: getNextId(data.users),
    name,
    age,
    email,
    isActive
  }

  data.users.push(newUser);
  writeData(data);
  res.status(201).json(newUser);
})

app.put("/users/:id", (req, res) => {
  const data = readData();
  const id = parseInt(req.params.id, 10);

  if (isNaN(id)) {
    return res.status(400).json({ message: "ID inválido" });
  }

  const userIndex = data.users.findIndex(u => u.id === id);

  if (userIndex === -1) {
    return res.status(404).json({ message: "Usuario no encontrado" });
  }

  const { name, email, age, isActive } = req.body;
  const existingUser = data.users[userIndex];

  if (name !== undefined && typeof name !== "string" || name === "") {
    return res.status(400).json({ message: "El nombre debe ser texto" });
  }

  if (email !== undefined) {
    if (typeof email !== "string" || !email.includes("@")) {
      return res.status(400).json({ message: "Email inválido" });
    }

    const exists = data.users.find(
      u => u.email === email && u.id !== id
    );

    if (exists) {
      return res.status(400).json({ message: "El email ya existe" });
    }
  }

  if (age !== undefined && typeof age !== "number") {
    return res.status(400).json({ message: "La edad debe ser un numero" });
  }

  if (isActive !== undefined && typeof isActive !== "boolean") {
    return res.status(400).json({ message: "isActive debe ser booleano" });
  }

  const updatedUser = {
    ...existingUser,
    ...(name !== undefined && { name }),
    ...(email !== undefined && { email }),
    ...(age !== undefined && { age }),
    ...(isActive !== undefined && { isActive })
  };

  data.users[userIndex] = updatedUser;
  writeData(data);

  res.status(200).json(updatedUser);
});

app.delete("/users/:id", (req, res) => {
  const data = readData();
  const id = parseInt(req.params.id, 10);

  if (isNaN(id)) {
    return res.status(400).json({ message: "ID inválido" });
  }

  const newUsers = data.users.filter(u => u.id !== id);

  if (newUsers.length === data.users.length) {
    return res.status(404).json({ message: "Usuario no encontrado" });
  }

  data.users = newUsers;
  writeData(data);

  res.status(200).json({ message: "Usuario eliminado" });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`)
})