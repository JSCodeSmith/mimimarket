import { useState, useEffect } from "react";
import "./App.css";
import Login from "./components/Login";
import Admin from "./components/Admin";
import Cajero from "./components/Cajero";
import { USUARIOS_INICIALES, PRODUCTOS_INICIALES, cargar, guardar } from "./Utils";

function Reloj() {
  const [t, setT] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setT(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const p = n => String(n).padStart(2, "0");
  return <span className="clock">{p(t.getHours())}:{p(t.getMinutes())}:{p(t.getSeconds())}</span>;
}

export default function App() {
  const [usuarios, setUsuarios] = useState(() => cargar("mm_usuarios", USUARIOS_INICIALES));
  const [productos, setProductos] = useState(() => cargar("mm_productos", PRODUCTOS_INICIALES));
  const [ventas, setVentas] = useState(() => cargar("mm_ventas", []));
  const [sesion, setSesion] = useState(() => cargar("mm_sesion", null));

  useEffect(() => guardar("mm_usuarios", usuarios), [usuarios]);
  useEffect(() => guardar("mm_productos", productos), [productos]);
  useEffect(() => guardar("mm_ventas", ventas), [ventas]);
  useEffect(() => guardar("mm_sesion", sesion), [sesion]);

  const salir = () => { if (confirm("¿Seguro que quieres cerrar sesión?")) setSesion(null); };

  if (!sesion) return <Login usuarios={usuarios} onLogin={setSesion} />;

  return (<>
    <header>
      <span className="brand">MineMarket</span>
      <Reloj />
      <span className="who">Hola, <b>{sesion.user}</b><span className="badge">{sesion.rol}</span></span>
      <button className="ghost out" onClick={salir}>Cerrar sesión</button>
    </header>
    {sesion.rol === "admin"
      ? <Admin productos={productos} setProductos={setProductos} ventas={ventas} usuarios={usuarios} setUsuarios={setUsuarios} />
      : <Cajero sesion={sesion} productos={productos} setProductos={setProductos} ventas={ventas} setVentas={setVentas} />}
  </>);
}