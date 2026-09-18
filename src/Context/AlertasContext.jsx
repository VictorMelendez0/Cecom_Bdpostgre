import React, { createContext, useContext} from "react";

const AlertasContext = createContext();

export const AlertasProvider = ({ children, alertas }) => {

    return (
        <AlertasContext.Provider value={{ alertas }}>
            {children}
        </AlertasContext.Provider>
    );
};

export const useAlertas = () => {
    return useContext(AlertasContext);
};