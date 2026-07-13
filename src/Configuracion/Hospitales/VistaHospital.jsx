import React, { useState, useEffect, useRef} from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  X, Menu, Sun, Moon, ToggleRight,  ToggleLeft,  SquarePen,  
} from 'lucide-react';
import KPIUnidades from '../../components/KPIUnidades';
import Sidebar from '../../components/Sidebar';
import { cambiarEstadoHospital, getHospitales } from '../../services/hospitalesService';
import AgregarHospital from './AgregarHospital';
import EditarHospital from './EditarHospital';


const coloresSector = (sector, darkMode) => {
    const mapas = {
        IMSS: {
            bg: darkMode
                ? 'bg-emerald-950/30 border border-transparent'
                : 'bg-emerald-100 border border-emerald-300',
            text: darkMode
                ? 'text-emerald-400'
                : 'text-emerald-700'
        },
        PRIVADO: {
            bg: darkMode
                ? 'bg-amber-950/30 border border-transparent'
                : 'bg-amber-100 border border-amber-300',
            text: darkMode
                ? 'text-amber-400'
                : 'text-amber-700'
        },
        ISSSTE: {
             bg: darkMode
                ? 'bg-[#710431]950/30 border border-transparent'
                : 'bg-[#710431]/15 border border-[#710431]/20',
            text: darkMode
                ? 'text-[#A50849]/100'
                : 'text-[#710431]/90'
        },
        PUBLICO: {
            bg: darkMode
                ? 'bg-blue-950/30 border border-transparent'
                : 'bg-blue-100 border border-blue-300',
            text: darkMode
                ? 'text-blue-400'
                : 'text-blue-700'
        }
    };

    return mapas[sector] || {
        bg: darkMode 
            ? 'bg-gray-800 border border-gray-700' 
            : 'bg-gray-100 border border-gray-300',
        text: darkMode 
            ? 'text-gray-400' 
            : 'text-gray-600'
    }
};



const VistaHospital = () => {

  const navigate = useNavigate();
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
      if (typeof window === 'undefined') return false;
      const savedTheme = localStorage.getItem('app-theme');
      if (savedTheme === 'dark') return true;
      if (savedTheme === 'light') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    });

  
  const [hospital, setHospital] = useState([]);
  const actualizandoRef = useRef(false);
  const [agregarHospital, setAgregarHospital] = useState(false);
  const [editar, setEditar] = useState(false);
  const [hosptalEditar, setHospitalEditar] = useState(null); 

  const setTheme = (isDark) => {
    localStorage.setItem('app-theme', isDark ? 'dark' : 'light');
    setDarkMode(isDark);
  };
  const toggleTheme = () => setTheme(!darkMode);

    const toggleEstadoHospital = async (hospital) => {

        try {

            actualizandoRef.current = true;

            const nuevoActivo = !hospital.activo;

            setHospital(prev =>

                prev.map(h =>

                    h.id_hospital === hospital.id_hospital
                        ? {
                            ...h,
                            activo: nuevoActivo,
                            estatus_hospital: nuevoActivo
                                ? 'Activo'
                                : 'Inactivo'
                        }
                        : h
                )
            );

            await cambiarEstadoHospital(
                hospital.id_hospital,
                nuevoActivo
            );

            console.log("Actualizado");

        } catch (error) {

            console.error(error);

            setHospital(prev =>

                prev.map(h =>

                    h.id_hospital === hospital.id_hospital
                        ? {
                            ...h,
                            activo: hospital.activo,
                            estatus_hospital: hospital.activo
                                ? 'Activo'
                                : 'Inactivo'
                        }
                        : h
                )
            );
        } finally {

            setTimeout(() =>{
                actualizandoRef.current = false;
            }, 1500);
        }
    };

    const cargarHospital = async () => {

        if (actualizandoRef.current) return;

        try {

            const data = await getHospitales();

            setHospital(data.hospital);

        } catch (error) {
            
            console.error(error);
        }
    };


    const abrircelular = (telefono) => {

        const numero = telefono.replace(/\D/g, "");

        const esMovil = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

        const mensaje = encodeURIComponent("Hola, me comunico de Terapia Movil Ambulancias.")

        if (esMovil) {
            window.location.href = `tel:${telefono}`;
        } else {
            window.open(
                `https://web.whatsapp.com/send?phone=52${numero}&text=${mensaje}`,
                "_blank"
            )
        }
    };

    const abrirMaps = (hospital) => {

        const direccionCompuesta = [
            hospital.nombre,
            hospital.direccion,
            hospital.municipio,
            hospital.estado
        ]
            .filter(Boolean)
            .join(", ")

        console.log('Direccion:', direccionCompuesta);
        
        const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(direccionCompuesta)}&travelmode-driving`;

        window.open(url, "_blank", "noopener,noreferrer");
    };

    useEffect(() => {

        cargarHospital();

        const actualizacion = setInterval(() => {
            cargarHospital();
        }, 10000)

        return () => {
            
            clearInterval(actualizacion);
        };

    }, []);
  

  return (
    <div className={`flex min-h-screen transition-colors duration-500 ${darkMode ? 'bg-[#050a18] text-white' : 'bg-white text-gray-900'}`}>
      
        <Sidebar
            darkMode={darkMode}
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
        />

        <main className="flex-1 flex flex-col min-w-0 lg:ml-56 sm:lg:ml-64 w-full">
            <header className={`sticky top-0 z-20 flex justify-between items-center p-3 sm:p-4 md:p-6 transition-colors duration-500 border-b ${
            darkMode ? 'bg-[#050a18]/80 border-gray-800 backdrop-blur-md' : 'bg-white/80 border-gray-100 backdrop-blur-md'
            }`}>
            <div className="flex items-center gap-2 sm:gap-4 min-w-0">
                <button onClick={() => setSidebarOpen(true)} className={`p-2 rounded-lg sm:rounded-xl border-2 lg:hidden ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                    <Menu className="w-4 h-4 sm:w-5 h-5" />
                </button>
                <div className="min-w-0">
                <h2 className={`text-lg sm:text-2xl md:text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-950'}`}>Configuración de Hospitales</h2>
                <p className={`text-xs sm:text-sm ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Gestión de catálogo de hospitales registrados</p>
                </div>  
            </div>

            <div className="flex items-center gap-1 sm:gap-2 md:gap-3 shrink-0">
                <KPIUnidades darkMode={darkMode} />
                <button onClick={toggleTheme} className={`p-2 sm:p-2 md:p-2.5 rounded-lg sm:rounded-xl border-2 cursor-pointer ${darkMode ? 'bg-gray-800 border-gray-700 text-yellow-400' : 'bg-white border-gray-300 text-gray-600'}`}>
                {darkMode ? <Sun className="w-4 h-4 sm:w-5 h-5" /> : <Moon className="w-4 h-4 sm:w-5 h-5" />}
                </button>
            </div>
            </header>
            
            <div className="flex-1 p-3 sm:p-4 md:p-8 overflow-auto">

                
                    <button 
                        onClick={() => setAgregarHospital(true)}
                        title='Agregar Hospital'
                        className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer  ${darkMode
                            ? 'text-white bg-blue-900 hover:bg-blue-800' : 'text-white bg-slate-700 hover:bg-slate-500'}`}
                    >
                        Agregar hospital +
                    </button>
                

                {/*Tabla hospitales*/}
                <div className="p-4 overflow-x-auto -mx-3 sm:-mx-4 px-3 sm:px-4 md:mx-0 md:px-0">
                    
                    <table className="w-full text-left border-collapse min-w-[600px]"> 
                        <thead>
                        <tr className="text-gray-500 text-[9px] sm:text-[10px] uppercase tracking-widest border-b border-gray-800">
                            <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Nombre</th>
                            <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Clave</th>
                            <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Sector</th>
                            <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Telefono</th>
                            <th className={`pb-3 sm:pb-4 font-bold px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Estado</th>
                            <th className={`pb-3 sm:pb-4 font-bold text-right px-2 ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>Acciones</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800/50">
                        {hospital.length > 0 ? hospital.map((hospital, index) => {

                            const estilos = coloresSector(hospital.sector, darkMode);

                            return(

                                <tr key={hospital.id_hospital} className="group hover:bg-gray-800/30 transition-colors">

                                    {/* Nombre: Siempre visible (negro en claro, blanco en oscuro) */}
                                    <td className={`py-2 sm:py-4 px-2 font-bold text-[10px] sm:text-xs ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                        <div className="flex items-center gap-2">

                                            <button
                                                onClick={() => abrirMaps(hospital)}
                                                title="Abrir en Google Maps"
                                                className='cursor-pointer'
                                            >
                                                {hospital.nombre}
                                            </button>
                                        </div>  
                                    </td>

                                    {/* clave: Gris claro en oscuro, gris oscuro en claro */}
                                    <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                    {hospital.clave}
                                    </td>

                                    {/* sector: Gris claro en oscuro, gris oscuro en claro */}
                                    <td className="py-2 sm:py-4 px-2 text-[10px] sm:text-xs">
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-medium ${estilos.bg} ${estilos.text}`}>
                                            {hospital.sector}
                                        </span>
                                    </td>
                                    {/* Telefono: Badge (mantienen colores pastel porque ya son legibles) */}
                                    <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                        {hospital.telefono ? (
                                            <button
                                                onClick={() => abrircelular(hospital.telefono)}
                                                className="hover:text-emerald-600 hover:underline transition-colors"
                                                title="Enviar Whatsapp"
                                            >
                                                {hospital.telefono}
                                            </button>
                                        ) : (
                                            "---"
                                        )}
                                    </td>

                                    {/* Estado */}
                                    <td className={`py-2 sm:py-4 px-2 text-[10px] sm:text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                        <button
                                            title='Activar / Desactivar'
                                            onClick={() => toggleEstadoHospital(hospital)}
                                            className={`inline-flex items-center justify-center gap-2 p-1 sm:p-1.5 rounded-lg cursor-pointer transition-colors text-[10px] sm:text-xs font-medium
                                                ${darkMode 
                                                    ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' 
                                                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                                }`}
                                        >
                                            {hospital.estatus_hospital === 'Activo' ? (
                                                <>
                                                    <ToggleRight 
                                                        className="w-4 h-4 sm:w-5 h-5" 
                                                        style={{ color: '#22C55E' }} // Verde para activo
                                                    />
                                                    <span className="text-green-600 dark:text-green-400">{hospital.estatus_hospital}</span>

                                                </>
                                                
                                            ) : (
                                                <>
                                                    <ToggleLeft 
                                                        className="w-4 h-4 sm:w-5 h-5" 
                                                        style={{ color: '#6B7280' }} 
                                                    />
                                                    <span className="text-gray-500 dark:text-gray-400">
                                                        {hospital.estatus_hospital}
                                                    </span>
                                                </>
                                            )}
                                        </button>
                                    </td>

                                    <td className="py-2 sm:py-4 px-2 text-right whitespace-nowrap space-x-1">
                                        <button 
                                            onClick={() => {
                                                setHospitalEditar(hospital);
                                                setEditar(true);
                                            }}
                                            title='Editar'
                                            className={`p-1 sm:p-1.5 rounded-lg cursor-pointer transition-colors inline-block 
                                                ${darkMode 
                                                ? 'bg-gray-800 hover:bg-gray-700' 
                                                : 'bg-gray-100 hover:bg-gray-200'
                                                }`}
                                        >
                                        <SquarePen 
                                            className="w-3 h-3 sm:w-4 h-4" 
                                            style={{ color: '#3E1DE2' }} // Amarillo brillante (Yellow-500 de Tailwind)
                                        />
                                        </button>
                                    </td>
                                </tr>
                            );
                        }) : (
                            <tr>
                            <td colSpan="7" className="py-8 text-center text-gray-500 italic text-xs sm:text-sm">
                                No se encontraron usuarios
                            </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </div>
        </main>
        <AgregarHospital
            isOpen = {agregarHospital}
            OnClose = {() => setAgregarHospital(false)}
            darkMode = {darkMode}
        />
        <EditarHospital
            isOpen={editar}
            onClose={() => setEditar(false)}
            darkMode={darkMode}
            hospitalEditar={hosptalEditar}
            recargarEditar={cargarHospital}
        />
    </div>
  );
};

export default VistaHospital;