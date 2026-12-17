export const USUARIOS_INICIALES = [
  {
    id: 1,
    user: "admin",
    pass: "admin123",
    rol: "admin",
    nombre: "Administrador",
  },
  {
    id: 2,
    user: "carlos",
    pass: "caja123",
    rol: "cajero",
    nombre: "Carlos Ruiz",
  },
  {
    id: 3,
    user: "lucia",
    pass: "caja456",
    rol: "cajero",
    nombre: "Lucía Paredes",
  },
];

export const PRODUCTOS_INICIALES = [
  {
    id: 1,
    nombre: "Arroz 1kg",
    precio: 4.5,
    stock: 40,
    categoria: "Abarrotes",
    icono: "🍚",
  },
  {
    id: 2,
    nombre: "Leche entera",
    precio: 3.8,
    stock: 25,
    categoria: "Lácteos",
    icono: "🥛",
  },
  {
    id: 3,
    nombre: "Pan francés",
    precio: 0.5,
    stock: 100,
    categoria: "Panadería",
    icono: "🥖",
  },
  {
    id: 4,
    nombre: "Café molido",
    precio: 12.9,
    stock: 3,
    categoria: "Abarrotes",
    icono: "☕",
  },
  {
    id: 5,
    nombre: "Manzanas 1kg",
    precio: 6.2,
    stock: 18,
    categoria: "Frutas y verduras",
    icono: "🍎",
  },
  {
    id: 6,
    nombre: "Aceite 1L",
    precio: 9.9,
    stock: 12,
    categoria: "Abarrotes",
    icono: "🫒",
  },
];

export const RE = {
  user: /^[a-z0-9_]{3,15}$/i,
  pass: /^(?=.*[A-Za-z])(?=.*\d).{6,}$/,
  nombre: /^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9][A-Za-zÁÉÍÓÚáéíóúÑñ0-9 .\-]{1,29}$/,
  precio: /^\d{1,5}(\.\d{1,2})?$/,
  stock: /^\d{1,5}$/,
};
export const cargar = (k, def) => {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : def;
  } catch {
    console.error("Error al cargar desde localStorage");
    return def;
  }
};
export const guardar = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    console.error("Error al guardar en localStorage");
  }
};
export const money = (n) => "S/ " + Number(n).toFixed(2);
export const esHoy = (f) =>
  new Date(f).toDateString() === new Date().toDateString();
