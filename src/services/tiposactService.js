const API_URL = `http://${window.location.hostname}:3001`;

export async function getTiposActivos() {

    const response = await fetch(`${API_URL}/api/tipos`);

    return await response.json();
};

export async function cambiarEstadoTipos(id, estado) {
    
    const response = await fetch(
        `/api/tipos/${id}/estado`,
        {
            method: 'PUT',
            headers: {
                'Content-Type': 'Application/json'
            },

            body: JSON.stringify({
                estado
            })
        }
    );

    return await response.json();
};

export const registrarTipo = async (formData) => {

    const response = await fetch('/api/tipos', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al registrar tipo de dato');
    }

    return await data;
};

export const actualizarTipos = async (id, formData) => {

    const response = await fetch(`/api/tipos/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al actualizar tipo')
    }

    return data;
};

