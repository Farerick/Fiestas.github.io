// Registro
document.querySelector('#registerModal form').addEventListener('submit', function(e) {
    e.preventDefault();
    const nombre = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const clave = document.getElementById('registerPassword').value;
    const clave2 = document.getElementById('registerConfirmPassword').value;
    const tipo = document.getElementById('registerTipo').value;
    if (!nombre || !email || !clave || !clave2 || !tipo) {
        alert('Completa todos los campos');
        return;
    }
    if (clave !== clave2) {
        alert('Las contraseñas no coinciden');
        return;
    }
    let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    if (usuarios.some(u => u.email === email)) {
        alert('El correo ya está registrado');
        return;
    }
    usuarios.push({ nombre, email, clave, tipo });
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    alert('Registro exitoso');
    // Redirige según tipo
    if (tipo === 'admin') {
        window.location.href = './index.html';
    } else {
        window.location.href = './index2.html';
    }
});

// Login
document.querySelector('#loginModal form').addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const clave = document.getElementById('loginPassword').value;
    const tipo = document.getElementById('loginTipo').value;
    let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    const encontrado = usuarios.find(u => u.email === email && u.clave === clave && u.tipo === tipo);
    if (!encontrado) {
        alert('Usuario, contraseña o tipo incorrectos');
        return;
    }
    // Redirige según tipo
    if (tipo === 'admin') {
        window.location.href = './index2.html';
    } else {
        window.location.href = './index.html';
    }
});
document.addEventListener('DOMContentLoaded', function () {
    // Mostrar/ocultar campo valor entrada
    document.querySelectorAll('input[name="eventoCosto"]').forEach(radio => {
        radio.addEventListener('change', function () {
            document.getElementById('campoValorEntrada').style.display =
                this.value === 'pago' ? 'block' : 'none';
        });
    });

    // Previsualizar imagen
    document.getElementById('eventoImagen').addEventListener('change', function (e) {
        const preview = document.getElementById('previewImagen');
        preview.innerHTML = '';
        if (this.files && this.files[0]) {
            const img = document.createElement('img');
            img.src = URL.createObjectURL(this.files[0]);
            img.style.maxWidth = '180px';
            img.style.maxHeight = '120px';
            img.style.borderRadius = '10px';
            img.style.marginTop = '8px';
            preview.appendChild(img);
        }
    });
    

    // Mostrar eventos al cargar la página
    mostrarEventos();

    // Guardar evento (nuevo o editado)
    document.getElementById('formAgregarEvento').addEventListener('submit', function (e) {
        e.preventDefault();
        const editando = this.getAttribute('data-editando');
        const imagenInput = document.getElementById('eventoImagen');
        let eventos = JSON.parse(localStorage.getItem('eventos')) || [];
        let imagenPrevia = null;

        // Si estamos editando, obtenemos la imagen previa
        if (editando !== null && editando !== undefined && editando !== "") {
            imagenPrevia = eventos[editando]?.imagen || null;
        }

        const guardarEvento = (imagenBase64) => {
            const aforo = document.querySelector('input[name="eventoAforo"]:checked').value;
            let cantidadCupos = null;
            if (aforo === 'limitado') {
                cantidadCupos = parseInt(document.getElementById('eventoCantidadCupos').value, 10) || 0;
            }
            const nuevoEvento = {
                imagen: imagenBase64,
                nombre: document.getElementById('eventoNombre').value,
                descripcion: document.getElementById('eventoDescripcion').value,
                fecha: document.getElementById('eventoFecha').value,
                lugar: document.getElementById('eventoLugar').value,
                tipo: document.getElementById('eventoTipo').value,
                costo: document.querySelector('input[name="eventoCosto"]:checked').value,
                valor: document.getElementById('eventoValor').value || null,
                aforo: aforo,
                cantidadCupos: cantidadCupos
            };
            if (editando !== null && editando !== undefined && editando !== "") {
                // Editar
                eventos[editando] = nuevoEvento;
            } else {
                // Nuevo
                eventos.push(nuevoEvento);
            }
            localStorage.setItem('eventos', JSON.stringify(eventos));
            document.getElementById('formAgregarEvento').reset();
            document.getElementById('previewImagen').innerHTML = '';
            document.getElementById('campoValorEntrada').style.display = 'none';
            mostrarEventos();
            bootstrap.Modal.getInstance(document.getElementById('modalAgregarEvento')).hide();
            this.removeAttribute('data-editando');
        };

        // Si hay nueva imagen, la usamos; si no, usamos la previa (si existe)
        if (imagenInput.files[0]) {
            const reader = new FileReader();
            reader.onload = function (evt) {
                guardarEvento(evt.target.result);
            };
            reader.readAsDataURL(imagenInput.files[0]);
        } else if (imagenPrevia) {
            guardarEvento(imagenPrevia);
        } else {
            alert('Por favor selecciona una imagen para el evento.');
        }
    });
});

// Utilidad para crear una card de evento
function crearCardEvento(evento, idx) {
    return `
    <div class="col-md-4 d-flex justify-content-center">
      <div class="card card-open-modal" data-evento-idx="${idx}" style="cursor:pointer; position:relative;">
        <div class="content">
          <div class="img-container">
            <img src="${evento.imagen}" alt="${evento.nombre}">
          </div>
          <h5 style="margin:10px 0 5px 0;">${evento.nombre}</h5>
          <p class="card-desc">${evento.descripcion}</p>
          <div class="d-flex justify-content-center gap-2 mt-2">
            <button class="btn btn-warning btn-sm btn-editar-evento" data-idx="${idx}" title="Editar"><span style="font-weight:bold;">✏️</span></button>
            <button class="btn btn-danger btn-sm btn-eliminar-evento" data-idx="${idx}" title="Eliminar"><span style="font-weight:bold;">🗑️</span></button>
          </div>
        </div>
      </div>
    </div>
  `;
}



// Listener para abrir modal con datos del evento y para editar/eliminar
function activarCardsEvento() {
    document.querySelectorAll('.card-open-modal').forEach(card => {
        card.onclick = function (e) {
            // Evita abrir modal si se hace click en editar/eliminar
            if (e.target.closest('.btn-editar-evento') || e.target.closest('.btn-eliminar-evento')) return;
            const idx = this.getAttribute('data-evento-idx');
            const eventos = JSON.parse(localStorage.getItem('eventos')) || [];
            const evento = eventos[idx];
            if (!evento) return;
            document.getElementById('modalMostrarEventoLabel').textContent = evento.nombre;
            let modalBody = `
        <img src="${evento.imagen}" alt="${evento.nombre}" style="width:100%;max-width:340px;max-height:200px;object-fit:cover;border-radius:10px;margin-bottom:1em;">
        <div class="mb-2" style="color:#fb0094;font-weight:bold;">Lugar: ${evento.lugar}</div>
        <div class="mb-2" style="color:#f9c846;font-weight:bold;">Fecha: ${evento.fecha}</div>
        <div class="mb-2" style="color:#00ff00;font-weight:bold;">Tipo: ${evento.tipo.charAt(0).toUpperCase() + evento.tipo.slice(1)}</div>
        <div class="mb-2" style="color:#fff;font-weight:bold;">Costo: ${evento.costo === 'pago' ? '$' + evento.valor + ' COP' : 'Gratuito'}</div>
        <div class="mb-2" style="color:#007bff;font-weight:bold;">Aforo: ${evento.aforo.charAt(0).toUpperCase() + evento.aforo.slice(1)}</div>
        ${evento.aforo === 'limitado' ? `<div class="mb-2" style="color:#ffc107;font-weight:bold;">Cupos disponibles: ${evento.cantidadCupos}</div>` : ''}
        <div class="character-modal-desc mt-3">${evento.descripcion}</div>
      `;
            document.getElementById('modalMostrarEventoBody').innerHTML = modalBody;
            const modal = new bootstrap.Modal(document.getElementById('modalMostrarEvento'));
            modal.show();
        };
    });

    // Botón eliminar evento
    document.querySelectorAll('.btn-eliminar-evento').forEach(btn => {
        btn.onclick = function (e) {
            e.stopPropagation();
            const idx = this.getAttribute('data-idx');
            let eventos = JSON.parse(localStorage.getItem('eventos')) || [];
            if (confirm('¿Seguro que deseas eliminar este evento?')) {
                eventos.splice(idx, 1);
                localStorage.setItem('eventos', JSON.stringify(eventos));
                mostrarEventos();
            }
        };
    });

    // Botón editar evento
    document.querySelectorAll('.btn-editar-evento').forEach(btn => {
        btn.onclick = function (e) {
            e.stopPropagation();
            const idx = this.getAttribute('data-idx');
            let eventos = JSON.parse(localStorage.getItem('eventos')) || [];
            const evento = eventos[idx];
            if (!evento) return;
            // Rellena el formulario
            document.getElementById('eventoNombre').value = evento.nombre;
            document.getElementById('eventoDescripcion').value = evento.descripcion;
            document.getElementById('eventoFecha').value = evento.fecha;
            document.getElementById('eventoLugar').value = evento.lugar;
            document.getElementById('eventoTipo').value = evento.tipo;
            if (evento.costo === 'pago') {
                document.getElementById('eventoPago').checked = true;
                document.getElementById('campoValorEntrada').style.display = 'block';
                document.getElementById('eventoValor').value = evento.valor;
            } else {
                document.getElementById('eventoGratis').checked = true;
                document.getElementById('campoValorEntrada').style.display = 'none';
                document.getElementById('eventoValor').value = '';
            }
            // Imagen: no se puede poner el file, pero puedes mostrar preview
            document.getElementById('previewImagen').innerHTML = `<img src="${evento.imagen}" style="max-width:180px;max-height:120px;border-radius:10px;margin-top:8px;">`;
            // Marca el índice que se está editando
            document.getElementById('formAgregarEvento').setAttribute('data-editando', idx);
            // Abre el modal
            const modal = new bootstrap.Modal(document.getElementById('modalAgregarEvento'));
            modal.show();
        };
    });
}
// Mostrar/ocultar campo valor entrada en editar
document.querySelectorAll('input[name="editarEventoCosto"]').forEach(radio => {
    radio.addEventListener('change', function () {
        document.getElementById('editarCampoValorEntrada').style.display =
            this.value === 'pago' ? 'block' : 'none';
    });
});

// Previsualizar imagen en editar
document.getElementById('editarEventoImagen').addEventListener('change', function (e) {
    const preview = document.getElementById('editarPreviewImagen');
    preview.innerHTML = '';
    if (this.files && this.files[0]) {
        const img = document.createElement('img');
        img.src = URL.createObjectURL(this.files[0]);
        img.style.maxWidth = '180px';
        img.style.maxHeight = '120px';
        img.style.borderRadius = '10px';
        img.style.marginTop = '8px';
        preview.appendChild(img);
    }
});

// Al hacer click en editar, abre este modal y rellena los datos
function activarCardsEvento() {
    document.querySelectorAll('.card-open-modal').forEach(card => {
        card.onclick = function (e) {
            if (e.target.closest('.btn-editar-evento') || e.target.closest('.btn-eliminar-evento')) return;
            const idx = this.getAttribute('data-evento-idx');
            const eventos = JSON.parse(localStorage.getItem('eventos')) || [];
            const evento = eventos[idx];
            if (!evento) return;
            document.getElementById('modalMostrarEventoLabel').textContent = evento.nombre;
            document.getElementById('modalMostrarEventoBody').innerHTML = `
        <img src="${evento.imagen}" alt="${evento.nombre}" style="width:100%;max-width:340px;max-height:200px;object-fit:cover;border-radius:10px;margin-bottom:1em;">
        <div class="mb-2" style="color:#fb0094;font-weight:bold;">Lugar: ${evento.lugar}</div>
        <div class="mb-2" style="color:#f9c846;font-weight:bold;">Fecha: ${evento.fecha}</div>
        <div class="mb-2" style="color:#00ff00;font-weight:bold;">Tipo: ${evento.tipo.charAt(0).toUpperCase() + evento.tipo.slice(1)}</div>
        <div class="mb-2" style="color:#fff;font-weight:bold;">Costo: ${evento.costo === 'pago' ? '$' + evento.valor + ' COP' : 'Gratuito'}</div>
        <div class="mb-2" style="color:#007bff;font-weight:bold;">Aforo: ${evento.aforo.charAt(0).toUpperCase() + evento.aforo.slice(1)}</div>
        ${evento.aforo === 'limitado' ? `<div class="mb-2" style="color:#ffc107;font-weight:bold;">Cupos disponibles: ${evento.cantidadCupos}</div>` : ''}
        <div class="character-modal-desc mt-3">${evento.descripcion}</div>
      `;
            const modal = new bootstrap.Modal(document.getElementById('modalMostrarEvento'));
            modal.show();
        };
    });

    // Botón eliminar evento
    document.querySelectorAll('.btn-eliminar-evento').forEach(btn => {
        btn.onclick = function (e) {
            e.stopPropagation();
            const idx = this.getAttribute('data-idx');
            let eventos = JSON.parse(localStorage.getItem('eventos')) || [];
            if (confirm('¿Seguro que deseas eliminar este evento?')) {
                eventos.splice(idx, 1);
                localStorage.setItem('eventos', JSON.stringify(eventos));
                mostrarEventos();
            }
        };
    });

    // Botón editar evento
    document.querySelectorAll('.btn-editar-evento').forEach(btn => {
        btn.onclick = function (e) {
            e.stopPropagation();
            const idx = this.getAttribute('data-idx');
            let eventos = JSON.parse(localStorage.getItem('eventos')) || [];
            const evento = eventos[idx];
            if (!evento) return;
            // Rellena el formulario del modal de editar
            document.getElementById('editarEventoNombre').value = evento.nombre;
            document.getElementById('editarEventoDescripcion').value = evento.descripcion;
            document.getElementById('editarEventoFecha').value = evento.fecha;
            document.getElementById('editarEventoLugar').value = evento.lugar;
            document.getElementById('editarEventoTipo').value = evento.tipo;
            if (evento.costo === 'pago') {
                document.getElementById('editarEventoPago').checked = true;
                document.getElementById('editarCampoValorEntrada').style.display = 'block';
                document.getElementById('editarEventoValor').value = evento.valor;
            } else {
                document.getElementById('editarEventoGratis').checked = true;
                document.getElementById('editarCampoValorEntrada').style.display = 'none';
                document.getElementById('editarEventoValor').value = '';
            }
            // Imagen previa
            document.getElementById('editarPreviewImagen').innerHTML = `<img src="${evento.imagen}" style="max-width:180px;max-height:120px;border-radius:10px;margin-top:8px;">`;
            document.getElementById('formEditarEvento').setAttribute('data-editando', idx);
            document.getElementById('formEditarEvento').setAttribute('data-imagen-previa', evento.imagen);
            // Abre el modal
            const modal = new bootstrap.Modal(document.getElementById('modalEditarEvento'));
            modal.show();
        };
    });
}

// Guardar cambios al editar evento
document.getElementById('formEditarEvento').addEventListener('submit', function (e) {
    e.preventDefault();
    const idx = this.getAttribute('data-editando');
    const imagenInput = document.getElementById('editarEventoImagen');
    let eventos = JSON.parse(localStorage.getItem('eventos')) || [];
    let imagenPrevia = this.getAttribute('data-imagen-previa');

    const guardarEventoEditado = (imagenBase64) => {
        const evento = {
            imagen: imagenBase64,
            nombre: document.getElementById('editarEventoNombre').value,
            descripcion: document.getElementById('editarEventoDescripcion').value,
            fecha: document.getElementById('editarEventoFecha').value,
            lugar: document.getElementById('editarEventoLugar').value,
            tipo: document.getElementById('editarEventoTipo').value,
            costo: document.querySelector('input[name="editarEventoCosto"]:checked').value,
            valor: document.getElementById('editarEventoValor').value || null
        };
        eventos[idx] = evento;
        localStorage.setItem('eventos', JSON.stringify(eventos));
        document.getElementById('formEditarEvento').reset();
        document.getElementById('editarPreviewImagen').innerHTML = '';
        document.getElementById('editarCampoValorEntrada').style.display = 'none';
        mostrarEventos();
        bootstrap.Modal.getInstance(document.getElementById('modalEditarEvento')).hide();
        document.getElementById('formEditarEvento').removeAttribute('data-editando');
        document.getElementById('formEditarEvento').removeAttribute('data-imagen-previa');
    };

    if (imagenInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function (evt) {
            guardarEventoEditado(evt.target.result);
        };
        reader.readAsDataURL(imagenInput.files[0]);
    } else if (imagenPrevia) {
        guardarEventoEditado(imagenPrevia);
    } else {
        alert('Por favor selecciona una imagen para el evento.');
    }
});
// Filtros y buscador
function obtenerFiltros() {
    return {
        nombre: document.getElementById('filtroNombre').value.trim().toLowerCase(),
        tipo: document.getElementById('filtroTipo').value,
        lugar: document.getElementById('filtroLugar').value.trim().toLowerCase(),
        fecha: document.getElementById('filtroFecha').value,
        costo: document.getElementById('filtroCosto').value
    };
}

function mostrarEventos(filtrar = true) {
    const eventos = JSON.parse(localStorage.getItem('eventos')) || [];
    const frame = document.querySelector('.Characters-cards-frame .row');
    frame.innerHTML = '';
    // Card de agregar evento
    frame.innerHTML += `
    <div class="col-md-4 d-flex justify-content-center">
      <div class="card">
        <div class="content">
          <h5 style="margin:10px 0 5px 0;">Agregar evento</h5>
          <p style="font-size:0.95rem;text-align:center;">Agrega un nuevo evento para estar al tanto de los conciertos y actividades que se realizaran en estas fiestas</p>
          <button type="button" class="btn character-modal-btn" data-bs-toggle="modal" data-bs-target="#modalAgregarEvento">Agregar</button>
        </div>
      </div>
    </div>
  `;

    let eventosFiltrados = eventos;
    if (filtrar) {
        const filtros = obtenerFiltros();
        eventosFiltrados = eventos.filter(ev => {
            const nombreOk = ev.nombre.toLowerCase().includes(filtros.nombre);
            const lugarOk = !filtros.lugar || ev.lugar.toLowerCase().includes(filtros.lugar);
            const fechaOk = !filtros.fecha || ev.fecha === filtros.fecha;
            let estadoOk = true;
            if (filtros.estado === 'disponible') {
                estadoOk = ev.aforo === 'ilimitado' || (ev.aforo === 'limitado' && ev.cantidadCupos > 0);
            } else if (filtros.estado === 'agotado') {
                estadoOk = ev.aforo === 'limitado' && ev.cantidadCupos === 0;
            }
            return nombreOk && lugarOk && fechaOk && estadoOk;
        });
    }

    eventosFiltrados.forEach((evento, idx) => {
        // El índice real en el array original (para editar/eliminar)
        const realIdx = eventos.indexOf(evento);
        frame.innerHTML += crearCardEvento(evento, realIdx);
    });
    activarCardsEvento();
}

// Listeners para filtros
['filtroNombre', 'filtroTipo', 'filtroLugar', 'filtroFecha', 'filtroCosto'].forEach(id => {
    document.getElementById(id).addEventListener('input', () => mostrarEventos(true));
});
document.getElementById('btnLimpiarFiltros').addEventListener('click', function () {
    document.getElementById('filtroNombre').value = '';
    document.getElementById('filtroTipo').value = '';
    document.getElementById('filtroLugar').value = '';
    document.getElementById('filtroFecha').value = '';
    document.getElementById('filtroCosto').value = '';
    mostrarEventos(true);
});
document.querySelectorAll('input[name="eventoAforo"]').forEach(radio => {
    radio.addEventListener('change', function () {
        document.getElementById('campoCantidadCupos').style.display =
            this.value === 'limitado' ? 'block' : 'none';
    });
});

function obtenerFiltrosAforo() {
    return {
        nombre: document.getElementById('aforoFiltroNombre').value.trim().toLowerCase(),
        lugar: document.getElementById('aforoFiltroLugar').value.trim().toLowerCase(),
        fecha: document.getElementById('aforoFiltroFecha').value,
        estado: document.getElementById('aforoFiltroEstado').value
    };
}

function mostrarAforos() {
    const eventos = JSON.parse(localStorage.getItem('eventos')) || [];
    const frame = document.getElementById('aforo-cards-frame');
    frame.innerHTML = '';

    // Filtros
    const filtros = obtenerFiltrosAforo();
    let eventosFiltrados = eventos.filter(ev => {
        const nombreOk = ev.nombre.toLowerCase().includes(filtros.nombre);
        const lugarOk = !filtros.lugar || ev.lugar.toLowerCase().includes(filtros.lugar);
        const fechaOk = !filtros.fecha || ev.fecha === filtros.fecha;
        let estadoOk = true;
        if (filtros.estado === 'disponible') {
            estadoOk = ev.aforo === 'ilimitado' || (ev.aforo === 'limitado' && ev.cantidadCupos > 0);
        } else if (filtros.estado === 'agotado') {
            estadoOk = ev.aforo === 'limitado' && ev.cantidadCupos === 0;
        }
        return nombreOk && lugarOk && fechaOk && estadoOk;
    });

    eventosFiltrados.forEach((evento, idx) => {
        let aforoTexto = evento.aforo === 'ilimitado' ? 'Ilimitado' : `${evento.cantidadCupos} cupos`;
        let botonReserva = evento.aforo === 'ilimitado'
            ? `<button class="btn btn-secondary btn-reservar-cupo" disabled>Aforo ilimitado</button>`
            : `<button class="btn btn-success btn-reservar-cupo" data-idx="${idx}" ${evento.cantidadCupos === 0 ? 'disabled' : ''}>${evento.cantidadCupos === 0 ? 'Agotado' : 'Reservar cupo'}</button>`;
        frame.innerHTML += `
        <div class="col-md-4 d-flex justify-content-center">
            <div class="card aforo-card" style="position:relative;">
                <div class="content">
                    <div class="img-container">
                        <img src="${evento.imagen}" alt="${evento.nombre}">
                    </div>
                    <h5 style="margin:10px 0 5px 0;">${evento.nombre}</h5>
                    <p class="card-desc">${evento.descripcion}</p>
                    <div class="mb-2"><b>Aforo:</b> <span class="aforo-text">${aforoTexto}</span></div>
                    ${botonReserva}
                </div>
            </div>
        </div>
        `;
    });

    // Listener para reservar cupo
    document.querySelectorAll('.btn-reservar-cupo').forEach(btn => {
        btn.onclick = function () {
            const idx = this.getAttribute('data-idx');
            let eventos = JSON.parse(localStorage.getItem('eventos')) || [];
            let evento = eventos[idx];
            if (evento.aforo === 'limitado' && evento.cantidadCupos > 0) {
                evento.cantidadCupos--;
                localStorage.setItem('eventos', JSON.stringify(eventos));
                mostrarAforos();
                alert('¡Reserva exitosa!');
            } else {
                alert('Ya no hay cupos disponibles.');
            }
        };
    });
}

// Llama a mostrarAforos() después de agregar/editar/eliminar evento y al cargar la página
document.addEventListener('DOMContentLoaded', function () {
    // ...otros listeners...
    mostrarAforos();
});

// Ejemplo de cómo guardar el evento (dentro del submit del formulario de agregar evento)
document.getElementById('formAgregarEvento').addEventListener('submit', function (e) {
    e.preventDefault();
    // ...obtén los datos del formulario...
    const aforo = document.querySelector('input[name="eventoAforo"]:checked').value;
    let cantidadCupos = null;
    if (aforo === 'limitado') {
        cantidadCupos = parseInt(document.getElementById('eventoCantidadCupos').value, 10) || 0;
    }
    // ...otros datos...
    const nuevoEvento = {
        // ...otros campos...
        nombre: document.getElementById('eventoNombre').value,
        descripcion: document.getElementById('eventoDescripcion').value,
        fecha: document.getElementById('eventoFecha').value,
        lugar: document.getElementById('eventoLugar').value,
        
        costo: document.querySelector('input[name="eventoCosto"]:checked').value,
        valor: document.getElementById('eventoValor').value,
        aforo: aforo,
        cantidadCupos: cantidadCupos,
        imagen: "", // aquí va la imagen base64
    };
    // ...lógica para obtener la imagen base64...
    // Cuando tengas la imagen, guarda el evento:
    let eventos = JSON.parse(localStorage.getItem('eventos')) || [];
    eventos.push(nuevoEvento);
    localStorage.setItem('eventos', JSON.stringify(eventos));
    mostrarAforos();
    // ...cierra el modal y limpia el formulario...
});
function obtenerFiltrosAforo() {
    return {
        nombre: document.getElementById('aforoFiltroNombre').value.trim().toLowerCase(),
        lugar: document.getElementById('aforoFiltroLugar').value.trim().toLowerCase(),
        fecha: document.getElementById('aforoFiltroFecha').value,
        estado: document.getElementById('aforoFiltroEstado').value
    };
}

function mostrarAforos() {
    const eventos = JSON.parse(localStorage.getItem('eventos')) || [];
    const frame = document.getElementById('aforo-cards-frame');
    frame.innerHTML = '';

    // Filtros
    const filtros = obtenerFiltrosAforo();
    let eventosFiltrados = eventos.filter(ev => {
        const nombreOk = ev.nombre.toLowerCase().includes(filtros.nombre);
        const lugarOk = !filtros.lugar || ev.lugar.toLowerCase().includes(filtros.lugar);
        const fechaOk = !filtros.fecha || ev.fecha === filtros.fecha;
        let estadoOk = true;
        if (filtros.estado === 'disponible') {
            estadoOk = ev.aforo === 'ilimitado' || (ev.aforo === 'limitado' && ev.cantidadCupos > 0);
        } else if (filtros.estado === 'agotado') {
            estadoOk = ev.aforo === 'limitado' && ev.cantidadCupos === 0;
        }
        return nombreOk && lugarOk && fechaOk && estadoOk;
    });

    eventosFiltrados.forEach((evento, idx) => {
        let aforoTexto = evento.aforo === 'ilimitado' ? 'Ilimitado' : `${evento.cantidadCupos} cupos`;
        let botonReserva = evento.aforo === 'ilimitado'
            ? `<button class="btn btn-secondary btn-reservar-cupo" disabled>Aforo ilimitado</button>`
            : `<button class="btn btn-success btn-reservar-cupo" data-idx="${idx}" ${evento.cantidadCupos === 0 ? 'disabled' : ''}>${evento.cantidadCupos === 0 ? 'Agotado' : 'Reservar cupo'}</button>`;
        frame.innerHTML += `
        <div class="col-md-4 d-flex justify-content-center">
            <div class="card aforo-card" style="position:relative;">
                <div class="content">
                    <div class="img-container">
                        <img src="${evento.imagen}" alt="${evento.nombre}">
                    </div>
                    <h5 style="margin:10px 0 5px 0;">${evento.nombre}</h5>
                    <p class="card-desc">${evento.descripcion}</p>
                    <div class="mb-2"><b>Aforo:</b> <span class="aforo-text">${aforoTexto}</span></div>
                    ${botonReserva}
                </div>
            </div>
        </div>
        `;
    });

    // Listener para reservar cupo
    document.querySelectorAll('.btn-reservar-cupo').forEach(btn => {
        btn.onclick = function () {
            const idx = this.getAttribute('data-idx');
            let eventos = JSON.parse(localStorage.getItem('eventos')) || [];
            let evento = eventos[idx];
            if (evento.aforo === 'limitado' && evento.cantidadCupos > 0) {
                evento.cantidadCupos--;
                localStorage.setItem('eventos', JSON.stringify(eventos));
                mostrarAforos();
                alert('¡Reserva exitosa!');
            } else {
                alert('Ya no hay cupos disponibles.');
            }
        };
    });
}

// Listeners para filtros de aforo
['aforoFiltroNombre', 'aforoFiltroLugar', 'aforoFiltroFecha', 'aforoFiltroEstado'].forEach(id => {
    document.getElementById(id).addEventListener('input', mostrarAforos);
    document.getElementById(id).addEventListener('change', mostrarAforos);
});
// Mostrar eventos en la sección de usuario
function mostrarEventosUsuario() {
    const eventos = JSON.parse(localStorage.getItem('eventos')) || [];
    const frame = document.getElementById('usuario-eventos-cards');
    if (!frame) return;
    frame.innerHTML = '';
    eventos.forEach(evento => {
        frame.innerHTML += `
        <div class="col-md-4 d-flex justify-content-center">
            <div class="card card-open-modal" style="cursor:pointer;">
                <div class="content">
                    <div class="img-container">
                        <img src="${evento.imagen}" alt="${evento.nombre}" style="width:100%;height:200px;object-fit:cover;border-radius:4px;">
                    </div>
                    <h5 style="margin:10px 0 5px 0;">${evento.nombre}</h5>
                    <p style="font-size:0.95rem;text-align:center;">${evento.descripcion}</p>
                    <div class="mb-2"><b>Lugar:</b> ${evento.lugar}</div>
                    <div class="mb-2"><b>Fecha:</b> ${evento.fecha}</div>
                    <div class="mb-2"><b>Tipo:</b> ${evento.tipo}</div>
                    <div class="mb-2"><b>Costo:</b> ${evento.costo === 'pago' ? '$' + evento.valor + ' COP' : 'Gratuito'}</div>
                </div>
            </div>
        </div>
        `;
    });
}

// Mostrar aforos en la sección de usuario
function mostrarAforosUsuario() {
    const eventos = JSON.parse(localStorage.getItem('eventos')) || [];
    const frame = document.getElementById('usuario-aforo-cards');
    if (!frame) return;
    frame.innerHTML = '';
    eventos.forEach((evento, idx) => {
        let aforoTexto = evento.aforo === 'ilimitado' ? 'Ilimitado' : `${evento.cantidadCupos} cupos`;
        let disponibilidad = evento.aforo === 'ilimitado' || evento.cantidadCupos > 0 ? 'Disponible' : 'Agotado';
        let disponibilidadColor = disponibilidad === 'Disponible' ? '#28a745' : '#dc3545';
        let botonReserva = evento.aforo === 'ilimitado'
            ? `<button class="btn btn-secondary btn-reservar-cupo" disabled>Aforo ilimitado</button>`
            : `<button class="btn btn-success btn-reservar-cupo" data-idx="${idx}" ${evento.cantidadCupos === 0 ? 'disabled' : ''}>${evento.cantidadCupos === 0 ? 'Agotado' : 'Reservar cupo'}</button>`;
        frame.innerHTML += `
        <div class="col-md-4 d-flex justify-content-center">
            <div class="card aforo-card" style="position:relative;">
                <div class="content">
                    <div class="img-container">
                        <img src="${evento.imagen}" alt="${evento.nombre}" style="width:100%;height:200px;object-fit:cover;border-radius:4px;">
                    </div>
                    <h5 style="margin:10px 0 5px 0;">${evento.nombre}</h5>
                    <p class="card-desc">${evento.descripcion}</p>
                    <div class="mb-2"><b>Aforo:</b> <span class="aforo-text">${aforoTexto}</span></div>
                    <div class="mb-2"><b>Disponibilidad:</b> <span style="color:${disponibilidadColor};font-weight:bold;">${disponibilidad}</span></div>
                    ${botonReserva}
                </div>
            </div>
        </div>
        `;
    });

    // Listener para reservar cupo
    document.querySelectorAll('.btn-reservar-cupo').forEach(btn => {
        btn.onclick = function () {
            const idx = this.getAttribute('data-idx');
            let eventos = JSON.parse(localStorage.getItem('eventos')) || [];
            let evento = eventos[idx];
            if (evento.aforo === 'limitado' && evento.cantidadCupos > 0) {
                evento.cantidadCupos--;
                localStorage.setItem('eventos', JSON.stringify(eventos));
                mostrarAforosUsuario();
                alert('¡Reserva exitosa!');
            } else {
                alert('Ya no hay cupos disponibles.');
            }
        };
    });
}

// Al cargar la página, muestra los eventos y aforos
document.addEventListener('DOMContentLoaded', function () {
    mostrarEventosUsuario();
    mostrarAforosUsuario();
});
// Filtros de eventos
function obtenerFiltrosUsuario() {
    return {
        nombre: document.getElementById('usuarioFiltroNombre').value.trim().toLowerCase(),
        lugar: document.getElementById('usuarioFiltroLugar').value.trim().toLowerCase(),
        fecha: document.getElementById('usuarioFiltroFecha').value,
        costo: document.getElementById('usuarioFiltroCosto').value
    };
}

function mostrarEventosUsuario() {
    const eventos = JSON.parse(localStorage.getItem('eventos')) || [];
    const frame = document.getElementById('usuario-eventos-cards');
    if (!frame) return;
    const filtros = obtenerFiltrosUsuario();
    let eventosFiltrados = eventos.filter(ev => {
        const nombreOk = ev.nombre.toLowerCase().includes(filtros.nombre);
        const lugarOk = !filtros.lugar || ev.lugar.toLowerCase().includes(filtros.lugar);
        const fechaOk = !filtros.fecha || ev.fecha === filtros.fecha;
        const costoOk = !filtros.costo || ev.costo === filtros.costo;
        return nombreOk && lugarOk && fechaOk && costoOk;
    });
    frame.innerHTML = '';
    eventosFiltrados.forEach(evento => {
        frame.innerHTML += `
        <div class="col-md-4 d-flex justify-content-center">
            <div class="card card-open-modal" style="cursor:pointer; max-width:340px; border-radius:16px; overflow:hidden; box-shadow:0 2px 16px #e6242922;">
                <img src="${evento.imagen}" alt="${evento.nombre}" style="width:100%;height:180px;object-fit:cover;border-radius:12px;">
                <div class="card-body" style="background:#181818;">
                    <h5 class="card-title" style="color:#fff; margin-bottom:8px;">${evento.nombre}</h5>
                    <p class="card-text" style="color:#bfc9ff; font-size:1rem; margin-bottom:12px;">${evento.descripcion}</p>
                    <div style="font-size:0.95rem; color:#fff;">
                        <div><b>Lugar:</b> ${evento.lugar}</div>
                        <div><b>Fecha:</b> ${evento.fecha}</div>
                        <div><b>Tipo:</b> ${evento.tipo}</div>
                        <div><b>Costo:</b> ${evento.costo === 'pago' ? '$' + evento.valor + ' COP' : 'Gratuito'}</div>
                    </div>
                </div>
            </div>
        </div>
        `;
    });
}

// Filtros de aforo
function obtenerFiltrosAforo() {
    return {
        nombre: document.getElementById('aforoFiltroNombre').value.trim().toLowerCase(),
        lugar: document.getElementById('aforoFiltroLugar').value.trim().toLowerCase(),
        fecha: document.getElementById('aforoFiltroFecha').value,
        estado: document.getElementById('aforoFiltroEstado').value
    };
}

function mostrarAforosUsuario() {
    const eventos = JSON.parse(localStorage.getItem('eventos')) || [];
    const frame = document.getElementById('usuario-aforo-cards');
    if (!frame) return;
    const filtros = obtenerFiltrosAforo();
    let eventosFiltrados = eventos.filter(ev => {
        const nombreOk = ev.nombre.toLowerCase().includes(filtros.nombre);
        const lugarOk = !filtros.lugar || ev.lugar.toLowerCase().includes(filtros.lugar);
        const fechaOk = !filtros.fecha || ev.fecha === filtros.fecha;
        let estadoOk = true;
        if (filtros.estado === 'disponible') {
            estadoOk = ev.aforo === 'ilimitado' || (ev.aforo === 'limitado' && ev.cantidadCupos > 0);
        } else if (filtros.estado === 'agotado') {
            estadoOk = ev.aforo === 'limitado' && ev.cantidadCupos === 0;
        }
        return nombreOk && lugarOk && fechaOk && estadoOk;
    });
    frame.innerHTML = '';
    eventosFiltrados.forEach((evento, idx) => {
        let aforoTexto = evento.aforo === 'ilimitado' ? 'Ilimitado' : `${evento.cantidadCupos} cupos`;
        let disponibilidad = evento.aforo === 'ilimitado' || evento.cantidadCupos > 0 ? 'Disponible' : 'Agotado';
        let disponibilidadColor = disponibilidad === 'Disponible' ? '#28a745' : '#dc3545';
        let botonReserva = evento.aforo === 'ilimitado'
            ? `<button class="btn btn-secondary btn-reservar-cupo" disabled>Aforo ilimitado</button>`
            : `<button class="btn btn-success btn-reservar-cupo" data-idx="${idx}" ${evento.cantidadCupos === 0 ? 'disabled' : ''}>${evento.cantidadCupos === 0 ? 'Agotado' : 'Reservar cupo'}</button>`;
        frame.innerHTML += `
        <div class="col-md-4 d-flex justify-content-center">
            <div class="card aforo-card" style="position:relative; max-width:340px; border-radius:16px; overflow:hidden; box-shadow:0 2px 16px #e6242922;">
                <img src="${evento.imagen}" alt="${evento.nombre}" style="width:100%;height:180px;object-fit:cover;border-radius:12px;">
                <div class="card-body" style="background:#181818;">
                    <h5 class="card-title" style="color:#fff; margin-bottom:8px;">${evento.nombre}</h5>
                    <p class="card-text" style="color:#bfc9ff; font-size:1rem; margin-bottom:12px;">${evento.descripcion}</p>
                    <div style="font-size:0.95rem; color:#fff;">
                        <div><b>Aforo:</b> <span class="aforo-text">${aforoTexto}</span></div>
                        <div><b>Disponibilidad:</b> <span style="color:${disponibilidadColor};font-weight:bold;">${disponibilidad}</span></div>
                    </div>
                    ${botonReserva}
                </div>
            </div>
        </div>
        `;
    });

    // Listener para reservar cupo
    document.querySelectorAll('.btn-reservar-cupo').forEach(btn => {
        btn.onclick = function () {
            const idx = this.getAttribute('data-idx');
            let eventos = JSON.parse(localStorage.getItem('eventos')) || [];
            let evento = eventos[idx];
            if (evento.aforo === 'limitado' && evento.cantidadCupos > 0) {
                evento.cantidadCupos--;
                localStorage.setItem('eventos', JSON.stringify(eventos));
                mostrarAforosUsuario();
                alert('¡Reserva exitosa!');
            } else {
                alert('Ya no hay cupos disponibles.');
            }
        };
    });
}

// Listeners para filtros de eventos
['usuarioFiltroNombre', 'usuarioFiltroLugar', 'usuarioFiltroFecha', 'usuarioFiltroCosto'].forEach(id => {
    document.getElementById(id).addEventListener('input', mostrarEventosUsuario);
    document.getElementById(id).addEventListener('change', mostrarEventosUsuario);
});
document.getElementById('usuarioBtnLimpiarFiltros').addEventListener('click', function () {
    document.getElementById('usuarioFiltroNombre').value = '';
    document.getElementById('usuarioFiltroLugar').value = '';
    document.getElementById('usuarioFiltroFecha').value = '';
    document.getElementById('usuarioFiltroCosto').value = '';
    mostrarEventosUsuario();
});

// Listeners para filtros de aforo
['aforoFiltroNombre', 'aforoFiltroLugar', 'aforoFiltroFecha', 'aforoFiltroEstado'].forEach(id => {
    document.getElementById(id).addEventListener('input', mostrarAforosUsuario);
    document.getElementById(id).addEventListener('change', mostrarAforosUsuario);
});

// Mostrar al cargar la página
document.addEventListener('DOMContentLoaded', function () {
    mostrarEventosUsuario();
    mostrarAforosUsuario();
});
