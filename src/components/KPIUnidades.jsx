import { useEffect, useState } from "react";
import { Ambulance } from "lucide-react";
import { getUnidadesServicio } from "../services/dashboardService";

function KPIUnidades({ darkMode }) {

    const [total, setTotal] = useState(0);

    useEffect(() =>{

        async function cargar() {

            try {
                const data = await getUnidadesServicio();

                console.log(data);

                setTotal(data.total);

            } catch (error) {

                console.error(error);
            }
        }

        cargar();
        

    }, []);

    return (

        <div 
            className={`flex items-center gap-1 sm:gap-1.5 md:gap-2 px-2 sm:px-2.5 md:px-4 py-2 sm:py-2 md:py-2.5 rounded-lg sm:rounded-xl border-2 font-bold transition-all text-xs sm:text-sm md:text-base ${
                darkMode
                    ? 'bg-blue-900/20 border-blue-800 text-blue-400'
                    : 'bg-blue-50 border-blue-200 text-blue-600 shadow-lg shadow-blue-100'
            }`}
        >

            <Ambulance className="w-3 h-3 sm:w-4 h-4 md:w-5 h-5 shrink-0" />

            <span className="truncate">
                
                {total}

                <span className="hidden sm:inline ml-1">
                    Unidades en servicio
                </span>
            </span>
        </div>
    );
}

export default KPIUnidades;