const apiUrl = "/api/appointments";

const formCita = document.getElementById("formCita");

formCita.addEventListener("submit", function (e) {
    e.preventDefault();

    const cita = {
        clienteNombre: document.getElementById("clienteNombre").value,
        clienteEmail: document.getElementById("clienteEmail").value,
        clienteTelefono: document.getElementById("clienteTelefono").value,
        fechaHora: document.getElementById("fechaHora").value,
        duracionMin: document.getElementById("duracionMin").value || 30
    };

    fetch(apiUrl, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(cita)
    })
        .then(response => {
            if (response.ok) {
                mostrarMensaje("Cita creada correctamente", "ok");
                formCita.reset();
                cargarCitas();
            } else if (response.status === 409) {
                mostrarMensaje("Error: horario ocupado", "error");
            } else {
                mostrarMensaje("Error al crear la cita", "error");
            }
        })
        .catch(() => {
            mostrarMensaje("Error de conexión", "error");
        });
});

function mostrarMensaje(texto, tipo) {
    const mensaje = document.getElementById("mensaje");
    mensaje.innerText = texto;
    mensaje.className = tipo;
}

function cargarCitas() {
    fetch(apiUrl)
        .then(response => response.json())
        .then(citas => {
            const lista = document.getElementById("listaCitas");
            lista.innerHTML = "";

            citas.forEach(cita => {
                const div = document.createElement("div");
                div.className = "cita";

                div.innerHTML = `
                    <strong>Cliente:</strong> ${cita.clienteNombre}<br>
                    <strong>Email:</strong> ${cita.clienteEmail}<br>
                    <strong>Teléfono:</strong> ${cita.clienteTelefono || "No indicado"}<br>
                    <strong>Fecha:</strong> ${cita.fechaHora}<br>
                    <strong>Duración:</strong> ${cita.duracionMin} minutos<br>
                    <strong>Estado:</strong> ${cita.estado}<br>
                `;

                if (cita.estado === "RESERVADA") {
                    const boton = document.createElement("button");
                    boton.innerText = "Cancelar cita";
                    boton.className = "cancelar";

                    boton.onclick = function () {
                        cancelarCita(cita.id);
                    };

                    div.appendChild(boton);
                }

                lista.appendChild(div);
            });
        });
}

function cancelarCita(id) {
    fetch(apiUrl + "/" + id, {
        method: "DELETE"
    })
        .then(response => {
            if (response.ok) {
                mostrarMensaje("Cita cancelada correctamente", "ok");
                cargarCitas();
            } else {
                mostrarMensaje("No se pudo cancelar la cita", "error");
            }
        });
}

cargarCitas();