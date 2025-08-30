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