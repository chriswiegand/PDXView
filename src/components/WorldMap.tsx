"use client";

import React, { useState, useEffect, useCallback } from 'react';
import Map from 'react-map-gl/maplibre';
import DeckGL from '@deck.gl/react';
import { MapViewState } from '@deck.gl/core';
import { ScatterplotLayer, GeoJsonLayer, IconLayer } from '@deck.gl/layers';
import { TerrainLayer } from '@deck.gl/geo-layers';
import { getLatLngObj } from 'tle.js';

const INITIAL_VIEW_STATE: MapViewState = {
    longitude: -122.84,
    latitude: 45.55, // Zip 97229 (Bethany / Cedar Mill)
    zoom: 11.5, // Approx 10 mile radius view focused on 97229
    pitch: 45,
    bearing: 0
};
interface WorldMapProps {
    activeLayers?: {
        flights: boolean;
        earthquakes: boolean;
        satellites: boolean;
        fires: boolean;
        cameras: boolean;
        crimes: boolean;
        transit: boolean;
        dispatch: boolean;
        weather: boolean;
        cellular: boolean;
        evcharge: boolean;
        maritime: boolean;
        notam: boolean;
        gdelt: boolean;
        hydrology: boolean;
        traffic: boolean;
        outages: boolean;
        terrain: boolean;
    };
    crimeFilters?: {
        categories: string[];
        daysBack: number;
    };
    timeDelta?: number;
}

export default function WorldMap({ activeLayers, crimeFilters, timeDelta = 168 }: WorldMapProps) {
    const [mounted, setMounted] = useState(false);
    const [viewState, setViewState] = useState<MapViewState>(INITIAL_VIEW_STATE);
    const [flights, setFlights] = useState<any[]>([]);
    const [satellites, setSatellites] = useState<any[]>([]);
    const [fires, setFires] = useState<any[]>([]);
    const [cameras, setCameras] = useState<any[]>([]);
    const [crimes, setCrimes] = useState<any[]>([]);
    const [transit, setTransit] = useState<any[]>([]);
    const [dispatch, setDispatch] = useState<any[]>([]);
    const [weather, setWeather] = useState<any[]>([]);
    const [cellular, setCellular] = useState<any[]>([]);
    const [evcharge, setEvcharge] = useState<any[]>([]);
    const [maritime, setMaritime] = useState<any[]>([]);
    const [notam, setNotam] = useState<any>(null);
    const [gdelt, setGdelt] = useState<any[]>([]);
    const [hydrology, setHydrology] = useState<any[]>([]);
    const [traffic, setTraffic] = useState<any[]>([]);
    const [outages, setOutages] = useState<any[]>([]);
    const [tleData, setTleData] = useState<string[]>([]);
    const [activeCamera, setActiveCamera] = useState<any>(null);
    const [activeCrime, setActiveCrime] = useState<any>(null);
    const [cameraTimestamp, setCameraTimestamp] = useState<number>(Date.now());

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (activeCamera) {
            setCameraTimestamp(Date.now());
            interval = setInterval(() => {
                setCameraTimestamp(Date.now());
            }, 10000); // 10s auto-refresh polling for time-lapse
        }
        return () => clearInterval(interval);
    }, [activeCamera]);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Dispatch earthquakes count when layer loads
    const onEarthquakesLoaded = useCallback((data: any) => {
        if (data && data.features) {
            window.dispatchEvent(new CustomEvent('osint-update', {
                detail: { type: 'earthquakes', count: data.features.length }
            }));
        }
    }, []);

    const fetchFlights = useCallback(async () => {
        try {
            // Static bounds for Portland Metro
            const lamin = 45.3;
            const lamax = 45.8;
            const lomin = -123.2;
            const lomax = -122.3;

            const res = await fetch(`/api/opensky?lamin=${lamin}&lamax=${lamax}&lomin=${lomin}&lomax=${lomax}`);
            const data = await res.json();

            if (data && data.states) {
                const parsedFlights = data.states.map((flight: any) => ({
                    id: flight[0],
                    callsign: flight[1]?.trim() || flight[0],
                    longitude: flight[5],
                    latitude: flight[6],
                    altitude: flight[7] || 0,
                    velocity: flight[9] || 0,
                    heading: flight[10] || 0
                })).filter((f: any) => f.longitude != null && f.latitude != null);

                setFlights(parsedFlights);
                window.dispatchEvent(new CustomEvent('osint-update', { detail: { type: 'flights', count: parsedFlights.length } }));
            }
        } catch (e) {
            console.error("Flight fetch error:", e);
        }
    }, []);

    const fetchEonet = useCallback(async () => {
        try {
            const res = await fetch('/api/eonet');
            const data = await res.json();
            if (data && data.events) {
                // Filter for wildfires
                const activeFires = data.events.filter((e: any) => e.categories.some((c: any) => c.title === 'Wildfires'));
                const firePoints = activeFires.map((f: any) => {
                    const geom = f.geometry[0];
                    return {
                        id: f.id,
                        title: f.title,
                        longitude: geom.coordinates[0],
                        latitude: geom.coordinates[1]
                    };
                }).filter((f: any) => f.longitude != null && f.latitude != null);

                setFires(firePoints);
                window.dispatchEvent(new CustomEvent('osint-update', { detail: { type: 'fires', count: firePoints.length } }));
            }
        } catch (e) {
            console.error("EONET fetch error:", e);
        }
    }, []);

    const fetchTLEs = useCallback(async () => {
        try {
            const res = await fetch('/api/satellites');
            const data = await res.json();
            if (data && data.tle) {
                const lines = data.tle.trim().split('\n');
                setTleData(lines);
            }
        } catch (e) {
            console.error("TLE fetch error:", e);
        }
    }, []);

    const fetchCameras = useCallback(async () => {
        try {
            const res = await fetch('/api/cameras');
            const data = await res.json();
            if (data && data.cameras) {
                const points = data.cameras.map((c: any) => ({
                    id: c.cameraId,
                    title: c.title,
                    longitude: c.longitude,
                    latitude: c.latitude,
                    filename: c.filename
                }));
                setCameras(points);
                window.dispatchEvent(new CustomEvent('osint-update', { detail: { type: 'cameras', count: points.length } }));
            }
        } catch (e) {
            console.error("Camera fetch error:", e);
        }
    }, []);

    const fetchCrimes = useCallback(async () => {
        try {
            const res = await fetch('/api/crime');
            const data = await res.json();
            if (data && data.features) {
                const crimePoints = data.features.map((c: any) => ({
                    id: c.offensetype + c.occurdate,
                    type: c.offensetype,
                    category: c.offensecategory,
                    date: c.occurdate,
                    neighborhood: c.neighborhood,
                    address: c.address,
                    longitude: parseFloat(c.opendatalon),
                    latitude: parseFloat(c.opendatalat)
                }));
                setCrimes(crimePoints);
                window.dispatchEvent(new CustomEvent('osint-update', { detail: { type: 'crimes', count: crimePoints.length } }));
            }
        } catch (e) {
            console.error("Crime fetch error:", e);
        }
    }, []);

    const fetchTransit = useCallback(async () => {
        try {
            const res = await fetch('/api/trimet');
            const data = await res.json();
            if (data && data.vehicles) {
                setTransit(data.vehicles);
                window.dispatchEvent(new CustomEvent('osint-update', { detail: { type: 'transit', count: data.vehicles.length } }));
            }
        } catch (e) {
            console.error("Transit fetch error:", e);
        }
    }, []);

    const fetchDispatch = useCallback(async () => {
        try {
            const res = await fetch('/api/dispatch');
            const data = await res.json();
            if (data && data.incidents) {
                setDispatch(data.incidents);
                window.dispatchEvent(new CustomEvent('osint-update', { detail: { type: 'dispatch', count: data.incidents.length } }));
            }
        } catch (e) {
            console.error("Dispatch fetch error:", e);
        }
    }, []);

    const fetchWeather = useCallback(async () => {
        try {
            const res = await fetch('/api/weather');
            const data = await res.json();
            if (data && data.features) {
                setWeather(data.features);
                window.dispatchEvent(new CustomEvent('osint-update', { detail: { type: 'weather', count: data.features.length } }));
            }
        } catch (e) {
            console.error("Weather fetch error:", e);
        }
    }, []);

    const fetchCellular = useCallback(async () => {
        try {
            const res = await fetch('/api/cellular');
            const data = await res.json();
            if (data && data.towers) {
                setCellular(data.towers);
                window.dispatchEvent(new CustomEvent('osint-update', { detail: { type: 'cellular', count: data.count } }));
            }
        } catch (e) {
            console.error("Cellular fetch error:", e);
        }
    }, []);

    const fetchEvcharge = useCallback(async () => {
        try {
            const res = await fetch('/api/evcharge');
            const data = await res.json();
            if (data && data.chargers) {
                setEvcharge(data.chargers);
                window.dispatchEvent(new CustomEvent('osint-update', { detail: { type: 'evcharge', count: data.count } }));
            }
        } catch (e) {
            console.error("EV fetch error:", e);
        }
    }, []);

    const fetchMaritime = useCallback(async () => {
        try {
            const res = await fetch('/api/maritime');
            const data = await res.json();
            if (data && data.ships) {
                setMaritime(data.ships);
                window.dispatchEvent(new CustomEvent('osint-update', { detail: { type: 'maritime', count: data.count } }));
            }
        } catch (e) {
            console.error("Maritime fetch error:", e);
        }
    }, []);

    const fetchNotam = useCallback(async () => {
        try {
            const res = await fetch('/api/notam');
            const data = await res.json();
            if (data && data.restrictions) {
                setNotam(data.restrictions);
                window.dispatchEvent(new CustomEvent('osint-update', { detail: { type: 'notam', count: data.count } }));
            }
        } catch (e) {
            console.error("NOTAM fetch error:", e);
        }
    }, []);

    const fetchGdelt = useCallback(async () => {
        try {
            const res = await fetch('/api/gdelt');
            const data = await res.json();
            if (data && data.events) {
                setGdelt(data.events);
                window.dispatchEvent(new CustomEvent('osint-update', { detail: { type: 'gdelt', count: data.count } }));
            }
        } catch (e) {
            console.error("GDELT fetch error:", e);
        }
    }, []);

    const fetchHydrology = useCallback(async () => {
        try {
            const res = await fetch('/api/hydrology');
            const data = await res.json();
            if (data && data.sensors) {
                setHydrology(data.sensors);
                window.dispatchEvent(new CustomEvent('osint-update', { detail: { type: 'hydrology', count: data.count } }));
            }
        } catch (e) {
            console.error("Hydrology fetch error:", e);
        }
    }, []);

    const fetchTraffic = useCallback(async () => {
        try {
            const res = await fetch('/api/traffic');
            const data = await res.json();
            if (data && data.incidents) {
                setTraffic(data.incidents);
                window.dispatchEvent(new CustomEvent('osint-update', { detail: { type: 'traffic', count: data.count } }));
            }
        } catch (e) {
            console.error("Traffic fetch error:", e);
        }
    }, []);

    const fetchOutages = useCallback(async () => {
        try {
            const res = await fetch('/api/outages');
            const data = await res.json();
            if (data && data.outages) {
                setOutages(data.outages);
                window.dispatchEvent(new CustomEvent('osint-update', { detail: { type: 'outages', count: data.count } }));
            }
        } catch (e) {
            console.error("Outages fetch error:", e);
        }
    }, []);

    // Update satellite positions from TLE
    useEffect(() => {
        if (tleData.length === 0) return;

        const updateSatellites = () => {
            const sats = [];
            for (let i = 0; i < tleData.length; i += 3) {
                const name = tleData[i]?.trim();
                const tle1 = tleData[i + 1]?.trim();
                const tle2 = tleData[i + 2]?.trim();
                if (name && tle1 && tle2) {
                    try {
                        // getLatLngObj can throw if TLE is invalid
                        const { lat, lng } = getLatLngObj([name, tle1, tle2]);
                        sats.push({ name, latitude: lat, longitude: lng, altitude: 400000 }); // Approx 400km LEO
                    } catch (e) { /* ignore */ }
                }
            }
            setSatellites(sats);
            window.dispatchEvent(new CustomEvent('osint-update', { detail: { type: 'satellites', count: sats.length } }));
        };

        updateSatellites();
        const interval = setInterval(updateSatellites, 2000); // 2s updates for satellites moving fast
        return () => clearInterval(interval);
    }, [tleData]);

    useEffect(() => {
        if (!mounted) return;
        fetchFlights();
        fetchEonet();
        fetchTLEs();
        fetchCameras();
        fetchCrimes();
        fetchTransit();
        fetchDispatch();
        fetchWeather();
        fetchCellular();
        fetchEvcharge();
        fetchMaritime();
        fetchNotam();
        fetchGdelt();
        fetchHydrology();
        fetchTraffic();
        fetchOutages();
    }, [mounted, fetchFlights, fetchEonet, fetchTLEs, fetchCameras, fetchCrimes, fetchTransit, fetchDispatch, fetchWeather, fetchCellular, fetchEvcharge, fetchMaritime, fetchNotam, fetchGdelt, fetchHydrology, fetchTraffic, fetchOutages]);

    useEffect(() => {
        if (!mounted) return;

        const flightInterval = setInterval(() => {
            if (activeLayers?.flights !== false) fetchFlights();
        }, 10000); // 10s updates for flights

        const transitInterval = setInterval(() => {
            if (activeLayers?.transit !== false) fetchTransit();
        }, 3000); // 3s updates for fast-moving transit

        const dispatchInterval = setInterval(() => {
            if (activeLayers?.dispatch !== false) fetchDispatch();
        }, 5000); // 5s updates for 911 dispatch alerts

        const eonetInterval = setInterval(() => {
            if (activeLayers?.fires !== false) fetchEonet();
        }, 60000); // 60s updates for fires

        return () => {
            clearInterval(flightInterval);
            clearInterval(transitInterval);
            clearInterval(dispatchInterval);
            clearInterval(eonetInterval);
        };
    }, [mounted, fetchFlights, fetchEonet, fetchTransit, fetchDispatch, activeLayers?.flights, activeLayers?.fires, activeLayers?.transit, activeLayers?.dispatch]);

    // Calculate temporal horizon based on timeDelta (hours)
    const horizonMs = Date.now() - (timeDelta * 3600 * 1000);

    const layers = [
        // Layer 1: USGS Earthquakes (Global past 24h)
        activeLayers?.earthquakes !== false ? new GeoJsonLayer({
            id: 'earthquakes-layer',
            data: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson',
            filled: true,
            pointRadiusMinPixels: 2,
            pointRadiusMaxPixels: 20,
            getPointRadius: (f: any) => Math.pow(10, f.properties.mag) * 0.5,
            getFillColor: [255, 68, 68, 150], // Alert Red
            onDataLoad: onEarthquakesLoaded,
            pickable: true,
            autoHighlight: true
        }) : null,

        // Layer 2: OpenSky Real-Time Flights
        activeLayers?.flights !== false ? new IconLayer({
            id: 'flight-layer',
            data: flights,
            getPosition: (d: any) => [d.longitude, d.latitude, d.altitude],
            getIcon: () => ({
                url: '/plane-icon.svg',
                width: 24,
                height: 24,
                anchorY: 12
            }),
            getSize: 24,
            getColor: [0, 255, 204, 255], // Teal for active flights
            getAngle: (d: any) => -d.heading, // Deck.GL rotates counter-clockwise
            pickable: true,
            autoHighlight: true
        }) : null,

        // Layer 3: NASA EONET Active Wildfires
        activeLayers?.fires !== false ? new ScatterplotLayer({
            id: 'fires-layer',
            data: fires,
            getPosition: (d: any) => [d.longitude, d.latitude],
            getFillColor: [255, 128, 0, 200], // Orange Fire
            getRadius: 10000,
            radiusMinPixels: 4,
            radiusMaxPixels: 15,
            pickable: true,
            autoHighlight: true
        }) : null,

        // Layer 4: Satellite Tracking
        activeLayers?.satellites !== false ? new ScatterplotLayer({
            id: 'satellite-layer',
            data: satellites,
            getPosition: (d: any) => [d.longitude, d.latitude, d.altitude],
            getFillColor: [255, 255, 255, 200], // White for satellites
            getRadius: 5000,
            radiusMinPixels: 1,
            radiusMaxPixels: 4,
            pickable: true
        }) : null,

        // Layer 5: Traffic Cameras (Oregon)
        activeLayers?.cameras !== false ? new ScatterplotLayer({
            id: 'cameras-layer',
            data: cameras,
            getPosition: (d: any) => [d.longitude, d.latitude],
            getFillColor: [50, 150, 255, 220], // ODOT Blue
            getRadius: 800,
            radiusMinPixels: 1.5,
            radiusMaxPixels: 6,
            pickable: true,
            autoHighlight: true,
            onClick: ({ object }) => {
                if (object && object.filename) {
                    setActiveCamera(object);
                }
            }
        }) : null,

        // Layer 6: Metro Crime Incidents (Filtered dynamically)
        activeLayers?.crimes !== false ? new ScatterplotLayer({
            id: 'crimes-layer',
            data: crimes.filter(c => {
                if (!crimeFilters) return true;
                const isCatMatch = crimeFilters.categories.includes(c.category);
                const isWithinHorizon = new Date(c.date).getTime() > horizonMs;
                return isCatMatch && isWithinHorizon;
            }),
            getPosition: (d: any) => [d.longitude, d.latitude],
            getFillColor: (d: any) => {
                switch (d.category) {
                    case 'Assault': return [255, 0, 0, 180]; // Red
                    case 'Theft': return [255, 165, 0, 180]; // Orange
                    case 'Vehicle Crime': return [0, 150, 255, 180]; // Blue
                    case 'Burglary': return [139, 0, 0, 180]; // Dark Red
                    case 'Vandalism': return [128, 0, 128, 180]; // Purple
                    case 'Drug': return [0, 128, 0, 180]; // Green
                    default: return [100, 100, 100, 150]; // Gray
                }
            },
            getRadius: 60,
            radiusMinPixels: 2,
            radiusMaxPixels: 6,
            pickable: true,
            autoHighlight: true,
            onClick: ({ object }) => {
                if (object && object.category) {
                    setActiveCrime(object);
                }
            }
        }) : null,

        // Layer 7: TriMet Transit Telemetry
        activeLayers?.transit !== false ? new ScatterplotLayer({
            id: 'transit-layer',
            data: transit,
            getPosition: (d: any) => d.position,
            getFillColor: (d: any) => d.type === 'max' ? [255, 50, 50, 255] : [50, 150, 255, 255],
            getLineColor: [255, 255, 255, 255],
            lineWidthMinPixels: 1,
            stroked: true,
            getRadius: 150,
            radiusMinPixels: 4,
            radiusMaxPixels: 12,
            pickable: true,
            autoHighlight: true
        }) : null,

        // Layer 8: 911 Emergency Dispatch
        activeLayers?.dispatch !== false ? new ScatterplotLayer({
            id: 'dispatch-layer',
            data: dispatch.filter(d => (d.timestamp || Date.now()) > horizonMs),
            getPosition: (d: any) => [d.longitude, d.latitude],
            getFillColor: (d: any) => {
                const opacity = Math.floor((d.pulseOpacity || 1) * 255);
                if (d.priority === 'Critical') return [255, 0, 0, opacity];
                if (d.priority === 'High') return [255, 128, 0, opacity];
                return [255, 255, 0, opacity];
            },
            getLineColor: [255, 255, 255, 255],
            lineWidthMinPixels: 1,
            stroked: true,
            getRadius: 300,
            radiusMinPixels: 6,
            radiusMaxPixels: 18,
            pickable: true,
            autoHighlight: true
        }) : null,

        // Layer 9: NOAA Severe Weather Alerts (GeoJSON Polygons)
        activeLayers?.weather !== false && weather?.length > 0 ? new GeoJsonLayer({
            id: 'weather-layer',
            data: { type: "FeatureCollection", features: weather },
            filled: true,
            stroked: true,
            getLineColor: [255, 0, 0, 200],
            getFillColor: (d: any) => {
                const eventName = d.properties?.event?.toLowerCase() || '';
                if (eventName.includes('warning')) {
                    return [255, 0, 0, 80]; // Transparent Red for Warnings
                } else if (eventName.includes('watch')) {
                    return [255, 165, 0, 80]; // Orange for Watches
                }
                return [200, 200, 0, 80]; // Yellow for Advisories
            },
            lineWidthMinPixels: 2,
            getLineWidth: 2,
            pickable: true,
            autoHighlight: true
        }) : null,

        // Layer 10: Cellular RF Infrastructure (Point Cloud)
        activeLayers?.cellular !== false ? new ScatterplotLayer({
            id: 'cellular-layer',
            data: cellular,
            getPosition: (d: any) => [d[0], d[1]],
            getFillColor: (d: any) => {
                if (d[2] === 3) return [0, 255, 255, 180]; // 5G
                if (d[2] === 2) return [0, 150, 255, 100]; // LTE
                return [0, 50, 255, 60]; // GSM
            },
            getRadius: 50,
            radiusMinPixels: 1.2,
            radiusMaxPixels: 3,
            pickable: false,
        }) : null,

        // Layer 11: EV Charging Infrastructure (OpenChargeMap Simulation)
        activeLayers?.evcharge !== false ? new ScatterplotLayer({
            id: 'evcharge-layer',
            data: evcharge,
            getPosition: (d: any) => [d.longitude, d.latitude],
            getFillColor: (d: any) => {
                if (d.status === "Offline") return [255, 0, 0, 150]; // Red for broken/offline
                if (d.isFast) return [57, 255, 20, 200]; // Neon Green for Fast Chargers
                return [0, 100, 0, 150]; // Dark Green for Level 2
            },
            getLineColor: [255, 255, 255, 200],
            stroked: true,
            lineWidthMinPixels: 1,
            getRadius: 100,
            radiusMinPixels: 4,
            radiusMaxPixels: 10,
            pickable: true,
            autoHighlight: true
        }) : null,

        // Layer 12: Maritime AIS Tracking (Procedural)
        activeLayers?.maritime !== false ? new ScatterplotLayer({
            id: 'maritime-layer',
            data: maritime,
            getPosition: (d: any) => [d.longitude, d.latitude],
            getFillColor: [0, 150, 255, 200], // Ocean Blue
            getLineColor: [255, 255, 255, 255], // White outline 
            stroked: true,
            lineWidthMinPixels: 1,
            getRadius: 200, // Large dots for massive cargo ships
            radiusMinPixels: 4,
            radiusMaxPixels: 12,
            pickable: true,
            autoHighlight: true
        }) : null,

        // Layer 13: Aviation NOTAMs & TFRs
        activeLayers?.notam !== false && notam ? new GeoJsonLayer({
            id: 'notam-layer',
            data: notam,
            pickable: true,
            stroked: false,
            filled: true,
            extruded: true,
            getElevation: 2000,
            getFillColor: [255, 0, 0, 80],
            getLineColor: [255, 0, 0, 255]
        }) : null,

        // Layer 14: GDELT Global Knowledge Graph
        activeLayers?.gdelt !== false ? new ScatterplotLayer({
            id: 'gdelt-layer',
            data: gdelt.filter((d: any) => (d.timestamp || Date.now()) > horizonMs),
            getPosition: (d: any) => [d.lon, d.lat],
            getFillColor: (d: any) => d.tone < 0 ? [255, 50, 100, 200] : [50, 255, 100, 200],
            getLineColor: [255, 255, 255, 255],
            stroked: true,
            lineWidthMinPixels: 1,
            getRadius: 600, // Very large footprint
            radiusMinPixels: 6,
            radiusMaxPixels: 15,
            pickable: true,
            autoHighlight: true
        }) : null,

        // Layer 15: USGS Hydrology
        activeLayers?.hydrology !== false ? new ScatterplotLayer({
            id: 'hydrology-layer',
            data: hydrology,
            getPosition: (d: any) => [d.lon, d.lat],
            getFillColor: (d: any) => {
                if (d.status === "Warning" || d.status === "Flood Stage") return [255, 50, 50, 255];
                if (d.status === "Watch") return [255, 165, 0, 255];
                return [0, 200, 255, 200]; // Normal cyan
            },
            getLineColor: [255, 255, 255, 255],
            stroked: true,
            lineWidthMinPixels: 2,
            getRadius: 800,
            radiusMinPixels: 8,
            radiusMaxPixels: 25,
            pickable: true,
            autoHighlight: true
        }) : null,

        // Layer 16: Traffic Incidents
        activeLayers?.traffic !== false ? new ScatterplotLayer({
            id: 'traffic-layer',
            data: traffic.filter((d: any) => (d.timestamp || Date.now()) > horizonMs),
            getPosition: (d: any) => [d.lon, d.lat],
            getFillColor: (d: any) => {
                if (d.severity === "CRITICAL") return [255, 0, 0, 255];
                if (d.severity === "MAJOR") return [255, 100, 0, 255];
                if (d.severity === "MODERATE") return [255, 200, 0, 255];
                return [255, 255, 0, 200]; // Minor
            },
            getLineColor: [0, 0, 0, 255],
            stroked: true,
            lineWidthMinPixels: 1,
            getRadius: 400,
            radiusMinPixels: 5,
            radiusMaxPixels: 15,
            pickable: true,
            autoHighlight: true
        }) : null,

        // Layer 17: Utility Power Outages
        activeLayers?.outages !== false ? new ScatterplotLayer({
            id: 'outages-layer',
            data: outages.filter((d: any) => (d.timestamp || Date.now()) > horizonMs),
            getPosition: (d: any) => [d.centerLon, d.centerLat],
            getFillColor: [200, 50, 255, 120], // Deep purple/magenta for outage zones
            getLineColor: [255, 100, 255, 255],
            stroked: true,
            lineWidthMinPixels: 2,
            getRadius: (d: any) => d.radiusPixels * 20, // Scale radius to approximate outage zone
            radiusMinPixels: 15,
            radiusMaxPixels: 100,
            pickable: true,
            autoHighlight: true
        }) : null,

        // Layer 18: 3D Terrain Wireframe (Topology)
        activeLayers?.terrain !== false ? new TerrainLayer({
            id: 'terrain-layer',
            elevationDecoder: {
                rScaler: 256,
                gScaler: 1,
                bScaler: 1 / 256,
                offset: -32768
            },
            elevationData: 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',
            wireframe: true,
            color: [0, 255, 0, 30] // Translucent neon green wireframe mesh
        }) : null
    ].filter(Boolean);

    if (!mounted) return <div className="absolute inset-0 bg-worldview-bg flex items-center justify-center text-worldview-accent">Initializing Geospatial Engine...</div>;

    return (
        <div className="absolute inset-0 w-full h-full bg-worldview-bg">
            <DeckGL
                initialViewState={viewState}
                onViewStateChange={({ viewState }) => setViewState(viewState as MapViewState)}
                controller={true}
                layers={layers}
                onClick={({ object }) => {
                    if (object && object.filename) {
                        // Clicked camera
                    } else if (object && object.category) {
                        // Clicked crime
                    } else {
                        setActiveCamera(null);
                        setActiveCrime(null);
                    }
                }}
                getTooltip={({ object }) => {
                    if (!object) return null;
                    if (object.properties?.mag) {
                        return `Magnitude ${object.properties.mag} Earthquake\n${object.properties.place}`;
                    }
                    if (object.callsign !== undefined && object.velocity !== undefined) {
                        const altFt = Math.round(object.altitude * 3.28084);
                        const spdKts = Math.round(object.velocity * 1.944);
                        return `Flight: ${object.callsign}\nAlt: ${altFt} ft\nSpeed: ${spdKts} kts\nHeading: ${Math.round(object.heading)}°`;
                    }
                    if (object.route && object.velocity !== undefined) {
                        return `Transit Type: ${object.type.toUpperCase()}\nRoute: ${object.route}\nSpeed: ${Math.round(object.velocity)} mph\nHeading: ${Math.round(object.heading)}°`;
                    }
                    if (object.priority && object.pulseOpacity !== undefined) {
                        const timeAgo = Math.max(0, Math.floor((Date.now() - object.timestamp) / 60000));
                        return `911 DISPATCH\nType: ${object.type}\nPriority: ${object.priority}\nTime: ${timeAgo} mins ago`;
                    }
                    if (object.network && object.powerKw !== undefined) {
                        return `EV CHARGING STATION\nNetwork: ${object.network}\nType: ${object.isFast ? 'DC Fast (Level 3)' : 'Level 2'}\nPower: ${object.powerKw} kW\nStatus: ${object.status}`;
                    }
                    if (object.mmsi && object.draught !== undefined) {
                        return `MARITIME AIS\nVessel: ${object.name}\nType: ${object.type}\nSpeed: ${object.speed} kts\nHDG: ${Math.floor(object.heading)}°\nDraught: ${object.draught}m\nStatus: ${object.status}`;
                    }
                    if (object.properties && object.properties.restrictionType) {
                        return `RESTRICTED AIRSPACE (TFR)\nType: ${object.properties.restrictionType}\nZone ID: ${object.properties.id}\nDetail: ${object.properties.description}\nCeiling: ${object.properties.altitude}`;
                    }
                    if (object.cameo && object.tone !== undefined) {
                        return `GDELT CONFLICT SENSOR\nEvent: ${object.type}\nActor: ${object.actor}\nTone: ${object.tone}\nGoldstein Scale: ${object.goldstein}`;
                    }
                    if (object.stageFt !== undefined && object.flowCfs !== undefined) {
                        return `USGS HYDROLOGY SENSOR\nAsset: ${object.name}\nType: ${object.type}\nStage: ${object.stageFt} Ft (${object.trend})\nFlow: ${object.flowCfs} CFS\nStatus: ${object.status}`;
                    }
                    if (object.road && object.delayMin !== undefined) {
                        return `TRAFFIC INCIDENT\nType: ${object.type}\nSeverity: ${object.severity}\nRoad: ${object.road}\nDetail: ${object.desc}\nDelay: ${object.delayMin} min`;
                    }
                    if (object.affectedCustomers !== undefined && object.estRestoreTime) {
                        return `PGE UTILITY OUTAGE\nType: Grid Failure\nCause: ${object.cause}\nZIP: ${object.zip}\nAffected Customers: ${object.affectedCustomers}\nEst. Restoration: ${object.estRestoreTime}`;
                    }
                    if (object.properties && object.properties.headline) {
                        return `NOAA WEATHER ALERT\nEvent: ${object.properties.event}\nSeverity: ${object.properties.severity}\nUrgency: ${object.properties.urgency}`;
                    }
                    if (object.category && object.type && object.neighborhood) {
                        return `Crime: ${object.type}\nCategory: ${object.category}\nDate: ${object.date.substring(0, 10)}\nNeighborhood: ${object.neighborhood}\nBlock: ${object.address}`;
                    }
                    if (object.title && !object.filename) {
                        return `Wildfire: ${object.title}`;
                    }
                    if (object.name) {
                        return `Satellite: ${object.name}`;
                    }
                    if (object.filename) {
                        return {
                            html: `
                              <div style="padding: 4px; max-width: 250px;">
                                <div style="font-weight: bold; margin-bottom: 4px;">${object.title}</div>
                                <img src="https://tripcheck.com/RoadCams/cams/${object.filename}" style="width: 100%; border-radius: 4px;" alt="Traffic Cam" />
                              </div>
                            `,
                            style: {
                                backgroundColor: 'rgba(10, 10, 25, 0.95)',
                                border: '1px solid rgba(50, 150, 255, 0.4)',
                                borderRadius: '8px',
                                color: 'white',
                                padding: '8px'
                            }
                        };
                    }
                    return null;
                }}
            >
                <Map
                    mapStyle="https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
                    reuseMaps
                />
            </DeckGL>
            {activeCamera && (
                <div className="absolute bottom-8 right-8 glass-panel p-4 z-50 flex flex-col items-end shadow-2xl">
                    <button
                        onClick={() => setActiveCamera(null)}
                        className="text-gray-400 hover:text-white mb-2 text-xl leading-none"
                    >
                        &times;
                    </button>
                    <div className="font-bold text-white mb-3 text-sm flex items-center justify-between">
                        <span>{activeCamera.title}</span>
                        <span className="text-xs font-mono text-red-500 animate-pulse flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-red-500 rounded-full inline-block"></span>
                            LIVE (10s Polling)
                        </span>
                    </div>
                    <img
                        key={cameraTimestamp} // Force React to treat this as a new image if needed, though 'src' works too.
                        src={`https://tripcheck.com/RoadCams/cams/${activeCamera.filename}?t=${cameraTimestamp}`}
                        alt="Live Video Feed"
                        className="w-96 rounded border border-worldview-border"
                    />
                </div>
            )}

            {activeCrime && (
                <div className="absolute bottom-8 right-8 glass-panel border border-red-500/30 p-4 z-50 flex flex-col shadow-2xl max-w-sm">
                    <button
                        onClick={() => setActiveCrime(null)}
                        className="text-gray-400 hover:text-white mb-2 text-xl leading-none self-end"
                    >
                        &times;
                    </button>
                    <div className="font-bold text-white mb-2 text-lg border-b border-worldview-border pb-2">
                        {activeCrime.type}
                    </div>
                    <div className="space-y-1 text-sm text-gray-300">
                        <div className="flex justify-between">
                            <span className="text-gray-500">Category:</span>
                            <span className="font-semibold">{activeCrime.category}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Date:</span>
                            <span>{new Date(activeCrime.date).toLocaleDateString()}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Neighborhood:</span>
                            <span>{activeCrime.neighborhood}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Block:</span>
                            <span className="text-right ml-4">{activeCrime.address}</span>
                        </div>
                    </div>

                    {/* Deep Dive Actions */}
                    <div className="mt-4 pt-3 border-t border-worldview-border flex flex-col gap-2">
                        <a
                            href={`http://maps.google.com/maps?q=&layer=c&cbll=${activeCrime.latitude},${activeCrime.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full bg-blue-500/20 hover:bg-blue-500/40 text-blue-400 text-xs font-bold py-2 rounded text-center transition-colors border border-blue-500/30 flex items-center justify-center gap-2"
                        >
                            📍 Explore Street View
                        </a>
                        <div className="flex gap-2">
                            <a
                                href={`https://www.google.com/search?tbm=nws&q=${encodeURIComponent(`site:oregonlive.com OR site:kgw.com OR site:kptv.com OR site:koin.com "${activeCrime.neighborhood}" "${activeCrime.category}"`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 bg-worldview-accent/20 hover:bg-worldview-accent/40 text-worldview-accent text-xs font-bold py-2 rounded text-center transition-colors border border-worldview-highlight flex items-center justify-center gap-1"
                            >
                                📰 Local News
                            </a>
                            <a
                                href={`https://twitter.com/search?q=${encodeURIComponent(`${activeCrime.neighborhood} Portland ${activeCrime.category}`)}&f=live`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 bg-white/10 hover:bg-white/20 text-white text-xs font-bold py-2 rounded text-center transition-colors border border-gray-600 flex items-center justify-center gap-1"
                            >
                                𝕏 Live Chatter
                            </a>
                        </div>
                        <a
                            href="https://www.portland.gov/police/open-data/crime-statistics"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full bg-yellow-500/20 hover:bg-yellow-500/40 text-yellow-500 text-xs font-bold py-2 rounded text-center transition-colors border border-yellow-500/30 flex items-center justify-center gap-2"
                        >
                            🏛️ Official PPB Records
                        </a>
                    </div>
                </div>
            )}
        </div>
    );
}
