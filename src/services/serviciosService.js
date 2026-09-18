export async function getServicios() {
    const response = await fetch('/api/servicios');

    return await response.json();
};

export async function getTiposServicios() {

    const response = await fetch('/api/tiposServicios');

    return  await response.json();    
}

export async function cambiarEstadoServicio(id, estado) {
    
    const response = await fetch(
        `/api/servicios/${id}/estado`,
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

export const registrarServicio = async (formData) => {

    const response = await fetch('/api/servicios', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al registrar servicio');
    }

    return await data;
};

export const actualizarServicio = async (id, formData) => {

    const response = await fetch(`/api/servicios/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al actualizar servicio')
    }

    return data;
};