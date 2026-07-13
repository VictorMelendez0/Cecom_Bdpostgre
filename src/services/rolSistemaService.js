export const obtenerRolesSistema = async () => {

    try {

        const response = await fetch('/api/rol_sistema');

        const data = await response.json();

        return data;

    } catch (eeror) {

        console.error(error);

        return {
            success: false,
            roles_sistema: []
        };
    }
};

export const ObtenerRolesOp = async () => {

    try {

        const response = await fetch('/api/roles_op');

        const data = await response.json();

        return data;
    } catch (error) {

        console.error(error);

        return {
            success: false,
            roles_op: []
        };
    }
};