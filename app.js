const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const registerMsg = document.getElementById("registerMsg");
const loginMsg = document.getElementById("loginMsg");

// Registro
registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
//  aquii capturamos lo que escribió el usuario en los campos
  const username = registerForm.querySelector("input[name='username']").value;
  const password = registerForm.querySelector("input[name='password']").value;

  try {
      // Hacemos la petición a mi backend para registrar un nuevo usuario
    const res = await fetch("http://localhost:4000/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },  // el tipo de dato es Json

      body: JSON.stringify({ username, password }),//convertimos los datos en Json
    });
//las respuestas son Json
    const data = await res.json();
    
    // Mostramos el resultado en la página:
    // si todo sale bien hay un mensaje verde
    // si hay algun error el mensaje sera rojo
    registerMsg.textContent = data.message || data.error || "Algo pasó en el registro";
    registerMsg.style.color = data.error ? "red" : "green";
  } catch {
    registerMsg.textContent = "Error de conexión con el servidor";
    registerMsg.style.color = "red";
  }
});

// Login
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = loginForm.querySelector("input[name='username']").value;
  const password = loginForm.querySelector("input[name='password']").value;

  try {
      // Hacemos la petición al backend para iniciar sesión
    const res = await fetch("http://localhost:4000/auth/login", {
      method: "POST", //enviamos datos
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();
    //manda mensajes de colores dependiendo del contexto
    if (data.token) {
      loginMsg.textContent = "Inicio de sesión exitoso ";
      loginMsg.style.color = "green";
      localStorage.setItem("token", data.token);
    } else {
      loginMsg.textContent = data.error || "Credenciales incorrectas";
      loginMsg.style.color = "red";
    }
  } catch {
    loginMsg.textContent = "Error de conexión con el servidor";
    loginMsg.style.color = "red";
  }
});
