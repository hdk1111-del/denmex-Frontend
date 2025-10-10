const apiUrl = "http://localhost:4000/fanfics";

// Verificar si hay token antes de cargar
const token = localStorage.getItem("token");
if (!token) {
  alert("Debes iniciar sesión primero");
  window.location.href = "index.html";
}

// Obtener usuario actual desde el token decodificado (simplificado)
function getCurrentUser() {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.username;
  } catch {
    return null;
  }
}
const currentUser = getCurrentUser();

// Cerrar sesión
function logout() {
  localStorage.removeItem("token");
  window.location.href = "index.html";
}

// Cargar fanfics en la biblioteca
async function loadFanfics(query = "") {
  try {
    const res = await fetch(apiUrl, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const fanfics = await res.json();

    const library = document.getElementById("library");
    const emptyMsg = document.getElementById("emptyMsg");

    library.innerHTML = "";

    // Filtrar si hay búsqueda
    const filtered = fanfics.filter((f) =>
      f.title.toLowerCase().includes(query) ||
      f.content.toLowerCase().includes(query) ||
      f.author.toLowerCase().includes(query)
    );

    if (filtered.length === 0) {
      emptyMsg.style.display = "block";
    } else {
      emptyMsg.style.display = "none";
      filtered.forEach((f) => {
        const card = document.createElement("div");
        card.className = "fanfic-card";

        let buttons = "";
        if (f.author === currentUser) {
          buttons = `
            <button onclick="editFanfic('${f._id}', '${f.title}', '${f.content}')">✏️ Editar</button>
            <button onclick="deleteFanfic('${f._id}')">🗑️ Eliminar</button>
          `;
        }

        card.innerHTML = `
          <h3>${f.title}</h3>
          <p>${f.content}</p>
          <small><i>Autor: ${f.author}</i></small>
          <br>
          ${buttons}
        `;
        library.appendChild(card);
      });
    }
  } catch (err) {
    console.error("Error al cargar fanfics", err);
  }
}

// Crear fanfic
document.getElementById("createForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const title = document.getElementById("titleInput").value;
  const content = document.getElementById("contentInput").value;

  try {
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title, content }),
    });

    const data = await res.json();
    alert(data.message || data.error);

    if (!data.error) {
      document.getElementById("createForm").reset();
      loadFanfics();
    }
  } catch (err) {
    alert("Error al crear fanfic");
  }
});

// Eliminar fanfic
async function deleteFanfic(id) {
  if (!confirm("¿Seguro que quieres eliminar este fanfic?")) return;

  try {
    const res = await fetch(`${apiUrl}/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();

    alert(data.message || data.error);
    loadFanfics();
  } catch (err) {
    alert("Error al eliminar fanfic");
  }
}

// Editar fanfic
async function editFanfic(id, oldTitle, oldContent) {
  const newTitle = prompt("Editar título:", oldTitle);
  const newContent = prompt("Editar contenido:", oldContent);

  if (!newTitle || !newContent) return;

  try {
    const res = await fetch(`${apiUrl}/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title: newTitle, content: newContent }),
    });

    const data = await res.json();
    alert(data.message || data.error);
    loadFanfics();
  } catch (err) {
    alert("Error al editar fanfic");
  }
}

// Buscador
document.getElementById("searchBtn").addEventListener("click", () => {
  const query = document.getElementById("searchInput").value.toLowerCase();
  loadFanfics(query);
});

// Inicial
loadFanfics();
