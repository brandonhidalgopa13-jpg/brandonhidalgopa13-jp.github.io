/**
 * REWS - Sistema de Rotación y Gestión Inteligente de Personal
 * Versión: 8.0.5
 * Desarrollador: Brandon Hidalgo Paz
 * Copyright © 2024 Brandon Hidalgo Paz. Todos los derechos reservados.
 * Fecha: 16 de Noviembre, 2025
 */

// Base de datos local
let estaciones = JSON.parse(localStorage.getItem('estaciones')) || [];
let trabajadores = JSON.parse(localStorage.getItem('trabajadores')) || [];
let rotacionActual = null;

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    cargarEstaciones();
    cargarTrabajadores();
    const modoOscuro = localStorage.getItem('modoOscuro') === 'true';
    if (modoOscuro) {
        document.body.classList.add('dark-mode');
        document.getElementById('modo-oscuro').checked = true;
    }
});

// Navegación
function showTab(tabName) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    event.target.classList.add('active');
    document.getElementById(tabName).classList.add('active');
}

// Modal
function mostrarModal(contenido) {
    document.getElementById('modal-body').innerHTML = contenido;
    document.getElementById('modal').classList.add('active');
}

function cerrarModal() {
    document.getElementById('modal').classList.remove('active');
}

// ESTACIONES
function mostrarDialogoEstacion() {
    const contenido = `
        <h2>Crear Estación</h2>
        <div class="form-group">
            <label>Nombre:</label>
            <input type="text" id="estacion-nombre" placeholder="Nombre de la estación">
        </div>
        <div class="form-group">
            <label>Cantidad de Trabajadores:</label>
            <input type="number" id="estacion-cantidad" min="1" value="1">
        </div>
        <div class="checkbox-group">
            <label>
                <input type="checkbox" id="estacion-activa" checked>
                Estación Activa
            </label>
        </div>
        <div class="checkbox-group">
            <label>
                <input type="checkbox" id="estacion-prioridad" onchange="mostrarInfoPrioridad(this.checked)">
                Es Prioridad
            </label>
        </div>
        <button class="btn-primary" onclick="crearEstacion()">Crear</button>
        <button class="btn-secondary" onclick="cerrarModal()">Cancelar</button>
    `;
    mostrarModal(contenido);
}

function mostrarInfoPrioridad(activado) {
    if (activado) {
        alert('✓ Prioridad Activada\n\nLas estaciones con prioridad se llenarán al máximo de su capacidad durante la generación de rotación, asegurando que tengan el número exacto de trabajadores necesarios antes de asignar a otras estaciones.');
    } else {
        alert('✗ Prioridad Desactivada\n\nLa estación se llenará de forma normal durante la rotación, sin garantizar el máximo de trabajadores.');
    }
}

function crearEstacion() {
    const nombre = document.getElementById('estacion-nombre').value;
    const cantidad = parseInt(document.getElementById('estacion-cantidad').value);
    const activa = document.getElementById('estacion-activa').checked;
    const prioridad = document.getElementById('estacion-prioridad').checked;

    if (!nombre) {
        alert('Ingresa un nombre');
        return;
    }

    const estacion = {
        id: Date.now().toString(),
        nombre,
        cantidadTrabajadores: cantidad,
        esPrioridad: prioridad,
        activa: activa
    };

    estaciones.push(estacion);
    localStorage.setItem('estaciones', JSON.stringify(estaciones));
    cargarEstaciones();
    cerrarModal();
}

function cargarEstaciones() {
    const lista = document.getElementById('lista-estaciones');
    lista.innerHTML = estaciones.map(e => {
        const activa = e.activa !== false; // Por defecto true si no existe
        return `
            <div class="card ${!activa ? 'card-inactiva' : ''}">
                <h3>${e.nombre} ${!activa ? '<span class="badge badge-inactiva">Inactiva</span>' : ''}</h3>
                <p>Trabajadores necesarios: ${e.cantidadTrabajadores}</p>
                ${e.esPrioridad ? '<span class="badge badge-priority">Prioridad</span>' : ''}
                <button class="btn-secondary" onclick="editarEstacion('${e.id}')">Editar</button>
                <button class="btn-secondary" onclick="toggleEstacionActiva('${e.id}')">${activa ? 'Desactivar' : 'Activar'}</button>
                <button class="btn-secondary" onclick="eliminarEstacion('${e.id}')">Eliminar</button>
            </div>
        `;
    }).join('');
}

function toggleEstacionActiva(id) {
    const index = estaciones.findIndex(e => e.id === id);
    if (index !== -1) {
        estaciones[index].activa = !estaciones[index].activa;
        localStorage.setItem('estaciones', JSON.stringify(estaciones));
        cargarEstaciones();
    }
}

function editarEstacion(id) {
    const estacion = estaciones.find(e => e.id === id);
    if (!estacion) return;

    const contenido = `
        <h2>Editar Estación</h2>
        <div class="form-group">
            <label>Nombre:</label>
            <input type="text" id="estacion-nombre" value="${estacion.nombre}">
        </div>
        <div class="form-group">
            <label>Cantidad de Trabajadores:</label>
            <input type="number" id="estacion-cantidad" min="1" value="${estacion.cantidadTrabajadores}">
        </div>
        <div class="checkbox-group">
            <label>
                <input type="checkbox" id="estacion-activa" ${estacion.activa !== false ? 'checked' : ''}>
                Estación Activa
            </label>
        </div>
        <div class="checkbox-group">
            <label>
                <input type="checkbox" id="estacion-prioridad" ${estacion.esPrioridad ? 'checked' : ''} onchange="mostrarInfoPrioridad(this.checked)">
                Es Prioridad
            </label>
        </div>
        <button class="btn-primary" onclick="guardarEdicionEstacion('${id}')">Guardar</button>
        <button class="btn-secondary" onclick="cerrarModal()">Cancelar</button>
    `;
    mostrarModal(contenido);
}

function guardarEdicionEstacion(id) {
    const nombre = document.getElementById('estacion-nombre').value;
    const cantidad = parseInt(document.getElementById('estacion-cantidad').value);
    const activa = document.getElementById('estacion-activa').checked;
    const prioridad = document.getElementById('estacion-prioridad').checked;

    if (!nombre) {
        alert('Ingresa un nombre');
        return;
    }

    const index = estaciones.findIndex(e => e.id === id);
    if (index !== -1) {
        estaciones[index] = {
            ...estaciones[index],
            nombre,
            cantidadTrabajadores: cantidad,
            activa: activa,
            esPrioridad: prioridad
        };
        localStorage.setItem('estaciones', JSON.stringify(estaciones));
        cargarEstaciones();
        cerrarModal();
    }
}

function eliminarEstacion(id) {
    if (confirm('¿Eliminar esta estación?')) {
        estaciones = estaciones.filter(e => e.id !== id);
        localStorage.setItem('estaciones', JSON.stringify(estaciones));
        cargarEstaciones();
    }
}

// TRABAJADORES
function mostrarDialogoTrabajador(trabajadorId = null) {
    const trabajador = trabajadorId ? trabajadores.find(t => t.id === trabajadorId) : null;
    const esEdicion = !!trabajador;

    const estacionesCheckboxes = estaciones.map(e => `
        <div class="checkbox-group">
            <label>
                <input type="checkbox" class="estacion-check" value="${e.id}" 
                    ${trabajador?.estacionesAsignadas.includes(e.id) ? 'checked' : ''}>
                ${e.nombre}
            </label>
        </div>
    `).join('');

    const contenido = `
        <h2>${esEdicion ? 'Editar' : 'Crear'} Trabajador</h2>
        <div class="form-group">
            <label>Nombre:</label>
            <input type="text" id="trabajador-nombre" placeholder="Nombre del trabajador" 
                value="${trabajador?.nombre || ''}">
        </div>
        <div class="form-group">
            <label>Estaciones Asignadas:</label>
            ${estacionesCheckboxes}
        </div>
        
        <h3>Sistema de Entrenamiento</h3>
        <div class="checkbox-group">
            <label>
                <input type="checkbox" id="trabajador-entrenador" 
                    ${trabajador?.esEntrenador ? 'checked' : ''}
                    onchange="toggleEntrenamiento()">
                Es Entrenador
            </label>
        </div>
        <div class="checkbox-group">
            <label>
                <input type="checkbox" id="trabajador-entrenado" 
                    ${trabajador?.entrenadorId ? 'checked' : ''}
                    onchange="toggleEntrenamiento()">
                Está en Entrenamiento
            </label>
        </div>
        
        <div id="entrenamiento-config" style="display: none; margin-left: 20px;">
            <div class="form-group">
                <label>Seleccionar Entrenador:</label>
                <select id="select-entrenador" onchange="actualizarEstacionesEntrenador()">
                    <option value="">-- Seleccionar --</option>
                    ${trabajadores.filter(t => t.esEntrenador && t.id !== trabajadorId).map(t => `
                        <option value="${t.id}" ${trabajador?.entrenadorId === t.id ? 'selected' : ''}>
                            ${t.nombre}
                        </option>
                    `).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Estación de Entrenamiento:</label>
                <select id="select-estacion-entrenamiento">
                    <option value="">-- Seleccionar --</option>
                </select>
            </div>
        </div>

        <h3>Sistema de Liderazgo</h3>
        <div class="checkbox-group">
            <label>
                <input type="checkbox" id="trabajador-lider" 
                    ${trabajador?.esLider ? 'checked' : ''}
                    onchange="toggleLiderazgo()">
                Es Líder
            </label>
        </div>
        
        <div id="liderazgo-config" style="display: none; margin-left: 20px;">
            <div class="form-group">
                <label>Estación de Liderazgo:</label>
                <select id="select-estacion-liderazgo">
                    <option value="">-- Seleccionar --</option>
                </select>
            </div>
            <div class="form-group">
                <label>Tipo de Líder:</label>
                <select id="select-tipo-lider">
                    <option value="ambas" ${trabajador?.tipoLider === 'ambas' ? 'selected' : ''}>
                        Ambas Rotaciones
                    </option>
                    <option value="primera" ${trabajador?.tipoLider === 'primera' ? 'selected' : ''}>
                        Solo Primera Rotación
                    </option>
                    <option value="segunda" ${trabajador?.tipoLider === 'segunda' ? 'selected' : ''}>
                        Solo Segunda Rotación
                    </option>
                </select>
            </div>
        </div>

        <button class="btn-primary" onclick="${esEdicion ? `guardarEdicionTrabajador('${trabajadorId}')` : 'crearTrabajador()'}">${esEdicion ? 'Guardar' : 'Crear'}</button>
        <button class="btn-secondary" onclick="cerrarModal()">Cancelar</button>
    `;
    mostrarModal(contenido);
    
    // Inicializar estados
    setTimeout(() => {
        toggleEntrenamiento();
        toggleLiderazgo();
        if (trabajador?.entrenadorId) {
            actualizarEstacionesEntrenador();
            document.getElementById('select-estacion-entrenamiento').value = trabajador.estacionEntrenamiento || '';
        }
        if (trabajador?.esLider) {
            actualizarEstacionesLiderazgo();
            document.getElementById('select-estacion-liderazgo').value = trabajador.estacionLiderazgo || '';
        }
    }, 100);
}

function toggleEntrenamiento() {
    const esEntrenado = document.getElementById('trabajador-entrenado').checked;
    const config = document.getElementById('entrenamiento-config');
    config.style.display = esEntrenado ? 'block' : 'none';
}

function toggleLiderazgo() {
    const esLider = document.getElementById('trabajador-lider').checked;
    const config = document.getElementById('liderazgo-config');
    config.style.display = esLider ? 'block' : 'none';
    if (esLider) {
        actualizarEstacionesLiderazgo();
    }
}

function actualizarEstacionesEntrenador() {
    const entrenadorId = document.getElementById('select-entrenador').value;
    const select = document.getElementById('select-estacion-entrenamiento');
    
    if (!entrenadorId) {
        select.innerHTML = '<option value="">-- Seleccionar --</option>';
        return;
    }
    
    const entrenador = trabajadores.find(t => t.id === entrenadorId);
    if (!entrenador) return;
    
    const estacionesEntrenador = estaciones.filter(e => 
        entrenador.estacionesAsignadas.includes(e.id)
    );
    
    select.innerHTML = '<option value="">-- Seleccionar --</option>' +
        estacionesEntrenador.map(e => `<option value="${e.id}">${e.nombre}</option>`).join('');
}

function actualizarEstacionesLiderazgo() {
    const estacionesSeleccionadas = Array.from(document.querySelectorAll('.estacion-check:checked'))
        .map(cb => cb.value);
    
    const select = document.getElementById('select-estacion-liderazgo');
    const estacionesDisponibles = estaciones.filter(e => 
        estacionesSeleccionadas.includes(e.id)
    );
    
    select.innerHTML = '<option value="">-- Seleccionar --</option>' +
        estacionesDisponibles.map(e => `<option value="${e.id}">${e.nombre}</option>`).join('');
}

// Actualizar estaciones de liderazgo cuando cambian las asignadas
document.addEventListener('change', (e) => {
    if (e.target.classList.contains('estacion-check')) {
        const liderCheckbox = document.getElementById('trabajador-lider');
        if (liderCheckbox && liderCheckbox.checked) {
            actualizarEstacionesLiderazgo();
        }
    }
});

function crearTrabajador() {
    const nombre = document.getElementById('trabajador-nombre').value;
    const esEntrenador = document.getElementById('trabajador-entrenador').checked;
    const esEntrenado = document.getElementById('trabajador-entrenado').checked;
    const esLider = document.getElementById('trabajador-lider').checked;
    
    const estacionesSeleccionadas = Array.from(document.querySelectorAll('.estacion-check:checked'))
        .map(cb => cb.value);

    if (!nombre) {
        alert('Ingresa un nombre');
        return;
    }

    const trabajador = {
        id: Date.now().toString(),
        nombre,
        estacionesAsignadas: estacionesSeleccionadas,
        esEntrenador,
        esLider,
        entrenadorId: esEntrenado ? document.getElementById('select-entrenador').value : null,
        estacionEntrenamiento: esEntrenado ? document.getElementById('select-estacion-entrenamiento').value : null,
        tipoLider: esLider ? document.getElementById('select-tipo-lider').value : null,
        estacionLiderazgo: esLider ? document.getElementById('select-estacion-liderazgo').value : null,
        activo: true
    };

    trabajadores.push(trabajador);
    localStorage.setItem('trabajadores', JSON.stringify(trabajadores));
    cargarTrabajadores();
    cerrarModal();
}

function guardarEdicionTrabajador(id) {
    const nombre = document.getElementById('trabajador-nombre').value;
    const esEntrenador = document.getElementById('trabajador-entrenador').checked;
    const esEntrenado = document.getElementById('trabajador-entrenado').checked;
    const esLider = document.getElementById('trabajador-lider').checked;
    
    const estacionesSeleccionadas = Array.from(document.querySelectorAll('.estacion-check:checked'))
        .map(cb => cb.value);

    if (!nombre) {
        alert('Ingresa un nombre');
        return;
    }

    const index = trabajadores.findIndex(t => t.id === id);
    if (index !== -1) {
        trabajadores[index] = {
            ...trabajadores[index],
            nombre,
            estacionesAsignadas: estacionesSeleccionadas,
            esEntrenador,
            esLider,
            entrenadorId: esEntrenado ? document.getElementById('select-entrenador').value : null,
            estacionEntrenamiento: esEntrenado ? document.getElementById('select-estacion-entrenamiento').value : null,
            tipoLider: esLider ? document.getElementById('select-tipo-lider').value : null,
            estacionLiderazgo: esLider ? document.getElementById('select-estacion-liderazgo').value : null
        };
        localStorage.setItem('trabajadores', JSON.stringify(trabajadores));
        cargarTrabajadores();
        cerrarModal();
    }
}

function cargarTrabajadores() {
    const lista = document.getElementById('lista-trabajadores');
    lista.innerHTML = trabajadores.map(t => {
        const entrenador = t.entrenadorId ? trabajadores.find(tr => tr.id === t.entrenadorId) : null;
        const activo = t.activo !== false; // Por defecto true si no existe
        return `
            <div class="card ${!activo ? 'card-inactiva' : ''}">
                <h3>${t.nombre} ${!activo ? '<span class="badge badge-inactiva">Inactivo</span>' : ''}</h3>
                <p>Estaciones: ${t.estacionesAsignadas.length}</p>
                ${t.esEntrenador ? '<span class="badge badge-entrenador">Entrenador</span>' : ''}
                ${t.entrenadorId ? `<span class="badge badge-entrenador">En Entrenamiento con ${entrenador?.nombre || 'N/A'}</span>` : ''}
                ${t.esLider ? '<span class="badge badge-lider">Líder</span>' : ''}
                <button class="btn-secondary" onclick="mostrarDialogoTrabajador('${t.id}')">Editar</button>
                <button class="btn-secondary" onclick="toggleTrabajadorActivo('${t.id}')">${activo ? 'Desactivar' : 'Activar'}</button>
                <button class="btn-secondary" onclick="eliminarTrabajador('${t.id}')">Eliminar</button>
            </div>
        `;
    }).join('');
}

function toggleTrabajadorActivo(id) {
    const index = trabajadores.findIndex(t => t.id === id);
    if (index !== -1) {
        trabajadores[index].activo = !trabajadores[index].activo;
        localStorage.setItem('trabajadores', JSON.stringify(trabajadores));
        cargarTrabajadores();
    }
}

function eliminarTrabajador(id) {
    if (confirm('¿Eliminar este trabajador?')) {
        trabajadores = trabajadores.filter(t => t.id !== id);
        localStorage.setItem('trabajadores', JSON.stringify(trabajadores));
        cargarTrabajadores();
    }
}

// ROTACIÓN
function generarRotacion() {
    if (estaciones.length === 0 || trabajadores.length === 0) {
        alert('Necesitas crear estaciones y trabajadores primero');
        return;
    }

    // Filtrar trabajadores activos
    const trabajadoresActivos = trabajadores.filter(t => t.activo !== false);

    if (estaciones.length === 0 || trabajadoresActivos.length === 0) {
        alert('Necesitas crear estaciones y trabajadores primero');
        return;
    }

    const primeraRotacion = {};
    const segundaRotacion = {};

    // Inicializar TODAS las estaciones (activas e inactivas)
    estaciones.forEach(e => {
        primeraRotacion[e.id] = [];
        segundaRotacion[e.id] = [];
    });

    // Filtrar estaciones activas para asignación
    const estacionesActivas = estaciones.filter(e => e.activa !== false);

    // Separar trabajadores activos por tipo
    const trabajadoresLibres = [];
    const trabajadoresEntrenamiento = [];
    const trabajadoresLideres = [];

    trabajadoresActivos.forEach(t => {
        if (t.entrenadorId && t.estacionEntrenamiento) {
            trabajadoresEntrenamiento.push(t);
        } else if (t.esLider && t.estacionLiderazgo) {
            trabajadoresLideres.push(t);
        } else {
            trabajadoresLibres.push(t);
        }
    });

    // Asignar trabajadores en entrenamiento con sus entrenadores
    trabajadoresEntrenamiento.forEach(t => {
        const entrenador = trabajadores.find(tr => tr.id === t.entrenadorId);
        if (entrenador && t.estacionEntrenamiento) {
            const estacion = estaciones.find(e => e.id === t.estacionEntrenamiento);
            if (!estacion || estacion.activa === false) return; // No asignar si está inactiva
            
            // Verificar capacidad antes de asignar
            if (primeraRotacion[t.estacionEntrenamiento].length + 2 <= estacion.cantidadTrabajadores) {
                // Agregar trabajador en entrenamiento
                if (!primeraRotacion[t.estacionEntrenamiento].includes(t.id)) {
                    primeraRotacion[t.estacionEntrenamiento].push(t.id);
                }
                // Agregar entrenador solo si no está ya en la lista
                if (!primeraRotacion[t.estacionEntrenamiento].includes(entrenador.id)) {
                    primeraRotacion[t.estacionEntrenamiento].push(entrenador.id);
                }
            }
            if (segundaRotacion[t.estacionEntrenamiento].length + 2 <= estacion.cantidadTrabajadores) {
                // Agregar trabajador en entrenamiento
                if (!segundaRotacion[t.estacionEntrenamiento].includes(t.id)) {
                    segundaRotacion[t.estacionEntrenamiento].push(t.id);
                }
                // Agregar entrenador solo si no está ya en la lista
                if (!segundaRotacion[t.estacionEntrenamiento].includes(entrenador.id)) {
                    segundaRotacion[t.estacionEntrenamiento].push(entrenador.id);
                }
            }
        }
    });

    // Asignar líderes según su tipo
    trabajadoresLideres.forEach(t => {
        if (!t.estacionLiderazgo) return;
        
        const estacion = estaciones.find(e => e.id === t.estacionLiderazgo);
        if (!estacion || estacion.activa === false) return; // No asignar si está inactiva
        
        switch (t.tipoLider) {
            case 'ambas':
                if (primeraRotacion[t.estacionLiderazgo].length < estacion.cantidadTrabajadores) {
                    primeraRotacion[t.estacionLiderazgo].push(t.id);
                }
                if (segundaRotacion[t.estacionLiderazgo].length < estacion.cantidadTrabajadores) {
                    segundaRotacion[t.estacionLiderazgo].push(t.id);
                }
                break;
            case 'primera':
                if (primeraRotacion[t.estacionLiderazgo].length < estacion.cantidadTrabajadores) {
                    primeraRotacion[t.estacionLiderazgo].push(t.id);
                }
                break;
            case 'segunda':
                if (segundaRotacion[t.estacionLiderazgo].length < estacion.cantidadTrabajadores) {
                    segundaRotacion[t.estacionLiderazgo].push(t.id);
                }
                break;
        }
    });

    // Separar estaciones activas por prioridad
    const estacionesPrioridad = estacionesActivas.filter(e => e.esPrioridad);

    // Llenar estaciones prioritarias primero
    estacionesPrioridad.forEach(estacion => {
        llenarEstacionPrioridad(estacion, primeraRotacion, trabajadoresLibres, trabajadoresEntrenamiento);
        llenarEstacionPrioridad(estacion, segundaRotacion, trabajadoresLibres, trabajadoresEntrenamiento);
    });

    // Asignar trabajadores libres restantes respetando capacidad
    trabajadoresLibres.forEach(t => {
        if (t.estacionesAsignadas.length === 0) return;

        // Excluir entrenadores que ya están asignados con su entrenado
        const yaAsignado = trabajadoresEntrenamiento.some(te => te.entrenadorId === t.id);
        if (yaAsignado) return;

        // Verificar si ya fue asignado a estación prioritaria
        const yaEnPrioridad = estacionesPrioridad.some(e => 
            primeraRotacion[e.id]?.includes(t.id) || segundaRotacion[e.id]?.includes(t.id)
        );
        if (yaEnPrioridad) return;

        // Primera rotación - buscar estación con espacio disponible
        asignarATrabajadorConCapacidad(t, primeraRotacion, estaciones);

        // Segunda rotación - buscar estación diferente con espacio
        asignarATrabajadorConCapacidad(t, segundaRotacion, estaciones, primeraRotacion);
    });

    // GARANTIZAR AL MENOS 1 TRABAJADOR POR ESTACIÓN
    garantizarMinimoTrabajadores(primeraRotacion, estaciones, trabajadores, trabajadoresEntrenamiento);
    garantizarMinimoTrabajadores(segundaRotacion, estaciones, trabajadores, trabajadoresEntrenamiento);

    rotacionActual = { primeraRotacion, segundaRotacion };
    mostrarRotacion();
}

function garantizarMinimoTrabajadores(rotacion, estaciones, todosTrabajadores, trabajadoresEntrenamiento) {
    estaciones.forEach(estacion => {
        // Si la estación está inactiva, no asignar trabajadores
        if (estacion.activa === false) {
            return;
        }
        
        // Si la estación está vacía, asignar al menos 1 trabajador
        if (rotacion[estacion.id].length === 0) {
            // Buscar trabajadores disponibles que puedan trabajar en esta estación
            const disponibles = todosTrabajadores.filter(t => {
                // Debe tener la estación asignada
                if (!t.estacionesAsignadas || !t.estacionesAsignadas.includes(estacion.id)) {
                    return false;
                }
                
                // No debe ser un entrenador ya asignado con su entrenado
                const esEntrenadorAsignado = trabajadoresEntrenamiento.some(te => te.entrenadorId === t.id);
                if (esEntrenadorAsignado) return false;
                
                // No debe estar ya asignado en esta rotación en otra estación
                const yaAsignadoEnOtraEstacion = Object.keys(rotacion).some(estId => 
                    estId !== estacion.id && rotacion[estId].includes(t.id)
                );
                
                return !yaAsignadoEnOtraEstacion;
            });

            // Si hay trabajadores disponibles, asignar el primero
            if (disponibles.length > 0) {
                rotacion[estacion.id].push(disponibles[0].id);
            } else {
                // Si no hay disponibles sin asignar, buscar cualquiera que pueda trabajar ahí
                const cualquierDisponible = todosTrabajadores.find(t => 
                    t.estacionesAsignadas && 
                    t.estacionesAsignadas.includes(estacion.id) &&
                    !trabajadoresEntrenamiento.some(te => te.entrenadorId === t.id)
                );
                
                if (cualquierDisponible) {
                    rotacion[estacion.id].push(cualquierDisponible.id);
                }
            }
        }
    });
}

function asignarATrabajadorConCapacidad(trabajador, rotacion, estaciones, rotacionAnterior = null) {
    // Filtrar estaciones asignadas al trabajador que tengan espacio Y estén activas
    const estacionesDisponibles = trabajador.estacionesAsignadas.filter(estacionId => {
        const estacion = estaciones.find(e => e.id === estacionId);
        if (!estacion || estacion.activa === false) return false; // Excluir inactivas
        
        const espacioDisponible = estacion.cantidadTrabajadores - rotacion[estacionId].length;
        const yaAsignado = rotacion[estacionId].includes(trabajador.id);
        
        // Si hay rotación anterior, intentar asignar a estación diferente
        const esEstacionAnterior = rotacionAnterior ? rotacionAnterior[estacionId]?.includes(trabajador.id) : false;
        
        return espacioDisponible > 0 && !yaAsignado && !esEstacionAnterior;
    });

    // Si no hay estaciones diferentes disponibles, permitir la misma
    if (estacionesDisponibles.length === 0 && trabajador.estacionesAsignadas.length === 1) {
        const estacionId = trabajador.estacionesAsignadas[0];
        const estacion = estaciones.find(e => e.id === estacionId);
        if (estacion && estacion.activa !== false && 
            rotacion[estacionId].length < estacion.cantidadTrabajadores &&
            !rotacion[estacionId].includes(trabajador.id)) {
            estacionesDisponibles.push(estacionId);
        }
    }

    // Asignar a una estación aleatoria de las disponibles
    if (estacionesDisponibles.length > 0) {
        const idx = Math.floor(Math.random() * estacionesDisponibles.length);
        const estacionSeleccionada = estacionesDisponibles[idx];
        // Verificar nuevamente antes de agregar (por seguridad)
        if (!rotacion[estacionSeleccionada].includes(trabajador.id)) {
            rotacion[estacionSeleccionada].push(trabajador.id);
        }
    }
}

function llenarEstacionPrioridad(estacion, rotacion, trabajadoresLibres, trabajadoresEntrenamiento) {
    const asignados = rotacion[estacion.id].length;
    const necesarios = estacion.cantidadTrabajadores - asignados;
    
    if (necesarios <= 0) return;

    // Buscar trabajadores disponibles para esta estación
    const disponibles = trabajadoresLibres.filter(t => 
        t.estacionesAsignadas.includes(estacion.id) &&
        !trabajadoresEntrenamiento.some(te => te.entrenadorId === t.id) &&
        !rotacion[estacion.id].includes(t.id)
    );

    // Asignar hasta llenar la capacidad máxima
    for (let i = 0; i < Math.min(necesarios, disponibles.length); i++) {
        const trabajador = disponibles[i];
        // Verificar nuevamente antes de agregar (por seguridad)
        if (!rotacion[estacion.id].includes(trabajador.id) && 
            rotacion[estacion.id].length < estacion.cantidadTrabajadores) {
            rotacion[estacion.id].push(trabajador.id);
        }
    }
}

function mostrarRotacion() {
    if (!rotacionActual) return;

    const container = document.getElementById('rotacion-container');
    container.innerHTML = `
        <div id="rotacion-captura">
            <h3>Primera Rotación</h3>
            ${generarVistaRotacion(rotacionActual.primeraRotacion)}
            <h3 style="margin-top: 2rem;">Segunda Rotación</h3>
            ${generarVistaRotacion(rotacionActual.segundaRotacion)}
        </div>
    `;
}

function generarVistaRotacion(rotacion) {
    return `
        <div class="rotacion-horizontal-container">
            <div class="rotacion-horizontal">
                ${estaciones.map(estacion => {
                    const esInactiva = estacion.activa === false;
                    const trabajadoresAsignados = rotacion[estacion.id] || [];
                    const trabajadoresInfo = trabajadoresAsignados.map(tId => {
                        const trabajador = trabajadores.find(t => t.id === tId);
                        if (!trabajador) return null;
                        
                        const clases = [];
                        if (trabajador.esEntrenador || trabajador.entrenadorId) {
                            clases.push('trabajador-entrenamiento');
                        }
                        if (trabajador.esLider) {
                            clases.push('trabajador-lider');
                        }
                        
                        return `<div class="trabajador-item-vertical ${clases.join(' ')}">${trabajador.nombre}</div>`;
                    }).filter(t => t !== null).join('');
                    
                    return `
                        <div class="estacion-columna ${esInactiva ? 'estacion-inactiva' : ''}">
                            <div class="estacion-header-vertical">
                                <h4>${estacion.nombre}</h4>
                                ${esInactiva ? '<span class="badge badge-inactive">Inactiva</span>' : ''}
                                <span class="badge">${trabajadoresAsignados.length}/${estacion.cantidadTrabajadores}</span>
                            </div>
                            <div class="trabajadores-lista-vertical">
                                ${esInactiva ? '<p class="sin-trabajadores">Desactivada</p>' : (trabajadoresInfo || '<p class="sin-trabajadores">Sin asignar</p>')}
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;
}

async function capturarRotacion() {
    const elemento = document.getElementById('rotacion-captura');
    if (!elemento) {
        alert('Genera una rotación primero');
        return;
    }
    
    try {
        // Método 1: Usar html2canvas si está disponible
        if (typeof html2canvas !== 'undefined') {
            // Mostrar mensaje de espera
            const mensajeEspera = document.createElement('div');
            mensajeEspera.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,0.8);color:white;padding:20px;border-radius:8px;z-index:10000;';
            mensajeEspera.textContent = '📸 Capturando rotación completa...';
            document.body.appendChild(mensajeEspera);
            
            // Obtener todos los contenedores de rotación
            const contenedores = elemento.querySelectorAll('.rotacion-horizontal-container');
            
            // Temporalmente remover límites de altura para captura completa
            contenedores.forEach(cont => {
                cont.style.maxHeight = 'none';
                cont.style.overflow = 'visible';
            });
            
            // Capturar con scroll completo - CALIDAD 1080p (FULL HD)
            const canvas = await html2canvas(elemento, {
                backgroundColor: document.body.classList.contains('dark-mode') ? '#1a1a1a' : '#ffffff',
                scale: 5, // ✅ CALIDAD 1080p: 5x resolución (FULL HD)
                logging: false,
                useCORS: true,
                allowTaint: true,
                scrollX: 0,
                scrollY: -window.scrollY, // Capturar desde el inicio
                windowWidth: elemento.scrollWidth,
                windowHeight: elemento.scrollHeight,
                width: elemento.scrollWidth,
                height: elemento.scrollHeight,
                x: 0,
                y: 0,
                imageTimeout: 0, // Sin timeout para mejor calidad
                removeContainer: true,
                foreignObjectRendering: false, // Mejor compatibilidad
                letterRendering: true // Mejor renderizado de texto
            });
            
            // Restaurar estilos originales
            contenedores.forEach(cont => {
                cont.style.maxHeight = '600px';
                cont.style.overflow = 'auto';
            });
            
            // Remover mensaje de espera
            document.body.removeChild(mensajeEspera);
            
            // Descargar imagen con CALIDAD 1080p (FULL HD)
            canvas.toBlob(blob => {
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.download = `rotacion-1080p-${new Date().toISOString().split('T')[0]}.png`;
                link.href = url;
                link.click();
                URL.revokeObjectURL(url);
                
                // Mostrar información de calidad 1080p
                const sizeInMB = (blob.size / 1024 / 1024).toFixed(2);
                const width = canvas.width;
                const height = canvas.height;
                alert(`✅ Rotación capturada en CALIDAD 1080p (FULL HD)!\n\n` +
                      `📊 Detalles:\n` +
                      `• Resolución: 5x (calidad 1080p)\n` +
                      `• Dimensiones: ${width} x ${height} px\n` +
                      `• Tamaño: ${sizeInMB} MB\n` +
                      `• Perfecta para impresión profesional\n` +
                      `• Incluye todas las estaciones de ambas rotaciones`);
            }, 'image/png', 1.0); // ✅ Calidad 1.0 = sin compresión
        } 
        // Método 2: Abrir en nueva ventana para imprimir/guardar
        else {
            const contenido = elemento.innerHTML;
            const ventana = window.open('', '_blank', 'width=1200,height=800');
            ventana.document.write(`
                <html>
                <head>
                    <title>Rotación Completa REWS v8.0.5</title>
                    <link rel="stylesheet" href="styles.css">
                    <style>
                        body { padding: 20px; background: white; }
                        .rotacion-horizontal-container { 
                            max-height: none !important; 
                            overflow: visible !important;
                            border: 1px solid #ddd;
                        }
                        @media print {
                            .no-print { display: none; }
                            body { margin: 0; }
                            @page { size: landscape; margin: 1cm; }
                        }
                    </style>
                </head>
                <body>
                    <h1 style="text-align:center;">Rotación Completa de Personal</h1>
                    <p style="text-align:center;">REWS v8.0.5 - ${new Date().toLocaleDateString()}</p>
                    ${contenido}
                    <div class="no-print" style="margin-top: 20px; text-align: center;">
                        <button onclick="window.print()" style="padding: 10px 20px; margin: 5px; cursor: pointer; background:#2196F3; color:white; border:none; border-radius:4px;">📄 Imprimir/Guardar como PDF</button>
                        <button onclick="window.close()" style="padding: 10px 20px; margin: 5px; cursor: pointer; background:#757575; color:white; border:none; border-radius:4px;">❌ Cerrar</button>
                    </div>
                </body>
                </html>
            `);
        }
    } catch (error) {
        console.error('Error al capturar:', error);
        alert('❌ Error al capturar.\n\nAlternativas:\n- Usa Ctrl+P para imprimir\n- Usa Ctrl+Shift+S para captura de pantalla del navegador');
    }
}

function elementToDataUrl(element) {
    return new Promise((resolve) => {
        const rect = element.getBoundingClientRect();
        const canvas = document.createElement('canvas');
        canvas.width = rect.width * 2;
        canvas.height = rect.height * 2;
        const ctx = canvas.getContext('2d');
        ctx.scale(2, 2);
        
        // Dibujar fondo
        ctx.fillStyle = document.body.classList.contains('dark-mode') ? '#1a1a1a' : '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        resolve(canvas.toDataURL('image/png'));
    });
}

// CONFIGURACIÓN
function toggleModoOscuro() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('modoOscuro', isDark);
}

function exportarDatos() {
    const datos = {
        estaciones,
        trabajadores,
        fecha: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rews-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
}

function importarDatos() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = e => {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = event => {
            try {
                const datos = JSON.parse(event.target.result);
                estaciones = datos.estaciones || [];
                trabajadores = datos.trabajadores || [];
                localStorage.setItem('estaciones', JSON.stringify(estaciones));
                localStorage.setItem('trabajadores', JSON.stringify(trabajadores));
                cargarEstaciones();
                cargarTrabajadores();
                alert('Datos importados correctamente');
            } catch (error) {
                alert('Error al importar datos');
            }
        };
        reader.readAsText(file);
    };
    input.click();
}

function mostrarGuia() {
    const contenido = `
        <h2>Guía de Uso</h2>
        <h3>1. Estaciones</h3>
        <p>Crea estaciones de trabajo definiendo nombre, cantidad de trabajadores necesarios y si es prioritaria.</p>
        
        <h3>2. Trabajadores</h3>
        <p>Agrega trabajadores y asígnalos a una o más estaciones. Marca si son entrenadores o líderes.</p>
        
        <h3>3. Rotación</h3>
        <p>Genera automáticamente la rotación. Los trabajadores se distribuyen según sus estaciones asignadas.</p>
        
        <h3>Códigos de Color:</h3>
        <p>🟠 Naranja: Entrenamiento</p>
        <p>🟢 Verde: Liderazgo</p>
        
        <button class="btn-primary" onclick="cerrarModal()">Cerrar</button>
    `;
    mostrarModal(contenido);
}

function mostrarAcercaDe() {
    const contenido = `
        <h2>Acerca de REWS</h2>
        <p><strong>Versión:</strong> 8.0.5</p>
        <p><strong>Descripción:</strong> Sistema de Rotación y Gestión Inteligente de Personal</p>
        <p><strong>Plataformas:</strong> Web, Android, iOS, PC</p>
        <p><strong>Tecnología:</strong> HTML5, CSS3, JavaScript</p>
        <p><strong>Nuevo:</strong> Layout horizontal con scroll para 30+ estaciones</p>
        <p style="margin-top: 1.5rem; color: #666; font-size: 0.9rem;">Desarrollado por Brandon Josue Hidalgo Paz</p>
        <p style="margin-top: 1rem;">© 2024 REWS</p>
        <button class="btn-primary" onclick="cerrarModal()">Cerrar</button>
    `;
    mostrarModal(contenido);
}
