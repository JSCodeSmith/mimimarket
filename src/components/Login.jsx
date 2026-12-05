import { useState } from "react";
import { RE } from "../Utils";

export default function Login({ usuarios = [], onLogin }) {
  const [f, setF] = useState({ user: "", pass: "" });
  const [error, setError] = useState("");

  const cambiar = (e) => {
    const { name, value } = e.target;
    setF((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const enviar = (e) => {

    e.preventDefault();
    const userLimpio = f.user.trim().toLowerCase();
    const passValor = f.pass;


    
   console.log("Usuarios recibidos:", usuarios);
  console.log("Intentando:", { user: userLimpio, pass: passValor });
    if (!RE.user.test(userLimpio)) {
      return setError("Usuario: 3 a 15 letras, números o guion bajo.");
    }
    if (!passValor) {
      return setError("Ingresa tu contraseña.");
    }

    const u = usuarios.find(
      (x) => String(x.user).toLowerCase() === userLimpio && x.pass === passValor
    );

    if (u) {
      onLogin(u);
    } else {
      setError("Usuario o contraseña incorrectos.");
    }
  };


  return (
    <div className="login">
      <section className="hero">
        <h1>Mine<br />Market</h1>
        <p>Vende más rápido y mantén el inventario al día.</p>
      </section>
      <div className="formwrap">
        <form className="form" onSubmit={enviar} noValidate>
          <h2>Iniciar sesión</h2>
          <div>
            <label htmlFor="user">Usuario</label>
            <input
              id="user"
              name="user"
              value={f.user}
              onChange={cambiar}
              autoComplete="username"
            />
          </div>
          <div>
            <label htmlFor="pass">Contraseña</label>
            <input
              id="pass"
              name="pass"
              type="password"
              value={f.pass}
              onChange={cambiar}
              autoComplete="current-password"
            />
          </div>
          {error && <div className="err" role="alert">{error}</div>}
          <button type="submit" className="acc">Entrar</button>
          <div className="hint">
            <b>Admin:</b> admin / admin123<br />
            <b>Cajero:</b> carlos / caja123
          </div>
        </form>
      </div>
    </div>
  );
}