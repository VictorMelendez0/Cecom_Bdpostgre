import { useEffect, useState } from "react";
import { Ambulance } from "lucide-react";
import { getAsignaciones } from "../services/asignacionService";

function KPIUnidades({ darkMode }) {

    const [totalEnServicio, setTotalEnServicio] = useState(0);

    useEffect(() =>{

        async function cargar() {

            try {

                const data = await getAsignaciones();
                const lista = Array.isArray(data) ? data : (data.asignaciones || []);

                const conteoEnservicio = lista.reduce((acc, item) => {
                    return item.estatus === 'en_servicio' ? acc + 1 : acc;
                },0);

                setTotalEnServicio(conteoEnservicio);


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
                
                {totalEnServicio}

                <span className="hidden sm:inline ml-1">
                    Unidades en servicio
                </span>
            </span>
        </div>
    );
}

export default KPIUnidades;