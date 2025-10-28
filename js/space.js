const API_PLANETAS = "https://images-api.nasa.gov/";

//Importante, verán que uso comentarios que empiezan con:
//? para indicar funciones principales o importantes, y comentarios normales para aclaraciones menores.
//! para indicar advertencias o notas importantes sobre el código.
//Esto lo hago porque tengo una extensión que resalta esos comentarios y me ayuda a organizar el código.

// Escape simple HTML (pequeña protección cuando mostramos texto)
function escapeHtml(str = '') {
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

//? Funcion de busqueda dentro de la API y renderizar resultados en #contenedor (case-insensitive)
async function buscador(query) {
	const cont = document.getElementById('contenedor');
	cont.innerHTML = '';
	if (!query || !query.trim()) return;

	try {
		const url = `${API_PLANETAS}search?q=${encodeURIComponent(query)}&media_type=image`;
		const res = await fetch(url);
		const json = await res.json();
		const items = json?.collection?.items || [];

		const minusculas = query.toLowerCase();
		const filtros = items.filter(it => (it?.data?.[0]?.title || '').toLowerCase().includes(minusculas));

		if (!filtros.length) {
			cont.innerHTML = '<p class="text-center">No se encontraron imágenes</p>';
			return;
		}

		const row = document.createElement('div');
		row.className = 'row row-cols-1 row-cols-sm-2 row-cols-md-3 g-3';

		filtros.forEach(it => {
			const datos = it.data?.[0];
			const enlaces = it.links?.[0];
			if (!datos || !enlaces) return;

			const col = document.createElement('div');
			col.className = 'col';
			col.innerHTML = `
				<div class="card shadow-sm h-100">
					<img src="${escapeHtml(enlaces.href)}" class="card-img-top" alt="${escapeHtml(datos.title)}">
					<div class="card-body d-flex flex-column">
						<h5 class="card-title">${escapeHtml(datos.title || 'Sin título')}</h5>
						<p class="card-text">${escapeHtml((datos.description || 'Sin descripción').slice(0,150))}${(datos.description && datos.description.length>150? '...':'')}</p>
						<small class="text-muted mt-auto">${datos.date_created ? new Date(datos.date_created).toLocaleDateString() : ''}</small>
					</div>
				</div>
			`;
			row.appendChild(col);
		});

		cont.appendChild(row);
	} catch (err) {
		console.error('buscador error', err);
		cont.innerHTML = '<p class="text-center text-danger">Error al cargar imágenes</p>';
	}
}

//? Inicializa búsqueda en tiempo real sobre input.form-control con debounce 100ms
function iniciarBusquedaEnTiempoReal() {
	const input = document.querySelector('input.form-control');
	if (!input) return;

	let timer = null;
	input.addEventListener('input', (e) => {
		clearTimeout(timer);
		const value = e.target.value || '';
		timer = setTimeout(() => buscador(value), 100);
        //! No poner menos de 100ms para evitar demasiadas llamadas a la API, genera errores en la busqueda
	});
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciarBusquedaEnTiempoReal);
else iniciarBusquedaEnTiempoReal();
