const API_URL = `http://${window.location.hostname}:3001`;

export async function getHospitales() {

    const response = await fetch(`${API_URL}/api/hospitales`);

    return await response.json();
};

export async function cambiarEstadoHospital(id, estado) {

    const response = await fetch(
        `/api/hospital/${id}/estado`,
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

export const registrarHosp = async (formData) => {

    const response = await fetch('/api/hospital', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al registrar hospital');
    }

    return await data;
};

export const actualizarHospital = async (id, formData) => {

    const response = await fetch(`/api/hospital/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al actualizar hospital');
    }

    return data;
};

