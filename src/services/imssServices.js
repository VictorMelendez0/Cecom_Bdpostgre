export async function getImss() {

    const response = await fetch(`/api/folio_imss`);

    return await response.json();    
};

export const registrarSolicitante = async (formData) => {

    const response = await fetch('/api/solicitantes', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message ||  'Error al registrar solicitante');
    }

    return await data;
};

export const registrarServicioImss = async (formData) => {

    const token = localStorage.getItem('token');

    const response = await fetch('/api/servicio', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
    });

    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.message || 'Error al registrar servicio');
    }

    return await data;
};

export async function getserviciosImss() {

    const response = await fetch(`/api/serviciosGen`);

    return await response.json();  
};

export const asignarUnidadImss = async (id, formData) => {

    const token = localStorage.getItem('token');

    const response = await fetch(`/api/serviciosImss/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al asignar unidad')
    }

    return data;
};

export const guardarTiempos = async (id, formData) => {

    const token = localStorage.getItem('token');

    const response = await fetch(`/api/serviciosImss/guardar-tiempos/${id}`, {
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


export const modificarServicioImss = async (id, formData) => {

    const token = localStorage.getItem('token');

    const response = await fetch(`/api/serviciosImss/modificar/${id}`, {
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

export async function getAuditorias(id) {

    const response = await fetch(
        `/api/audit_log_imss/${id}`
    );

    if (!response.ok) {
        throw new Error('Error al obtenerla auditoria');
    }

    return await response.json();
};

export const cancelarServicioImss = async (id, formData) => {

    const token = localStorage.getItem('token');

    const response = await fetch(`/api/serviciosImss/cancelacion/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al cancelar servicio');
    }

    return await data;
};

export const finalizarServicioImss  = async (id, formData) => {

    const token = localStorage.getItem('token');

    const response = await fetch (`/api/servicioImss/finalizacion/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al finalizar servicio');
    }

    return await data;
};