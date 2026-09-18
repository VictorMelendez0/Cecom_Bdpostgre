import React, { useEffect, useState } from "react";

import { useNavigate, useLocation } from "react-router-dom";
import {
    X, ChartNoAxesCombined,  Hospital,  CircleDollarSign,  Building,
    TicketCheck, Ambulance, HeartHandshake, AlertTriangle, Clipboard,
    Settings, Clock, LogOut,
} from "lucide-react";

import { logout } from "../utils/auth";

const NavItem = ({ icon: Icon, label, color, to, darkMode, active, onClick}) => {
    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-3 w-full p-2 sm:p-2.5 rounded-lg sm:rounded-xl transition-all duration-300 cursor-pointer
                ${
                active
                    ? darkMode
                        ? "bg-blue-600/20 text-white"
                        : "bg-blue-50 text-blue-700"
                    : darkMode
                    ? "text-gray-200 hover:text-white hover:bg-gray-800"
                    : "text-gray-500 hover:bg-gray-50"
                }`}
        >
            <Icon className="w-4 h-4 sm:w-5 shrink-0" color={color} />
            <span className="text-xs sm:text-sm truncate">{label}</span>
        </button>
    );
};

const Sidebar = ({ darkMode, sidebarOpen, setSidebarOpen }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [hora, setHora] = useState("");
    const [fecha, setFecha] = useState("");
    const [nombreUsuario, setNombreUsuario] = useState("");

    const handleNavigation = (path) => {
        navigate(path);
        setSidebarOpen(false);
    };

    const menu = [
        {
            title: "Principal",
            items: [
                {
                    label: "Panel de control",
                    icon: ChartNoAxesCombined,
                    color: "#00D6C1",
                    path: "/dashboard",
                },
            ],
        },
        {
            title: "Operación",
            items: [
                { label: "IMSS", icon: Hospital, color: "#4CAE6B", path: "/folios-imss" },
                { label: "Privados", icon: CircleDollarSign, color: "#EFB810", path: "/privados" },
                { label: "Aseguradoras", icon: Building, color: "#C678ED", path: "/aseguradoras" },
                { label: "Eventos", icon: TicketCheck, color: "#1B70C5", path: "/eventos" },
            ],
        },
        {
            title: "Gestion",
            items: [
                { label: "Asig. de unidades", icon: Ambulance, color: "#DB0000", path: "/asignar_unidad" },
                { label: "Apoyos", icon: HeartHandshake, color: "#F25FF2", path: "/apoyos" },
                { label: "Incidencias", icon: AlertTriangle, color: "#f23c4d", path: "/incidencias"},
                { label: "Novedades", icon: Clipboard, color: "#A67030", path: "/novedades" },
                { label: "Config", icon: Settings, color: "#8F85BC", path: "/configuracion" },
            ],
        },
    ];

    useEffect(() => {
        const nombre = localStorage.getItem("user_name");

        if (nombre) {
            setNombreUsuario(nombre);
        }
    }, []);

    useEffect(() => {
        const actualizarHora = () => {
            const ahora = new Date();

            setHora(
                ahora.toLocaleTimeString("es-MX", {
                    hour:"2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    hour12: false,
                })
            );

            setFecha(
                ahora.toLocaleDateString("es-MX", {
                    weekday: "long",
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                })
            );
        };

        actualizarHora();

        const intervalo = setInterval(actualizarHora, 1000);

        return () => clearInterval(intervalo);
    }, []);

    return (
        <>
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <aside
                className={`w-56 sm:w-64 fixed h-full shadow-xl border-r z-50 transition-transform duration-300 flex flex-col
                ${darkMode ? "bg-[#0b1120] border-gray-800" : "bg-white border-gray-100"}
                ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
            >
                <div className="p-4 sm:p-6 pb-2">
                    <div className="flex items-center justify-between mb-3 sm:mb-4">
                        <h1 
                            className={`text-lg sm:text-xl font-bold tracking-tight ${
                                darkMode ? "text-white" : "text-gray-900"
                            }`}
                        >
                            VitalRoute
                        </h1>

                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="lg:hidden p-2 text-gray-500"
                        >
                            <X className="w-5 h-5 sm:w-6 sm:h-6" />
                        </button>
                    </div>
                </div>

                <nav className="flex-1 overflow-y-auto px-4 sm:px-6 py-2 space-y-1">
                    {menu.map((section) => (
                        <div key={section.title}>
                            <p className="text-[9px] sm:text-[10px] uppercase tracking-widest font-bold opacity-60 mt-4 mb-2">
                                {section.title}
                            </p>

                            {section.items.map((item) => (
                                <NavItem
                                    key={item.path}
                                    icon={item.icon}
                                    label={item.label}
                                    color={item.color}
                                    darkMode={darkMode}
                                    active={location.pathname === item.path}
                                    onClick={() => handleNavigation(item.path)}
                                />
                            ))}
                        </div>
                    ))}
                </nav>

                {/* PIE DEL SIDEBAR */}
                <div
                className={`p-3 sm:p-4 border-t ${
                    darkMode ? "border-gray-800" : "border-gray-100"
                }`}
                >
                    <div className={`mb-3 px-3 py-2 rounded-xl ${
                            darkMode
                                ? "bg-gray-900/50 border border-gray-800"
                                : "bg-gray-100 border border-gray-200"
                        }`}
                    >
                        <p className="text-xs opacity-70">
                            Sesion iniciada
                        </p>
                        <p className="text-sm font-semibold truncate">
                            {nombreUsuario}
                        </p>
                    </div>
                    <div
                        className={`flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-2 sm:py-3 mb-2 rounded-lg sm:rounded-xl border ${
                        darkMode
                            ? "bg-gray-900/50 border-gray-800"
                            : "bg-gray-100 border-gray-200"
                        }`}
                    >
                        <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-blue-500 shrink-0" />

                        <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-mono font-bold leading-none truncate">
                            {hora}
                        </p>

                        <p className="text-[8px] sm:text-[9px] opacity-70 uppercase mt-0.5 truncate">
                            {fecha}
                        </p>
                        </div>
                    </div>

                    <button
                        onClick={() => logout(navigate)}
                        className="flex items-center gap-2 sm:gap-3 w-full p-2 sm:p-2.5 rounded-lg sm:rounded-xl text-gray-500 hover:text-[#EC6F7C] hover:bg-[#EC6F7C]/10 transition-all cursor-pointer"
                    >
                        <LogOut className="w-3 h-3 sm:w-4 sm:h-4 shrink-0" />

                        <span className="text-xs sm:text-sm font-medium truncate">
                        Cerrar Sesión
                        </span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
