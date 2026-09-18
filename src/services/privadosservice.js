export async function getPrivados() {
    
    const response = await fetch('/api/folio_privados');

    return await response.json();
};

export async function getUltimoFolioCotizacion() {

    const response = await fetch('/api/folio_cotizacion');

    return await response.json();    
};

export const registrarCotizacion = async (formData) => {

    const token = localStorage.getItem('token');

    const response = await fetch('/api/cotizaciones', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al registrar cotizacion');
    }

    return await data;
};

export async function getCotizaciones() {

    const response = await fetch('/api/datos_cotizaciones');

    return await response.json();

};

export const registrarServicioPrivados = async (formData) => {

    const token = localStorage.getItem('token');

    const response = await fetch('/api/servicioPrivado', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
    });

    const result = await response.json();

    if (result.cambio_personal) {
        alert(
            `Cambio de personal detectado\n\n` +
            `Personal anterior:\n` +
            (
                result.personal_anterior.length > 0
                    ? result.personal_anterior
                        .map(p => `ID Personal: ${p.id_personal} | Rol: ${p.id_rol}`)
                        .join('\n')
                    : 'Sin personal asignado'
            ) +
            `\n\nPersonal actual:\n` +
            (
                result.personal_nuevo.length > 0
                    ? result.personal_nuevo
                        .map(p => `ID Personal: ${p.id_personal} | Rol: ${p.id_rol}`)
                        .join('\n')
                    : 'Sin personal asignado'
            )
        );
    }

    if (!response.ok) {
        throw new Error(result.message || 'Error al registrar servicio provado');
    }
    return await result;
};

export async function getServiciosPrivados() {
    
    const response = await fetch('/api/serviciosGen');

    return await response.json();
};

export const guardarTiemposPrivados = async (id, formData) => {

    const token = localStorage.getItem('token');

    const response = await fetch(`api/serviciosPrivados/guardar_tiempos/${id}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al guardar los tiempos')
    }

    return data;
};


export const modificarServiciosPrivados = async (id, formData) => {

    const token = localStorage.getItem('token');

    const response = await fetch(`/api/serviciosPrivados/modificar/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al modificar servicio')
    }

    return data;
};


