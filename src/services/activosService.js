const API_URL = `http://${window.location.hostname}:3001`;

export async function getActivos() {
    const response = await fetch(`${API_URL}/api/activos`);

    return await response.json();
};

export async function cambiarEdtadoActivo(id, estado) {

    const response = await fetch(
        `/api/activos/${id}/estado`,
        {
            method: 'PUT',
            headers: {
                'Content-type': 'Application/json'
            },

            body: JSON.stringify({
                estado
            })
        }
    );

    return await response.json();
};