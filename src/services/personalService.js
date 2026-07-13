const API_URL = `http://${window.location.hostname}:3001`;

export const obtenerPersonal = async () => {

    try {

        const response = await fetch(
            `${API_URL}/api/personal`
        );

        const data = await response.json();

        return data;

    } catch (error) {

        console.error(error);

        return {
            success: false,
            personal: []
        };
    }
};

export async function cambiarEstadoPersonal(id, estado) {

    const response = await fetch(
        `/api/personal/${id}/estado`,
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

export const crearPersonal = async (formData) => {

    const response = await fetch(`${API_URL}/api/personal`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al registrar personal');
    }

    return data;
};

export const obtenerPersonalPorId = async (id) => {

    try {

        const response = await fetch(
            `${API_URL}/api/personal/${id}`
        );

        return await response.json();

    } catch (error) {

        console.error(error);

        return {
            success: false
        };
    }
};

export const actualizarPersonal = async (id_personal, formData) => {
    const response = await fetch(`/api/personal/${id_personal}`, {
        method: 'PUT',
        headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al actualizar personal');
    }

    return data;
};