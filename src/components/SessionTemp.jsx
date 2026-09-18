import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";


const TIEMPO_INACTIVIDAD = 30 * 60 * 1000; // 30 minutos
const TIEMPO_ADVERTENCIA = 2 * 60 * 1000; // 2 minutos

function SessionTimeout() {

    const navigate = useNavigate();

    const [mostrarAdvertencia, setMostrarAdvertencia] = useState(false);
    const [segundosRestantes, setSegundosRestantes] = useState(120);
    

    const timeoutInactividadRef = useRef(null);
    const timeoutCierreRef = useRef(null);
    const intervaloRef = useRef(null);

    const sesionActivaRef = useRef(false);
    const mostrarAdvertenciaRef = useRef(false);

    const cerrarSesion = () => {

        console.log("Cerrando sesion");

        clearTimeout(timeoutInactividadRef.current);
        clearTimeout(timeoutCierreRef.current);
        clearInterval(intervaloRef.current);

        sesionActivaRef.current = false;

        localStorage.removeItem('token');
        localStorage.removeItem('user_name');
        localStorage.removeItem('user_id');
        localStorage.removeItem('user_role');

        navigate("/", { replace: true });
    };

    const mostrarAviso = () => {

        mostrarAdvertenciaRef.current = true;

        setMostrarAdvertencia(true);
        setSegundosRestantes(120);

        clearInterval(intervaloRef.current);
        clearTimeout(timeoutCierreRef.current);

        let segundos = 120;

        intervaloRef.current = setInterval(() => {

            segundos--;

            setSegundosRestantes(segundos);

            if (segundos <= 0) {

                clearInterval(intervaloRef.current);
                
                cerrarSesion();
            }

        }, 1000);

    };


    const iniciarTemporizador = () => {

        const token = localStorage.getItem("token");

        if (!token) {
            return;
        }

        if (mostrarAdvertenciaRef.current) {
            return;
        }

        clearTimeout(timeoutInactividadRef.current);

        timeoutInactividadRef.current = setTimeout(() => {

            mostrarAviso();

        }, TIEMPO_INACTIVIDAD);
    };

    const continuarSesion = () => {

        clearTimeout(timeoutCierreRef.current);
        clearInterval(intervaloRef.current);

        mostrarAdvertenciaRef.current = false;

        setMostrarAdvertencia(false);
        setSegundosRestantes(120);

        iniciarTemporizador();
    };

    useEffect(() => {

        const comprobarSesion = () => {

            const token = localStorage.getItem('token');

            if (token && !sesionActivaRef.current) {

                sesionActivaRef.current = true;

                iniciarTemporizador();
            }

            if (!token && sesionActivaRef.current) {

                sesionActivaRef.current = false;

                clearTimeout(timeoutInactividadRef.current);
                clearTimeout(timeoutCierreRef.current);
                clearInterval(intervaloRef.current);
            }
        };

        comprobarSesion();

        const intervaloSesion = setInterval(() => {

            comprobarSesion();

        }, 1000);

        const eventos = [
            "mousemove",
            "mousedown",
            "keydown",
            "scroll",
            "touchstart",
            "click"
        ];

        const manejarActividad = () => {

            const token = localStorage.getItem("token");

            if (!token) {
                return;
            }

            if (mostrarAdvertenciaRef.current) {
                return;
            }

            iniciarTemporizador();
        };

        eventos.forEach((evento) => {

            window.addEventListener(
                evento,
                manejarActividad
            );

        });

        return () => {

            clearInterval(intervaloSesion);

            clearTimeout(timeoutInactividadRef.current);
            clearTimeout(timeoutCierreRef.current);
            clearInterval(intervaloRef.current);


            eventos.forEach((evento) => {

                window.removeEventListener(
                    evento,
                    manejarActividad
                );

            });

        };

    }, []);

    if (!mostrarAdvertencia) {
        return null;
    }

    const minutos = Math.floor(
        segundosRestantes / 60
    );

    const segundos = segundosRestantes % 60;

    const tiempoFormateado = 
        `${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`;
    

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">

            <div className="w-full max-w-md bg-[#111827] border border-gray-700 rounded-2xl shadow-2xl p-6">

                <div className="flex items-center gap-4 mb-5">

                    <div className="w-12 h-12 rounded-full bg-yellow-500/10 flex items-center justify-center">
                        
                        <span className="text-2xl">
                            ⚠️
                        </span>

                    </div>

                    <div>

                        <h2 className="text-white text-lg font-bold">
                            Sesion por expirar
                        </h2>

                        <p className="text-gray-400 text-sm">
                            No hemos detectado actividad.
                        </p>

                    </div>

                </div>

                <p className="text-gray-300 text-sm leading-relaxed mb-5">
                    Tu sesión se cerrará automáticamente por inactividad,
                    ¿Deseas continuar en sesión?
                </p>

                <div className="flex justify-center mb-6">

                    <div className="text-4xl font-mono font-bold text-white tracking-wider">
                        {tiempoFormateado}
                    </div>

                </div>

                <div className="flex flex-col sm:flex-row gap-3">

                    <button
                        type="button"
                        onClick={cerrarSesion}
                        className="flex-1 px-4 py-3 rounded-xl bg-gray-700 hover:bg-gray-600 text-white font-semibold transition"
                    >
                        Cerrar sesión
                    </button>

                    <button
                        type="button"
                        onClick={continuarSesion}
                        className="flex-1 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold transition"
                    >
                        Seguir conectado
                    </button>

                </div>
                
            </div>

        </div>

    );
};

export default SessionTimeout;