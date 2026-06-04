export async function getUnidadesServicio() {

    const response = await fetch(
        `/api/dashboard/unidades-servicio`
    );

    return await response.json();
}