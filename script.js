// Datos de la aplicación
let miembros = JSON.parse(localStorage.getItem('miembros')) || [];
let pagos = JSON.parse(localStorage.getItem('pagos')) || [];

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    inicializarNavegacion();
    cargarDatosIniciales();
    actualizarEstadisticas();
    actualizarSelectMiembros();
    renderizarMiembros();
    renderizarPagos();
    
    // Event listeners para formularios
    document.getElementById('form-miembro').addEventListener('submit', agregarMiembro);
    document.getElementById('form-pago').addEventListener('submit', registrarPago);
});

// Navegación entre secciones
function inicializarNavegacion() {
    const navLinks = document.querySelectorAll('.nav-menu a');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            
            // Ocultar todas las secciones
            document.querySelectorAll('.section').forEach(section => {
                section.classList.remove('active');
            });
            
            // Mostrar sección objetivo
            document.getElementById(targetId).classList.add('active');
        });
    });
}

// Cargar datos iniciales si no existen
function cargarDatosIniciales() {
    if (miembros.length === 0) {
        miembros = [
            {
                id: 1,
                nombre: "Juan Pérez",
                email: "juan@email.com",
                telefono: "123-456-7890",
                tipoMembresia: "premium",
                fechaRegistro: new Date().toISOString()
            },
            {
                id: 2,
                nombre: "María García",
                email: "maria@email.com",
                telefono: "098-765-4321",
                tipoMembresia: "basica",
                fechaRegistro: new Date().toISOString()
            }
        ];
        guardarMiembros();
    }
}

// Guardar datos en localStorage
function guardarMiembros() {
    localStorage.setItem('miembros', JSON.stringify(miembros));
}

function guardarPagos() {
    localStorage.setItem('pagos', JSON.stringify(pagos));
}

// Actualizar estadísticas
function actualizarEstadisticas() {
    document.getElementById('total-miembros').textContent = miembros.length;
    
    const membresiasActivas = miembros.filter(m => 
        pagos.some(p => p.miembroId === m.id && 
        new Date(p.fecha).getMonth() === new Date().getMonth())
    ).length;
    
    document.getElementById('membresias-activas').textContent = membresiasActivas;
    
    const ingresosMes = pagos
        .filter(p => new Date(p.fecha).getMonth() === new Date().getMonth())
        .reduce((total, pago) => total + pago.monto, 0);
    
    document.getElementById('ingresos-mes').textContent = `$${ingresosMes}`;
}

// Actualizar select de miembros en formulario de pagos
function actualizarSelectMiembros() {
    const select = document.getElementById('miembro-pago');
    select.innerHTML = '<option value="">Seleccionar miembro</option>';
    
    miembros.forEach(miembro => {
        const option = document.createElement('option');
        option.value = miembro.id;
        option.textContent = `${miembro.nombre} (${miembro.tipoMembresia})`;
        select.appendChild(option);
    });
}

// Agregar nuevo miembro
function agregarMiembro(e) {
    e.preventDefault();
    
    const form = e.target;
    const nuevoMiembro = {
        id: Date.now(),
        nombre: document.getElementById('nombre').value,
        email: document.getElementById('email').value,
        telefono: document.getElementById('telefono').value,
        tipoMembresia: document.getElementById('tipo-membresia').value,
        fechaRegistro: new Date().toISOString()
    };
    
    miembros.push(nuevoMiembro);
    guardarMiembros();
    renderizarMiembros();
    actualizarSelectMiembros();
    actualizarEstadisticas();
    
    form.reset();
    alert('Miembro agregado exitosamente!');
}

// Registrar pago
function registrarPago(e) {
    e.preventDefault();
    
    const miembroId = parseInt(document.getElementById('miembro-pago').value);
    const monto = parseFloat(document.getElementById('monto').value);
    const fecha = document.getElementById('fecha-pago').value;
    
    const nuevoPago = {
        id: Date.now(),
        miembroId: miembroId,
        monto: monto,
        fecha: fecha,
        estado: 'Completado'
    };
    
    pagos.push(nuevoPago);
    guardarPagos();
    renderizarPagos();
    actualizarEstadisticas();
    
    e.target.reset();
    alert('Pago registrado exitosamente!');
}

// Renderizar lista de miembros
function renderizarMiembros() {
    const cuerpoTabla = document.getElementById('cuerpo-tabla');
    cuerpoTabla.innerHTML = '';
    
    miembros.forEach(miembro => {
        const fila = document.createElement('tr');
        
        fila.innerHTML = `
            <td>${miembro.nombre}</td>
            <td>${miembro.email}</td>
            <td>${miembro.telefono}</td>
            <td>${miembro.tipoMembresia.charAt(0).toUpperCase() + miembro.tipoMembresia.slice(1)}</td>
            <td>
                <button class="btn-eliminar" onclick="eliminarMiembro(${miembro.id})">
                    Eliminar
                </button>
            </td>
        `;
        
        cuerpoTabla.appendChild(fila);
    });
}

// Renderizar lista de pagos
function renderizarPagos() {
    const cuerpoPagos = document.getElementById('cuerpo-pagos');
    cuerpoPagos.innerHTML = '';
    
    pagos.forEach(pago => {
        const miembro = miembros.find(m => m.id === pago.miembroId);
        const fila = document.createElement('tr');
        
        fila.innerHTML = `
            <td>${miembro ? miembro.nombre : 'Miembro no encontrado'}</td>
            <td>$${pago.monto}</td>
            <td>${new Date(pago.fecha).toLocaleDateString()}</td>
            <td>${pago.estado}</td>
        `;
        
        cuerpoPagos.appendChild(fila);
    });
}

// Eliminar miembro
function eliminarMiembro(id) {
    if (confirm('¿Estás seguro de que quieres eliminar este miembro?')) {
        miembros = miembros.filter(m => m.id !== id);
        pagos = pagos.filter(p => p.miembroId !== id);
        
        guardarMiembros();
        guardarPagos();
        renderizarMiembros();
        renderizarPagos();
        actualizarSelectMiembros();
        actualizarEstadisticas();
        
        alert('Miembro eliminado exitosamente!');
    }
}

// Función para buscar miembros
function buscarMiembros(termino) {
    return miembros.filter(miembro =>
        miembro.nombre.toLowerCase().includes(termino.toLowerCase()) ||
        miembro.email.toLowerCase().includes(termino.toLowerCase())
    );
}

// Ejemplo de uso de búsqueda (podrías agregar un campo de búsqueda en el HTML)
// function inicializarBusqueda() {
//     const inputBusqueda = document.createElement('input');
//     inputBusqueda.type = 'text';
//     inputBusqueda.placeholder = 'Buscar miembros...';
//     inputBusqueda.addEventListener('input', function(e) {
//         const resultados = buscarMiembros(e.target.value);
//         // Actualizar la tabla con los resultados
//     });
// }