import { useState } from "react";
import { money } from "../Utils";

export default function Cajero({ sesion, productos, setProductos, ventas, setVentas }) {
  const [sec, setSec] = useState("vender");
  const [carrito, setCarrito] = useState([]); 
  const [msg, setMsg] = useState("");
  const [q, setQ] = useState("");

  const agregar = p => {
    const ya = carrito.find(c => c.id === p.id);
    if ((ya ? ya.cant : 0) >= p.stock) return setMsg(`No hay más stock de ${p.nombre}.`);
    setMsg("");
    ya ? setCarrito(carrito.map(c => (c.id === p.id ? { ...c, cant: c.cant + 1 } : c)))
      : setCarrito([...carrito, { id: p.id, cant: 1 }]);
  };
  const quitar = id =>
    setCarrito(carrito.map(c => (c.id === id ? { ...c, cant: c.cant - 1 } : c)).filter(c => c.cant > 0));

  const lineas = carrito
  .map(c => {
    const p = productos.find(x => x.id === c.id);
    return p ? { ...c, nombre: p.nombre, precio: p.precio } : null;
  })
  .filter(Boolean);
  const total = lineas.reduce((s, l) => s + l.precio * l.cant, 0);

  const cobrar = () => {
    if (!lineas.length) return;
    const venta = { id: Date.now(), fecha: new Date().toISOString(), cajero: sesion.user, items: lineas, total };
    setVentas([venta, ...ventas]);
    setProductos(productos.map(p => {
      const c = carrito.find(x => x.id === p.id);
      return c ? { ...p, stock: p.stock - c.cant } : p;
    }));
    setCarrito([]);
    setQ("");
    setMsg(`Venta cobrada: ${money(total)}`);


  };
  const mias = ventas.filter(v => v.cajero === sesion.user);

const disponibles = productos.filter(
  p => p.stock > 0 && p.nombre.toLowerCase().indexOf(q.trim().toLowerCase()) !== -1
);


  return (<>
    <nav>
      <button className={sec === "vender" ? "on" : ""} onClick={() => setSec("vender")}>Vender</button>
      <button className={sec === "historial" ? "on" : ""} onClick={() => setSec("historial")}>Mi historial</button>
    </nav>
    <main>
      {sec === "vender" && (
        <div className="venta">
          <div>
            <input
              className="buscar"
              placeholder="Buscar producto para vender…"
              value={q}
              onChange={e => setQ(e.target.value)}
            />
            <div className="prods">
              {disponibles.map(p => (
                <div className="prod" key={p.id}>
                  <span className="em">{p.icono}</span><b>{p.nombre}</b>
                  <span className="pr">{money(p.precio)}</span>
                  <small className="mute">{p.stock} disponibles</small>
                  <button className="acc sm" onClick={() => agregar(p)}>Agregar</button>
                </div>
              ))}
            </div>
            {disponibles.length === 0 && <div className="empty">No hay productos que coincidan con “{q}”.</div>}
          </div>

          <div className="card cart">
            <h3>Carrito</h3>
            <ul>
              {lineas.map(l => (
                <li key={l.id}>
                  <span>{l.nombre}<br /><small>{money(l.precio)}</small></span>
                  <span className="qty">
                    <button className="ghost sm" onClick={() => quitar(l.id)}>−</button><b>{l.cant}</b>
                    <button className="ghost sm" onClick={() => agregar(productos.find(p => p.id === l.id))}>+</button>
                  </span>
                </li>
              ))}
            </ul>
            {!lineas.length && <div className="empty">Agrega productos para empezar.</div>}
            <div className="total"><span>Total</span><span>{money(total)}</span></div>
            <button className="acc full" onClick={cobrar} disabled={!lineas.length}>Cobrar venta</button>
            {msg && <p className={msg.startsWith("Venta") ? "ok" : "err"}>{msg}</p>}
          </div>
        </div>
      )}
      {sec === "historial" && (
        <div className="card">
          <h3>Mis ventas · {money(mias.reduce((s, v) => s + v.total, 0))}</h3>
          <table>
            <thead><tr><th>Fecha</th><th>Detalle</th><th>Total</th></tr></thead>
            <tbody>
              {mias.map(v => (
                <tr key={v.id}><td>{new Date(v.fecha).toLocaleString()}</td>
                  <td>{v.items.map(i => `${i.cant}× ${i.nombre}`).join(", ")}</td>
                  <td><b>{money(v.total)}</b></td></tr>
              ))}
            </tbody>
          </table>
          {!mias.length && <div className="empty">Todavía no has registrado ventas.</div>}
        </div>
      )}
    </main>
  </>);
}