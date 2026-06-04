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

export const crearUsuario = async (formData) =>{

    const response = await fetch(
        `${API_URL}/api/usuarios`,
        {
            method: 'POST',
            body: formData
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw data;
    }

    return data;
};

