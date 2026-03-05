import { NextResponse } from 'next/server';

export async function GET() {
    // Procedural NOTAM & TFR Aviation Restrictions Generator
    // Simulating geo-polygons of restricted airspace logic over critical infrastructure or VIP movements

    // We will place 3 massive TFR zones in the PNW (e.g. VIP movement over downtown PDX, military exercise over coast, wildfire bucket drops near Mt. Hood)

    // 1. VIP Movement - Downtown Portland
    const pdxTFR = {
        id: "TFR-PDX-01",
        type: "VIP",
        radiusMiles: 3,
        centerLat: 45.5152,
        centerLon: -122.6784,
        description: "TEMPORARY FLIGHT RESTRICTION - VIP MOVEMENT",
        altitude: "Surface to 18,000 FT MSL"
    };

    // 2. Military Operations Area (MOA) Active - Oregon Coast
    const coastTFR = {
        id: "TFR-MIL-44",
        type: "MILITARY",
        radiusMiles: 15,
        centerLat: 46.10,
        centerLon: -124.05,
        description: "RESTRICTED AIRSPACE - LIVE FIRE EXERCISE",
        altitude: "Surface to 50,000 FT MSL"
    };

    // 3. Fire Fighting Operations - Near Mt. Hood
    const fireTFR = {
        id: "TFR-FIRE-09",
        type: "HAZARD",
        radiusMiles: 10,
        centerLat: 45.3736,
        centerLon: -121.6950,
        description: "HAZARD AREA - AERIAL FIREFIGHTING BUCKET TAPS",
        altitude: "Surface to 12,000 FT MSL"
    };

    const restrictedZones = [pdxTFR, coastTFR, fireTFR];

    // Helper to generate a polygon approx circle
    const createCirclePolygon = (lat: number, lon: number, radiusMiles: number) => {
        const points = 32;
        const coords = [];
        const earthRadiusMiles = 3958.8;

        for (let i = 0; i < points; i++) {
            const angle = (i * 360) / points;
            const angleRad = angle * (Math.PI / 180);

            const dLat = (radiusMiles / earthRadiusMiles) * (180 / Math.PI);
            const dLon = (radiusMiles / earthRadiusMiles) * (180 / Math.PI) / Math.cos(lat * Math.PI / 180);

            coords.push([
                lon + dLon * Math.cos(angleRad),
                lat + dLat * Math.sin(angleRad)
            ]);
        }

        // Close polygon
        coords.push(coords[0]);
        return coords;
    };

    const features = restrictedZones.map(zone => {
        return {
            type: "Feature",
            properties: {
                id: zone.id,
                restrictionType: zone.type,
                description: zone.description,
                altitude: zone.altitude
            },
            geometry: {
                type: "Polygon",
                coordinates: [createCirclePolygon(zone.centerLat, zone.centerLon, zone.radiusMiles)]
            }
        };
    });

    const geojson = {
        type: "FeatureCollection",
        features: features
    };

    return NextResponse.json({
        success: true,
        count: features.length,
        restrictions: geojson
    });
}
