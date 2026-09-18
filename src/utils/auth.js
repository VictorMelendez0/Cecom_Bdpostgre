import { replace } from "react-router-dom";

export const logout = (navigate) => {

    localStorage.removeItem("token");
    localStorage.removeItem("user_name");
    localStorage.removeItem("user_id");
    localStorage.removeItem("user_role");

    navigate("/", { replace: true});
};