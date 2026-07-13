export const getUnidades = async () => {

    try {

        const response = await fetch(
            '/api/unidades',
            {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            }
        );

        const data = await response.json();

        return data;

    } catch (error) {

        console.error(error);

        throw error;
    }
};

export async function cambiarEstadoUnidades(id, estado) {

    const response = await fetch(
        `/api/unidades/${id}/estado`,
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

export const getUnidadById = async (id) =>{
   
    try {

        const response = await fetch(
            `/api/unidades/${id}`,
            {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            }
        );

        return await response.json();
    } catch (error) {

        console.error(error);

        throw error;
    }
};