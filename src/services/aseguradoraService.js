const API_URL = `http://${window.location.hostname}:3001`;

export async function getAseguradora() {

    const response = await fetch(`${API_URL}/api/aseguradora`);

    return await response.json();
};

export async function cambiarEstadoAseguradora(id, estado) {

    const response = await fetch(
        `/api/aseguradora/${id}/estado`,
        {
            method: 'PUT',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({
                estado
            })
        }
    );

    return await response.json();    
};

export const registrarAseg = async (formData) => {

    const response = await fetch('/api/aseguradora', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al registrar aseguradora');
    }

    return await data;
};

export const editarAseg = async (id, datosaseg) =>{

    const response = await fetch(`/api/aseguradora/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(datosaseg)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al actualizar usuario');
    }

    return data;
};
