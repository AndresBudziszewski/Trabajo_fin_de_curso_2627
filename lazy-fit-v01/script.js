// Guardamos el catálogo completo para poder buscar sin volver a cargar el JSON.
let productos = [];
const catalogo = document.getElementById('catalogo');
const buscador = document.getElementById('buscador');
const estado = document.getElementById('estado');

// Leemos el fichero local mediante una petición HTTP.
async function cargarProductos() {
    try {
        const respuesta = await fetch('data/productos.json');
        if (!respuesta.ok) throw new Error('No se pudo leer el JSON');
        productos = await respuesta.json();
        if (!Array.isArray(productos)) throw new Error('Formato JSON incorrecto');
        mostrarProductos(productos);
        buscador.disabled = false;
    } catch (error) {
        catalogo.replaceChildren();
        estado.textContent = 'No se pudo cargar el catálogo. Comprueba el fichero JSON y abre la web con un servidor local.';
        console.error(error);
    }
}

// Creamos elementos del DOM usando textContent para tratar los datos como texto.
function crearElemento(etiqueta, texto, clase) {
    const elemento = document.createElement(etiqueta);
    elemento.textContent = texto;
    if (clase) elemento.className = clase;
    return elemento;
}

function valor(dato, unidad = '') {
    if (dato === null || dato === undefined) return 'No indicado';
    return String(dato).replace('.', ',') + unidad;
}

function lista(datos) {
    if (!Array.isArray(datos)) return 'No indicado';
    return datos.length ? datos.join(', ') : 'Ninguno declarado en el JSON';
}

function mostrarProductos(listaProductos) {
    catalogo.replaceChildren();
    estado.textContent = listaProductos.length + ' de ' + productos.length + ' productos';
    if (listaProductos.length === 0) estado.textContent = 'No se encontraron productos.';
    for (const producto of listaProductos) {
        const tarjeta = document.createElement('article');
        tarjeta.className = 'tarjeta';
        const formato = producto.formato || {};
        const nutricion = producto.nutricion_por_100 || {};
        const etiquetado = producto.etiquetado || {};
        tarjeta.appendChild(crearElemento('p', producto.marca || 'Marca no indicada', 'marca-producto'));
        tarjeta.appendChild(crearElemento('h3', producto.nombre));
        tarjeta.appendChild(crearElemento('p', valor(formato.cantidad_neta, ' ' + (formato.unidad_medida || '')) + ' · ' + (formato.tipo_envase || 'Formato no indicado'), 'formato'));
        const precio = typeof producto.precio_eur === 'number' ? producto.precio_eur.toFixed(2).replace('.', ',') + ' €' : 'Precio no indicado';
        tarjeta.appendChild(crearElemento('p', precio, 'precio'));
        tarjeta.appendChild(crearElemento('p', 'Información por 100 ' + (formato.unidad_medida || 'g/ml'), 'base-nutricional'));
        const macros = document.createElement('div');
        macros.className = 'macros';
        const campos = [['Calorías', nutricion.kcal, ' kcal'], ['Proteínas', nutricion.proteinas, ' g'], ['Hidratos', nutricion.hidratos, ' g'], ['Grasas', nutricion.grasas, ' g'], ['Azúcares', nutricion.azucares, ' g'], ['Fibra', nutricion.fibra, ' g']];
        for (const campo of campos) {
            const bloque = crearElemento('div', campo[0], 'macro');
            bloque.appendChild(crearElemento('strong', valor(campo[1], campo[2])));
            macros.appendChild(bloque);
        }
        tarjeta.appendChild(macros);
        const detalle = document.createElement('details');
        detalle.appendChild(crearElemento('summary', 'Ver etiquetado y detalles'));
        detalle.appendChild(crearElemento('p', 'Grasas saturadas: ' + valor(nutricion.grasas_saturadas, ' g') + ' · Sal: ' + valor(nutricion.sal, ' g')));
        detalle.appendChild(crearElemento('p', 'Ingredientes: ' + (etiquetado.ingredientes_texto || 'No indicado')));
        detalle.appendChild(crearElemento('p', 'Alérgenos: ' + lista(etiquetado.alergenos)));
        detalle.appendChild(crearElemento('p', 'Trazas: ' + lista(etiquetado.trazas)));
        const aditivos = Array.isArray(etiquetado.aditivos) ? etiquetado.aditivos.map(a => [a.codigo, a.nombre, a.funcion].filter(Boolean).join(' · ')) : null;
        detalle.appendChild(crearElemento('p', 'Aditivos: ' + lista(aditivos)));
        tarjeta.appendChild(detalle);
        catalogo.appendChild(tarjeta);
    }
}

// Quitamos las tildes y diferencias entre mayúsculas y minúsculas al buscar.
function normalizar(texto) {
    return texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

buscador.addEventListener('input', function () {
    const texto = normalizar(buscador.value.trim());
    const filtrados = productos.filter(producto => normalizar(producto.nombre).includes(texto));
    mostrarProductos(filtrados);
});

cargarProductos();
