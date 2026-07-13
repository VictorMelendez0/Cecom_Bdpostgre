const API_URL = `http://${window.location.hostname}:3001`;

export async function getUsuarios() {

    const response = await fetch(`${API_URL}/api/usuarios`);

    return await response.json();
}

export async function cambiarEstadoUsuario(id, estado) {

    const response = await fetch(
        `/api/usuarios/${id}/estado`,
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

export const crearUsuario = async (formData) => {
    const response = await fetch('/api/usuarios', {
        method: 'POST',
        body: formData
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al crear usuario');
    }

    return data;
};

export const actualizarUsuario = async (id, datosUsuario) =>{
    const response = await fetch(`/api/usuarios/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(datosUsuario)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al actualizar usuario');
    }

    return data;
};

export const cambiarPasswordUsuario = async (id_usuario, password) =>{
    const response = await fetch(`/api/usuarios/${id_usuario}/password`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ password })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error al cambiar contraseña');
    }
    return data;
};