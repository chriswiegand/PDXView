"use client";

import { useState, useEffect, useRef } from "react";
import WorldMap from "@/components/WorldMap";
import { Target, Layers, RadioReceiver, ShieldAlert, Cpu, Video, Flame, Plane, Activity, Bus, Siren, CloudLightning, Wifi, Zap, Ship, Droplets, Play, Square, Volume2, VolumeX } from 'lucide-react';

export default function Home() {
    const [showTableauModal, setShowTableauModal] = useState(false);
    const [showLiveCamsModal, setShowLiveCamsModal] = useState(false);
    const [showUI, setShowUI] = useState(false);
    const [timeDelta, setTimeDelta] = useState(24); // Default 24 hours

    // Scanner Audio State
    const [isPlayingAudio, setIsPlayingAudio] = useState(false);
    const [audioVolume, setAudioVolume] = useState(0.5);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const toggleAudio = () => {
        if (audioRef.current) {
            if (isPlayingAudio) {
                audioRef.current.pause();
                audioRef.current.src = ""; // Stop buffering
                setIsPlayingAudio(false);
            } else {
                audioRef.current.src = "/api/scanner"; // Proxy bypassing CORS for Broadcastify
                audioRef.current.play().catch(e => console.error("Audio playback failed:", e));
                audioRef.current.volume = audioVolume;
                setIsPlayingAudio(true);
            }
        }
    };

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newVol = parseFloat(e.target.value);
        setAudioVolume(newVol);
        if (audioRef.current) {
            audioRef.current.volume = newVol;
        }
    };

    const [stats, setStats] = useState({
        flights: 0,
        earthquakes: 0,
        satellites: 0,
        fires: 0,
        cameras: 0,
        crimes: 0,
        transit: 0,
        dispatch: 0,
        weather: 0,
        cellular: 0,
        evcharge: 0,
        maritime: 0,
        notam: 0,
        gdelt: 0,
        hydrology: 0,
        traffic: 0,
        outages: 0,
        terrain: 1 // Topo active
    });

    const [activeLayers, setActiveLayers] = useState({
        flights: false,
        earthquakes: true,
        satellites: true,
        fires: true,
        cameras: true,
        crimes: true,
        transit: true,
        dispatch: true,
        weather: true,
        cellular: true,
        evcharge: true,
        maritime: true,
        notam: true,
        gdelt: true,
        hydrology: true,
        traffic: true,
        outages: true,
        terrain: false // Default off because it is heavily resource intensive
    });

    const [crimeFilters, setCrimeFilters] = useState({
        categories: ['Assault', 'Theft', 'Vehicle Crime', 'Burglary', 'Vandalism', 'Drug'],
        daysBack: 30
    });

    const toggleCrimeCategory = (cat: string) => {
        setCrimeFilters(prev => {
            const current = prev.categories;
            if (current.includes(cat)) {
                return { ...prev, categories: current.filter(c => c !== cat) };
            } else {
                return { ...prev, categories: [...current, cat] };
            }
        });
    };

    useEffect(() => {
        const handleOscUpdate = (e: Event) => {
            const { type, count } = (e as CustomEvent).detail;
            setStats((prev) => ({ ...prev, [type]: count }));
        };

        window.addEventListener('osint-update', handleOscUpdate);
        return () => window.removeEventListener('osint-update', handleOscUpdate);
    }, []);

    return (
        <main className="h-screen w-screen overflow-hidden bg-worldview-bg relative">

            {/* LEFT SIDEBAR (Mobile Bottom Sheet / Desktop Left Pane) */}
            <aside className={`
                absolute z-[60] md:z-40
                bottom-0 left-0 w-full md:w-72 
                h-1/2 md:h-full 
                bg-black/90 md:bg-worldview-panel backdrop-blur-xl 
                border-t md:border-t-0 md:border-r border-worldview-border 
                transition-all duration-300 ease-in-out flex flex-col
                ${showUI ? 'translate-y-0 translate-x-0 opacity-100 pointer-events-auto' : 'translate-y-full md:translate-y-0 md:-translate-x-full opacity-0 pointer-events-none'}
            `}>
                <div className="p-3 md:p-4 border-b border-worldview-border shrink-0 bg-black/40 flex justify-between items-center">
                    <h2 className="text-sm md:text-lg font-bold flex items-center gap-2 text-white">
                        <Activity className="w-4 h-4 md:w-5 md:h-5 text-worldview-accent" />
                        Active Signals
                    </h2>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar p-3 md:p-4">
                    <div className="space-y-2 md:space-y-3 font-mono text-[10px] md:text-xs">
                        {/* AIR TRAFFIC */}
                        <button

                            className={`w-full flex justify-between items-center p-2 rounded transition-all ${activeLayers.flights ? 'bg-teal-500/20 text-teal-300 border-l-4 border-teal-400' : 'bg-black/40 text-gray-500 hover:text-gray-300 border-l-4 border-transparent'}`}
                            onClick={() => setActiveLayers(s => ({ ...s, flights: !s.flights }))}
                        >
                            <span className="flex items-center gap-2"><Plane className="w-4 h-4" /> AIR_TRAFFIC</span>
                            <span>{stats.flights > 0 ? stats.flights : 'STANDBY'}</span>
                        </button>

                        {/* SEISMIC EVENTS */}
                        <button
                            className={`w-full flex justify-between items-center p-2 rounded transition-all ${activeLayers.earthquakes ? 'bg-red-500/20 text-red-400 border-l-4 border-red-500' : 'bg-black/40 text-gray-500 hover:text-gray-300 border-l-4 border-transparent'}`}
                            onClick={() => setActiveLayers(s => ({ ...s, earthquakes: !s.earthquakes }))}
                        >
                            <span className="flex items-center gap-2"><Activity className="w-4 h-4" /> SEISMIC_EVENTS</span>
                            <span>{stats.earthquakes > 0 ? stats.earthquakes : 'STANDBY'}</span>
                        </button>

                        {/* SATELLITES */}
                        <button
                            className={`w-full flex justify-between items-center p-2 rounded transition-all ${activeLayers.satellites ? 'bg-white/20 text-gray-200 border-l-4 border-white' : 'bg-black/40 text-gray-500 hover:text-gray-300 border-l-4 border-transparent'}`}
                            onClick={() => setActiveLayers(s => ({ ...s, satellites: !s.satellites }))}
                        >
                            <span className="flex items-center gap-2"><Cpu className="w-4 h-4" /> SATELLITES</span>
                            <span>{stats.satellites > 0 ? stats.satellites : 'STANDBY'}</span>
                        </button>

                        {/* TRAFFIC CAMS */}
                        <button
                            className={`w-full flex justify-between items-center p-2 rounded transition-all ${activeLayers.cameras ? 'bg-blue-500/20 text-blue-400 border-l-4 border-blue-500' : 'bg-black/40 text-gray-500 hover:text-gray-300 border-l-4 border-transparent'}`}
                            onClick={() => setActiveLayers(s => ({ ...s, cameras: !s.cameras }))}
                        >
                            <span className="flex items-center gap-2"><Video className="w-4 h-4" /> TRAFFIC_CAMS</span>
                            <span>{stats.cameras > 0 ? stats.cameras : 'STANDBY'}</span>
                        </button>

                        {/* METRO CRIME */}
                        <button
                            className={`w-full flex justify-between items-center p-2 rounded transition-all ${activeLayers.crimes ? 'bg-orange-500/20 text-orange-400 border-l-4 border-orange-500' : 'bg-black/40 text-gray-500 hover:text-gray-300 border-l-4 border-transparent'}`}
                            onClick={() => setActiveLayers(s => ({ ...s, crimes: !s.crimes }))}
                        >
                            <span className="flex items-center gap-2"><ShieldAlert className="w-4 h-4" /> METRO_CRIME</span>
                            <span>{stats.crimes > 0 ? stats.crimes : 'STANDBY'}</span>
                        </button>

                        {/* TRANSIT NETWORK */}
                        <button
                            className={`w-full flex justify-between items-center p-2 rounded transition-all ${activeLayers.transit ? 'bg-indigo-500/20 text-indigo-400 border-l-4 border-indigo-500' : 'bg-black/40 text-gray-500 hover:text-gray-300 border-l-4 border-transparent'}`}
                            onClick={() => setActiveLayers(s => ({ ...s, transit: !s.transit }))}
                        >
                            <span className="flex items-center gap-2"><Bus className="w-4 h-4" /> TRANSIT_NETWORK</span>
                            <span>{stats.transit > 0 ? stats.transit : 'STANDBY'}</span>
                        </button>

                        {/* EMERGENCY DISPATCH */}
                        <button
                            className={`w-full flex justify-between items-center p-2 rounded transition-all ${activeLayers.dispatch ? 'bg-yellow-500/20 text-yellow-400 border-l-4 border-yellow-500' : 'bg-black/40 text-gray-500 hover:text-gray-300 border-l-4 border-transparent'}`}
                            onClick={() => setActiveLayers(s => ({ ...s, dispatch: !s.dispatch }))}
                        >
                            <span className="flex items-center gap-2">
                                {activeLayers.dispatch && <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse"></span>}
                                {!activeLayers.dispatch && <Siren className="w-4 h-4" />}
                                EMERGENCY_DISPATCH
                            </span>
                            <span>{stats.dispatch > 0 ? stats.dispatch : 'STANDBY'}</span>
                        </button>

                        {/* SEVERE WEATHER */}
                        <button
                            className={`w-full flex justify-between items-center p-2 rounded transition-all ${activeLayers.weather ? 'bg-purple-500/20 text-purple-400 border-l-4 border-purple-500' : 'bg-black/40 text-gray-500 hover:text-gray-300 border-l-4 border-transparent'}`}
                            onClick={() => setActiveLayers(s => ({ ...s, weather: !s.weather }))}
                        >
                            <span className="flex items-center gap-2">
                                <CloudLightning className="w-4 h-4" /> SEVERE_WEATHER
                            </span>
                            <span>{stats.weather > 0 ? stats.weather : 'STANDBY'}</span>
                        </button>

                        {/* CELLULAR INFRASTRUCTURE */}
                        <button
                            className={`w-full flex justify-between items-center p-2 rounded transition-all ${activeLayers.cellular ? 'bg-cyan-500/20 text-cyan-400 border-l-4 border-cyan-500' : 'bg-black/40 text-gray-500 hover:text-gray-300 border-l-4 border-transparent'}`}
                            onClick={() => setActiveLayers(s => ({ ...s, cellular: !s.cellular }))}
                        >
                            <span className="flex items-center gap-2">
                                <Wifi className="w-4 h-4" /> RF_CELLULAR_NODES
                            </span>
                            <span>{stats.cellular > 0 ? stats.cellular : 'STANDBY'}</span>
                        </button>

                        {/* EV CHARGING */}
                        <button
                            className={`w-full flex justify-between items-center p-2 rounded transition-all ${activeLayers.evcharge ? 'bg-green-500/20 text-green-400 border-l-4 border-green-500' : 'bg-black/40 text-gray-500 hover:text-gray-300 border-l-4 border-transparent'}`}
                            onClick={() => setActiveLayers(s => ({ ...s, evcharge: !s.evcharge }))}
                        >
                            <span className="flex items-center gap-2">
                                <Zap className="w-4 h-4" /> EV_INFRASTRUCTURE
                            </span>
                            <span>{stats.evcharge > 0 ? stats.evcharge : 'STANDBY'}</span>
                        </button>

                        {/* MARITIME AIS */}
                        <button
                            className={`w-full flex justify-between items-center p-2 rounded transition-all ${activeLayers.maritime ? 'bg-blue-600/20 text-blue-300 border-l-4 border-blue-600' : 'bg-black/40 text-gray-500 hover:text-gray-300 border-l-4 border-transparent'}`}
                            onClick={() => setActiveLayers(s => ({ ...s, maritime: !s.maritime }))}
                        >
                            <span className="flex items-center gap-2">
                                <Ship className="w-4 h-4" /> MARITIME_AIS
                            </span>
                            <span>{stats.maritime > 0 ? stats.maritime : 'STANDBY'}</span>
                        </button>

                        {/* NOTAM & TFR RESTRICIONS */}
                        <button
                            className={`w-full flex justify-between items-center p-2 rounded transition-all ${activeLayers.notam ? 'bg-red-600/20 text-red-300 border-l-4 border-red-600' : 'bg-black/40 text-gray-500 hover:text-gray-300 border-l-4 border-transparent'}`}
                            onClick={() => setActiveLayers(s => ({ ...s, notam: !s.notam }))}
                        >
                            <span className="flex items-center gap-2">
                                <Target className="w-4 h-4" /> TFR_RESTRICTIONS
                            </span>
                            <span>{stats.notam > 0 ? stats.notam : 'STANDBY'}</span>
                        </button>

                        {/* GDELT KNOWLEDGE GRAPH */}
                        <button
                            className={`w-full flex justify-between items-center p-2 rounded transition-all ${activeLayers.gdelt ? 'bg-pink-600/20 text-pink-300 border-l-4 border-pink-600' : 'bg-black/40 text-gray-500 hover:text-gray-300 border-l-4 border-transparent'}`}
                            onClick={() => setActiveLayers(s => ({ ...s, gdelt: !s.gdelt }))}
                        >
                            <span className="flex items-center gap-2">
                                <RadioReceiver className="w-4 h-4" /> GDELT_CONFLICT
                            </span>
                            <span>{stats.gdelt > 0 ? stats.gdelt : 'STANDBY'}</span>
                        </button>

                        {/* USGS HYDROLOGY SENSORS */}
                        <button
                            className={`w-full flex justify-between items-center p-2 rounded transition-all ${activeLayers.hydrology ? 'bg-cyan-600/20 text-cyan-300 border-l-4 border-cyan-600' : 'bg-black/40 text-gray-500 hover:text-gray-300 border-l-4 border-transparent'}`}
                            onClick={() => setActiveLayers(s => ({ ...s, hydrology: !s.hydrology }))}
                        >
                            <span className="flex items-center gap-2">
                                <Droplets className="w-4 h-4" /> USGS_HYDROLOGY
                            </span>
                            <span>{stats.hydrology > 0 ? stats.hydrology : 'STANDBY'}</span>
                        </button>

                        {/* LOCAL TRAFFIC INCIDENTS */}
                        <button
                            className={`w-full flex justify-between items-center p-2 rounded transition-all ${activeLayers.traffic ? 'bg-orange-600/20 text-orange-300 border-l-4 border-orange-600' : 'bg-black/40 text-gray-500 hover:text-gray-300 border-l-4 border-transparent'}`}
                            onClick={() => setActiveLayers(s => ({ ...s, traffic: !s.traffic }))}
                        >
                            <span className="flex items-center gap-2">
                                <ShieldAlert className="w-4 h-4" /> LOCAL_TRAFFIC
                            </span>
                            <span>{stats.traffic > 0 ? stats.traffic : 'STANDBY'}</span>
                        </button>

                        {/* UTILITY POWER OUTAGES */}
                        <button
                            className={`w-full flex justify-between items-center p-2 rounded transition-all ${activeLayers.outages ? 'bg-fuchsia-600/20 text-fuchsia-300 border-l-4 border-fuchsia-600' : 'bg-black/40 text-gray-500 hover:text-gray-300 border-l-4 border-transparent'}`}
                            onClick={() => setActiveLayers(s => ({ ...s, outages: !s.outages }))}
                        >
                            <span className="flex items-center gap-2">
                                <CloudLightning className="w-4 h-4" /> POWER_OUTAGES
                            </span>
                            <span>{stats.outages > 0 ? stats.outages : 'STANDBY'}</span>
                        </button>

                        {/* 3D TERRAIN TOPOLOGY */}
                        <button
                            className={`w-full flex justify-between items-center p-2 rounded transition-all ${activeLayers.terrain ? 'bg-green-600/20 text-green-300 border-l-4 border-green-600' : 'bg-black/40 text-gray-500 hover:text-gray-300 border-l-4 border-transparent'}`}
                            onClick={() => setActiveLayers(s => ({ ...s, terrain: !s.terrain }))}
                        >
                            <span className="flex items-center gap-2">
                                <Layers className="w-4 h-4" /> 3D_TERRAIN_MESH
                            </span>
                            <span>{stats.terrain > 0 ? 'ACTIVE' : 'STANDBY'}</span>
                        </button>

                        {/* ACTIVE FIRES */}
                        <button
                            className={`w-full flex justify-between items-center p-2 rounded transition-all ${activeLayers.fires ? 'bg-worldview-accent/20 text-worldview-accent border-l-4 border-worldview-accent' : 'bg-black/40 text-gray-500 hover:text-gray-300 border-l-4 border-transparent'}`}
                            onClick={() => setActiveLayers(s => ({ ...s, fires: !s.fires }))}
                        >
                            <span className="flex items-center gap-2"><Flame className="w-4 h-4" /> ACTIVE_FIRES</span>
                            <span>{stats.fires > 0 ? stats.fires : 'STANDBY'}</span>
                        </button>

                        {/* TRUE LIVE CAMS EMBED */}
                        <div className="pt-3 mt-4 border-t border-worldview-border">
                            <button
                                onClick={() => setShowLiveCamsModal(true)}
                                className="w-full bg-red-500/20 hover:bg-red-500/40 text-red-500 border border-red-500/50 text-xs font-bold py-2 rounded transition-colors flex items-center justify-center gap-2"
                            >
                                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                                LIVE CITY CAMS
                            </button>
                        </div>

                    </div>
                </div>
            </aside>

            {/* CENTER MAP AREA */}
            <div className="absolute inset-0 w-full h-full flex flex-col">
                {/* Top Overlay (Banner & Toggle) */}
                <div className="absolute top-0 left-0 w-full p-4 pointer-events-none flex justify-between items-start z-50">
                    {/* Top Banner */}
                    <div className={`glass-panel p-2 md:p-4 pointer-events-auto transition-opacity duration-300 ${showUI ? 'opacity-100' : 'opacity-0'}`}>
                        <h1 className="text-sm md:text-xl font-bold text-worldview-accent tracking-widest uppercase flex items-center gap-2">
                            <Target className="w-4 h-4 md:w-6 md:h-6" />
                            Worldview
                        </h1>
                        <p className="text-[10px] md:text-sm text-gray-400 mt-1 font-mono">Geospatial Command Center</p>
                    </div>

                    {/* Global UI Toggle Component */}
                    <div className="pointer-events-auto">
                        <button
                            onClick={() => setShowUI(!showUI)}
                            className={`px-4 py-2 md:px-6 md:py-3.5 rounded-full shadow-2xl shadow-black flex items-center gap-2 md:gap-3 transition-all cursor-pointer border-2 uppercase tracking-widest text-[10px] md:text-xs font-black ${showUI
                                ? 'bg-black text-gray-400 border-gray-700 hover:text-white hover:border-gray-500'
                                : 'bg-worldview-accent text-black border-worldview-accent hover:bg-white hover:border-white shadow-worldview-accent/30 animate-pulse'
                                }`}
                        >
                            <Layers className="w-4 h-4 md:w-5 md:h-5" />
                            <span>{showUI ? 'HIDE INTERFACE' : 'COMMAND CENTER'}</span>
                        </button>
                    </div>
                </div>

                {/* 3D Map Background */}
                <div className="absolute inset-0 z-0">
                    <WorldMap activeLayers={activeLayers} crimeFilters={crimeFilters} timeDelta={timeDelta} />
                </div>

                {/* Targeting reticle aesthetic in center */}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-30 z-10">
                    <div className="w-[300px] h-[300px] md:w-[400px] md:h-[400px] border border-worldview-border rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-worldview-accent rounded-full"></div>
                    </div>
                    <div className="absolute w-[600px] md:w-[800px] h-[1px] bg-worldview-border/50"></div>
                    <div className="absolute h-[600px] md:h-[800px] w-[1px] bg-worldview-border/50"></div>
                </div>

                {/* BOTTOM BAR (Event Horizon) */}
                <div style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', pointerEvents: 'none', zIndex: 50 }} className={`p-4 transition-all duration-300 ${showUI ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-full opacity-0 pointer-events-none'}`}>
                    {/* Temporal Delta Slider */}
                    <div className="pointer-events-auto w-full max-w-2xl mx-auto">
                        <div className="glass-panel px-4 py-3 rounded-xl shadow-2xl flex flex-col gap-2 border border-worldview-border bg-black/80 backdrop-blur-md">
                            <div className="flex justify-between items-center text-[10px] md:text-xs font-bold text-gray-300 uppercase tracking-widest">
                                <span>Event Horizon</span>
                                <span className="text-worldview-accent">T-MINUS {timeDelta} {timeDelta === 1 ? 'HOUR' : 'HOURS'}</span>
                            </div>
                            <input
                                type="range"
                                min="1"
                                max="168" // 7 days
                                value={timeDelta}
                                onChange={(e) => setTimeDelta(parseInt(e.target.value))}
                                className="w-full accent-worldview-accent cursor-pointer"
                            />
                            <div className="flex justify-between text-[8px] md:text-[10px] text-gray-500 font-mono">
                                <span>-1H</span>
                                <span>-24H</span>
                                <span>-168H (7D)</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* RIGHT SIDEBAR (Crime Filters, Scanner, etc) */}
            <aside className={`
                absolute z-[70] md:z-40
                bottom-0 right-0 w-full md:w-80 
                h-1/2 md:h-full 
                bg-black/90 md:bg-worldview-panel backdrop-blur-xl 
                border-t md:border-t-0 md:border-l border-worldview-border 
                transition-all duration-300 ease-in-out flex flex-col
                ${showUI ? 'translate-y-0 translate-x-0 opacity-100 pointer-events-auto' : 'translate-y-full md:translate-y-0 md:translate-x-full opacity-0 pointer-events-none'}
            `}>
                <div className="flex-1 overflow-y-auto custom-scrollbar p-3 md:p-4 flex flex-col">

                    {/* Crime Filters Panel (Only show if Crime Layer is Active) */}
                    {activeLayers.crimes && (
                        <div className="p-3 md:p-4 w-full flex-shrink-0 shadow-lg shadow-black/50 pointer-events-auto">
                            <h2 className="text-xs md:text-sm font-bold mb-2 md:mb-3 border-b border-worldview-border pb-1 md:pb-2 flex items-center gap-2 text-white">
                                <ShieldAlert className="w-3 h-3 md:w-4 md:h-4 text-orange-500" />
                                Crime Filters
                            </h2>

                            {/* Days Back Range */}
                            <div className="mb-4">
                                <div className="flex justify-between text-xs text-gray-400 mb-1">
                                    <span>Lookback Period</span>
                                    <span>{crimeFilters.daysBack} Days</span>
                                </div>
                                <input
                                    type="range"
                                    min="1"
                                    max="90"
                                    value={crimeFilters.daysBack}
                                    onChange={(e) => setCrimeFilters(s => ({ ...s, daysBack: parseInt(e.target.value) }))}
                                    className="w-full accent-orange-500"
                                />
                            </div>

                            {/* Category Toggles */}
                            <div className="space-y-2 text-xs">
                                <div className="text-gray-400 mb-1">Categories</div>
                                <div className="grid grid-cols-2 gap-2">
                                    {['Assault', 'Theft', 'Vehicle Crime', 'Burglary', 'Vandalism', 'Drug'].map(cat => {
                                        const isActive = crimeFilters.categories.includes(cat);
                                        let catColor = '';
                                        if (cat === 'Assault') catColor = 'text-red-400';
                                        else if (cat === 'Theft') catColor = 'text-orange-400';
                                        else if (cat === 'Vehicle Crime') catColor = 'text-blue-400';
                                        else if (cat === 'Burglary') catColor = 'text-red-700';
                                        else if (cat === 'Vandalism') catColor = 'text-purple-400';
                                        else if (cat === 'Drug') catColor = 'text-green-400';

                                        return (
                                            <button
                                                key={cat}
                                                onClick={() => toggleCrimeCategory(cat)}
                                                className={`p-1.5 rounded text-center truncate transition-colors ${isActive ? `bg-white/10 ${catColor} font-bold border border-white/20` : 'bg-black/30 text-gray-600'}`}
                                            >
                                                {cat}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Official PPB Dashboard Link */}
                    <button
                        onClick={() => setShowTableauModal(true)}
                        className="w-full mt-4 bg-yellow-500/20 hover:bg-yellow-500/40 text-yellow-500 border border-yellow-500/50 text-xs font-bold py-2 rounded transition-colors flex items-center justify-center gap-2"
                    >
                        📊 Official PPB Dashboards
                    </button>
                    <div className="mt-auto">
                        {/* Hidden Audio Element */}
                        <audio ref={audioRef} preload="none" />
                        {/* Live Audio Scanner */}
                        <div className="pointer-events-auto mt-4 shrink-0">
                            <div className="glass-panel p-3 rounded-xl shadow-lg shadow-black/50 border border-worldview-border bg-black/80 backdrop-blur-md flex flex-col gap-2 w-full">
                                <div className="flex items-center justify-between border-b border-worldview-border pb-2">
                                    <div className="flex items-center gap-2 text-xs md:text-sm font-bold text-white tracking-widest uppercase">
                                        <RadioReceiver className={`w-3 h-3 md:w-4 md:h-4 ${isPlayingAudio ? 'text-red-500 animate-pulse' : 'text-worldview-accent'}`} />
                                        COMM LINK
                                    </div>
                                    {isPlayingAudio && <span className="text-[9px] text-red-500 font-mono animate-pulse uppercase bg-red-500/10 px-1 rounded">LIVE</span>}
                                </div>

                                <div className="flex flex-col gap-2">
                                    <div className="text-[9px] md:text-[10px] text-gray-400 font-mono leading-tight truncate">
                                        CH1: PORTLAND POLICE DISP<br />
                                        SYS: MULTNOMAH COUNTY LE
                                    </div>

                                    <div className="flex items-center gap-2 mt-1">
                                        <button
                                            onClick={toggleAudio}
                                            className={`p-1.5 md:p-2 rounded flex-shrink-0 transition-colors ${isPlayingAudio ? 'bg-red-500/20 text-red-500 hover:bg-red-500/40 border border-red-500/30' : 'bg-worldview-accent/20 text-worldview-accent hover:bg-worldview-accent/40 border border-worldview-accent/30'}`}
                                        >
                                            {isPlayingAudio ? <Square className="w-3 h-3 md:w-4 md:h-4 fill-current" /> : <Play className="w-3 h-3 md:w-4 h-4 fill-current pl-0.5" />}
                                        </button>

                                        <div className="flex-grow flex items-center gap-1.5 md:gap-2 bg-black/50 px-2 py-1 md:py-1.5 rounded border border-white/5">
                                            {audioVolume === 0 ? <VolumeX className="w-3 h-3 text-gray-500" /> : <Volume2 className="w-3 h-3 text-worldview-accent" />}
                                            <input
                                                type="range"
                                                min="0"
                                                max="1"
                                                step="0.05"
                                                value={audioVolume}
                                                onChange={handleVolumeChange}
                                                className="w-full h-1 accent-worldview-accent cursor-pointer"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Official PPB Tableau Modal Embed */}
            {showTableauModal && (
                <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 md:p-8 pointer-events-auto">
                    <div className="relative w-[95vw] h-[95vh] glass-panel border border-yellow-500/50 flex flex-col shadow-2xl overflow-hidden">
                        <div className="flex text-white justify-between items-center px-6 h-[68px] border-b border-worldview-border bg-black/90 shrink-0">
                            <h2 className="text-xl font-bold text-yellow-500 flex items-center gap-2">
                                🏛️ Portland Police Bureau - Monthly Reported Crime Statistics
                            </h2>
                            <button
                                onClick={() => setShowTableauModal(false)}
                                className="text-gray-400 hover:text-white text-3xl leading-none transition-colors"
                            >
                                &times;
                            </button>
                        </div>
                        <div className="w-full h-[calc(100%-68px)] relative bg-white">
                            <iframe
                                src="https://public.tableau.com/views/MonthlyReportedCrimeStatistics/MonthlyStatistics?:embed=y&:showVizHome=no&:host_url=https%3A%2F%2Fpublic.tableau.com%2F&:embed_code_version=3&:tabs=yes&:toolbar=yes&:animate_transition=yes&:display_static_image=no&:device=desktop"
                                className="absolute inset-0 w-full h-full border-none"
                                allowFullScreen
                            ></iframe>
                        </div>
                    </div>
                </div>
            )}

            {/* True Live City Cams Modal Embed */}
            {showLiveCamsModal && (
                <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 md:p-8 pointer-events-auto">
                    <div className="relative w-[90vw] max-w-6xl h-[70vh] glass-panel border border-red-500/50 flex flex-col shadow-2xl overflow-hidden rounded-xl bg-black">
                        <div className="flex text-white justify-between items-center px-6 h-[68px] border-b border-worldview-border bg-black/90 shrink-0 shadow-lg z-10">
                            <h2 className="text-xl font-bold text-red-500 flex items-center gap-3">
                                <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></span>
                                Live Video Feed (Portland Metro/Skyline)
                            </h2>
                            <button
                                onClick={() => setShowLiveCamsModal(false)}
                                className="text-gray-400 hover:text-white text-3xl leading-none transition-colors"
                            >
                                &times;
                            </button>
                        </div>
                        <div className="w-full h-[calc(100%-68px)] relative bg-black flex items-center justify-center">
                            {/* Embedded True Live Stream (Defaulting to KGW News Channel Livestream) */}
                            <iframe
                                src="https://www.youtube.com/embed/live_stream?channel=UClUxoXGhwO6Rttm94rA-2bw&autoplay=1&mute=1"
                                className="absolute inset-0 w-full h-full border-none"
                                allowFullScreen
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            ></iframe>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
