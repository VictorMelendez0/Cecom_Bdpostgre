import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children, allowedRoles }) {

    const token = localStorage.getItem('token');

    const userRole = localStorage.getItem('user_role');

    // No login
    if (!token) {
        return <Navigate to="/" />;
    }

    // Rol no permitido
    if (!allowedRoles.includes(userRole)) {
        return <Navigate to="/no-autorizado" />;
    }

    return children;
}

export default ProtectedRoute;