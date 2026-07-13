const API_URL = `http://${window.location.hostname}:3001`;

export async function getUbicaciones() {
    
    const response = await fetch(`${API_URL}/api/ubicaciones`);

    return await response.json();
};

export async function cambiarEstadoUbicacion(id, estado){

    const response = await fetch(
        `/api/ubicacion/${id}/estado`,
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

export const registrarUbi = async (formData) => {

    const response = await fetch('/api/ubicacion', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al registrar ubicacion');
    }

    return await data;
};

export const actualizarUbicacion = async (id, formData) => {
    
    const response = await fetch(`/api/ubicacion/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    });

    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.message || 'Error al actualizar ubicacion');
    }

    return data;
};
