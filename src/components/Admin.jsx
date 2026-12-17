import { useState } from "react";
import { RE, money, esHoy } from "../utils";

const ICONOS = ["📦", "🍚", "🥛", "🥖", "☕", "🍎", "🫒", "🥩", "🧴", "🍫"];

const CATEGORIAS = [
  "TODOS",
  "Abarrotes",
  "Lácteos",
  "Panadería",
  "Frutas y verduras",
  "Fideos",
  "Ensalada",
];

const VACIO = {
  nombre: "",
  precio: "",
  stock: "",
  categoria: "Abarrotes",
  icono: "📦",
};

export default function Admin({ productos, setProductos, ventas, usuarios, setUsuarios }) {
  const [sec, setSec] = useState("resumen");
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState(null);
  const [f, setF] = useState(VACIO);
  const [errs, setErrs] = useState({});
  const [nu, setNu] = useState({ user: "", pass: "", nombre: "", rol: "cajero" });
  const [errU, setErrU] = useState("");
  const [okU, setOkU] = useState("");

  const [filtrosCategoria, setFiltrosCategoria] = useState("TODOS");
  const [filtrosStocks, setFiltrosStocks] = useState("TODOS");

  const ventasHoy = ventas.filter(v => esHoy(v.fecha));
  const totalHoy = ventasHoy.reduce((s, v) => s + v.total, 0);
  const totalGlobal = ventas.reduce((s, v) => s + v.total, 0);

  const coincideStockProd = (stock, filtro) => {
    const n = Number(stock);
    if (filtro === "TODOS") return true;
    if (filtro === "bajo") return n > 0 && n <= 5;
    if (filtro === "Disponible") return n > 5 && n <= 15;
    if (filtro === "Agotado") return n === 0;
    return true;
  };

  const listasFiltros = productos.filter(p => {
    const coincideTexto = p.nombre.toLowerCase().includes(q.trim().toLowerCase());
    const catProd = p.categoria || "Abarrotes";
    const coincideCategoria = filtrosCategoria === "TODOS" || catProd === filtrosCategoria;
    const coincideStock = coincideStockProd(p.stock, filtrosStocks);
    return coincideTexto && coincideCategoria && coincideStock;
  });

  const validar = () => {
    const e = {};
    const nombreLimpio = f.nombre.trim();
    const precioStr = String(f.precio).trim();
    const precioNum = Number(precioStr);
    const stockStr = String(f.stock).trim();

    if (!RE.nombre.test(nombreLimpio)) {
      e.nombre = "2 a 30 caracteres, sin símbolos raros.";
    }

    if (precioStr === "" || !RE.precio.test(precioStr) || Number.isNaN(precioNum) || precioNum <= 0) {
      e.precio = "Ingresa un precio válido mayor que cero.";
    }

    if (stockStr === "" || !RE.stock.test(stockStr)) {
      e.stock = "Entero de 0 a 99999.";
    }

    setErrs(e);
    return Object.keys(e).length === 0;
  };

  const guardarProd = ev => {
    ev.preventDefault();
    if (!validar()) return;

    const data = {
      ...f,
      nombre: f.nombre.trim(),
      precio: parseFloat(f.precio),
      stock: parseInt(f.stock, 10),
    };

    if (edit !== null) {
      setProductos(productos.map(p => (p.id === edit ? { ...p, ...data } : p)));
    } else {
      setProductos([...productos, { ...data, id: Date.now() }]);
    }

    setEdit(null);
    setF(VACIO);
  };

  const iniciarEdicion = id => {
    const prod = productos.find(x => x.id === id);
    if (!prod) return;
    setEdit(id);
    setF({ ...VACIO, ...prod, precio: String(prod.precio), stock: String(prod.stock) });
    setErrs({});
  };

  const eliminar = id => {
    if (window.confirm("¿Eliminar este producto?")) {
      setProductos(productos.filter(p => p.id !== id));
    }
  };

  const crearUsuario = ev => {
    ev.preventDefault();
    setOkU("");
    if (!RE.user.test(nu.user)) { setErrU("Usuario inválido (3-15, letras/números/_)."); return; }
    if (!RE.pass.test(nu.pass)) { setErrU("Contraseña: mínimo 6, con letras y números."); return; }
    if (!RE.nombre.test(nu.nombre.trim())) { setErrU("Nombre inválido."); return; }
    if (usuarios.find(u => u.user === nu.user.toLowerCase())) { setErrU("Ese usuario ya existe."); return; }

    const nuevoUser = nu.user.toLowerCase();
    setUsuarios([...usuarios, { ...nu, user: nuevoUser, nombre: nu.nombre.trim(), id: Date.now() }]);
    setNu({ user: "", pass: "", nombre: "", rol: "cajero" });
    setErrU("");
    setOkU(`Usuario "${nuevoUser}" creado correctamente.`);
  };

  const cambiarRol = id =>
    setUsuarios(usuarios.map(u => (u.id === id ? { ...u, rol: u.rol === "admin" ? "cajero" : "admin" } : u)));

  const borrarUsuario = id => {
    if (window.confirm("¿Eliminar usuario?")) {
      setUsuarios(usuarios.filter(u => u.id !== id));
    }
  };

  const tabs = [
    ["resumen", "Resumen"],
    ["inventario", "Inventario"],
    ["ventas", "Ventas"],
    ["usuarios", "Usuarios"],
  ];

  return (
    <>
      <nav>
        {tabs.map(([k, l]) => (
          <button key={k} className={sec === k ? "on" : ""} onClick={() => setSec(k)}>
            {l}
          </button>
        ))}
      </nav>

      <main>
        {sec === "resumen" && (
          <div className="grid g4">
            <div className="card stat hi">
              <small>Total recaudado</small>
              <div className="n">{money(totalGlobal)}</div>
            </div>
            <div className="card stat">
              <small>Ventas de hoy</small>
              <div className="n">{ventasHoy.length}</div>
            </div>
            <div className="card stat">
              <small>Recaudado hoy</small>
              <div className="n">{money(totalHoy)}</div>
            </div>
            <div className="card stat">
              <small>Productos con poco stock</small>
              <div className="n">{productos.filter(p => p.stock <= 5).length}</div>
            </div>
          </div>
        )}

        {sec === "inventario" && (
          <div className="grid g2">
            <form className="card grid top" onSubmit={guardarProd} noValidate>
              <h3>{edit !== null ? "Editar producto" : "Registrar producto"}</h3>
              <div>
                <label>Nombre</label>
                <input value={f.nombre} onChange={e => setF({ ...f, nombre: e.target.value })} />
                {errs.nombre && <div className="err">{errs.nombre}</div>}
              </div>

              <div className="row">
                <div>
                  <label>Precio (S/)</label>
                  <input value={f.precio} onChange={e => setF({ ...f, precio: e.target.value })} />
                  {errs.precio && <div className="err">{errs.precio}</div>}
                </div>
                <div>
                  <label>Stock</label>
                  <input value={f.stock} onChange={e => setF({ ...f, stock: e.target.value })} />
                  {errs.stock && <div className="err">{errs.stock}</div>}
                </div>
              </div>

              <div className="row">
                <div>
                  <label>Categoría</label>
                  <select value={f.categoria} onChange={e => setF({ ...f, categoria: e.target.value })}>
                    {CATEGORIAS.filter(c => c !== "TODOS").map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label>Ícono</label>
                  <select value={f.icono} onChange={e => setF({ ...f, icono: e.target.value })}>
                    {ICONOS.map(i => <option key={i} value={i}>{i}</option>)}
                  </select>
                </div>
              </div>

              <button className="acc">{edit !== null ? "Guardar cambios" : "Agregar producto"}</button>
              {edit !== null && (
                <button
                  type="button"
                  className="ghost"
                  onClick={() => {
                    setEdit(null);
                    setF(VACIO);
                    setErrs({});
                  }}
                >
                  Cancelar
                </button>
              )}
            </form>

            <div className="card">
              <div className="row">
                <input
                  className="buscar"
                  placeholder="Buscar en el inventario…"
                  value={q}
                  onChange={e => setQ(e.target.value)}
                />
                <select value={filtrosCategoria} onChange={e => setFiltrosCategoria(e.target.value)}>
                  {CATEGORIAS.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <select value={filtrosStocks} onChange={e => setFiltrosStocks(e.target.value)}>
                  <option value="TODOS">Todos los stocks</option>
                  <option value="bajo">Stock bajo (1–5)</option>
                  <option value="Disponible">Disponible (6–15)</option>
                  <option value="Agotado">Agotado (0)</option>
                </select>
              </div>

              <table>
                <thead>
                  <tr>
                    <th></th>
                    <th>Producto</th>
                    <th>Precio</th>
                    <th>Stock</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {listasFiltros.map(p => (
                    <tr key={p.id}>
                      <td>{p.icono}</td>
                      <td>{p.nombre}</td>
                      <td>{money(p.precio)}</td>
                      <td>
                        <span className={"pill" + (p.stock <= 5 ? " low" : "")}>{p.stock}</span>
                      </td>
                      <td className="act">
                        <button className="ghost sm" onClick={() => iniciarEdicion(p.id)}>Editar</button>
                        <button className="bad sm" onClick={() => eliminar(p.id)}>Borrar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {listasFiltros.length === 0 && (
                <div className="empty">Ningún producto coincide con los filtros actuales.</div>
              )}
            </div>
          </div>
        )}

        {sec === "ventas" && (
          <div className="card">
            <h3>Ventas del día · {money(totalHoy)}</h3>
            <table>
              <thead>
                <tr>
                  <th>Hora</th>
                  <th>Cajero</th>
                  <th>Detalle</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {ventasHoy.map(v => (
                  <tr key={v.id}>
                    <td>{new Date(v.fecha).toLocaleTimeString()}</td>
                    <td>{v.cajero}</td>
                    <td>{v.items.map(i => `${i.cant}× ${i.nombre}`).join(", ")}</td>
                    <td><b>{money(v.total)}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {ventasHoy.length === 0 && <div className="empty">Aún no hay ventas hoy.</div>}
          </div>
        )}

        {sec === "usuarios" && (
          <div className="grid g2">
            <form className="card grid top" onSubmit={crearUsuario} noValidate>
              <h3>Nuevo usuario</h3>
              <div>
                <label>Usuario</label>
                <input value={nu.user} onChange={e => setNu({ ...nu, user: e.target.value })} />
              </div>
              <div>
                <label>Contraseña</label>
                <input type="password" value={nu.pass} onChange={e => setNu({ ...nu, pass: e.target.value })} />
              </div>
              <div>
                <label>Nombre completo</label>
                <input value={nu.nombre} onChange={e => setNu({ ...nu, nombre: e.target.value })} />
              </div>
              <div>
                <label>Rol</label>
                <select value={nu.rol} onChange={e => setNu({ ...nu, rol: e.target.value })}>
                  <option value="cajero">Cajero</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
              {errU && <div className="err">{errU}</div>}
              {okU && <div className="ok">{okU}</div>}
              <button className="acc">Crear usuario</button>
            </form>

            <div className="card">
              <table>
                <thead>
                  <tr>
                    <th>Usuario</th>
                    <th>Nombre</th>
                    <th>Rol</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map(u => (
                    <tr key={u.id}>
                      <td><b>{u.user}</b></td>
                      <td>{u.nombre}</td>
                      <td>
                        <span className={"pill" + (u.rol === "admin" ? " adm" : "")}>{u.rol}</span>
                      </td>
                      <td className="act">
                        <button className="ghost sm" onClick={() => cambiarRol(u.id)}>Cambiar rol</button>
                        {u.user !== "admin" && (
                          <button className="bad sm" onClick={() => borrarUsuario(u.id)}>Borrar</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </>
  );
}