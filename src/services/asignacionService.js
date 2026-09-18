export const registrarAsignacion = async (formData) => {

    const response = await fetch('/api/asignaciones', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    });

    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.message || 'Error al realizar asignacion');
    }

    return await data;
};

export const getAsignaciones = async () => {

    try {
        const response = await fetch(
            `/api/asignaciones`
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

export const actualizarAsignacion = async (id_asignacion, formData) => {
    const response = await  fetch(`/api/asignacion/${id_asignacion}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    });

    const data =await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al actualizar asignación')
    }

    return data;
};

export const finalizarAsignacion = async (id) => {

    const response = await fetch(`/api/asignacion/${id}/close`,{
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        }
    });

    const data = await response.json();

    if (!response.ok){
        throw new Error(data.message || 'Error al finalizar asignacion');
    }

    return data;
};

export const getHistorial = async () => {
     
    const response = await fetch(
        `/api/historial`
    );

    const data = await response.json();

    return data;
     
};


