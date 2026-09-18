export async function getActivos() {
    const response = await fetch('/api/activos');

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

export const registrarActivo = async (formData) => {

    const response = await fetch('/api/activos', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al registrar activo');
    }

    return await data;
};

export const actualizarActivo = async (id, formData) => {

    const response = await fetch(`/api/activos/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al actualizar activo')
    }

    return data;
};