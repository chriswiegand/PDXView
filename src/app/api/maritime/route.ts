import { NextResponse } from 'next/server';

export async function GET() {
    // Procedural Maritime AIS Tracking Data
    // Simulating heavy cargo and logistics shipping along the Columbia River, Willamette, and Pacific Coast

    const ships: any[] = [];
    const now = Date.now();

    // Seeded randomizer based on a slower time interval so ships don't jump erratically
    const timeSeed = Math.floor(now / (1000 * 60)); // Updates every minute

    const seedRandom = (seed: number) => {
        const x = Math.sin(seed++) * 10000;
        return x - Math.floor(x);
    };

    let globalSeed = timeSeed * 100;

    // Define major waterways as line segments
    // Columbia River: Astoria -> Portland -> The Dalles
    // Willamette River: Portland -> Oregon City
    // Pacific Coast: Washington -> Oregon

    const waterways = [
        { name: "Columbia River (Lower)", startLat: 46.18, startLon: -123.83, endLat: 46.00, endLon: -122.85, count: 15 },
        { name: "Columbia River (Portland Area)", startLat: 46.00, startLon: -122.85, endLat: 45.58, endLon: -122.35, count: 20 },
        { name: "Columbia River (Gorge)", startLat: 45.58, startLon: -122.35, endLat: 45.65, endLon: -121.50, count: 10 },
        { name: "Willamette River", startLat: 45.65, startLon: -122.75, endLat: 45.35, endLon: -122.60, count: 12 },
        { name: "Pacific Coastline (OR)", startLat: 46.50, startLon: -124.50, endLat: 44.50, endLon: -124.30, count: 25 }
    ];

    const shipTypes = ["Cargo", "Tanker", "Tug", "Passenger", "Fishing"];

    waterways.forEach((way, i) => {
        for (let j = 0; j < way.count; j++) {
            globalSeed++;
            // Position along the path (0 to 1) 
            // We animate this slowly over time
            const basePos = seedRandom(globalSeed);
            // Move it slightly based on time (1 full transit every 600 minutes ~ 10 hours)
            const animatedPos = (basePos + (timeSeed / 600)) % 1.0;

            const currentLat = way.startLat + (way.endLat - way.startLat) * animatedPos;
            const currentLon = way.startLon + (way.endLon - way.startLon) * animatedPos;

            // Add slight jitter for realism (width of the river/shipping lane)
            const jitterLat = (seedRandom(globalSeed * 2) - 0.5) * 0.005;
            const jitterLon = (seedRandom(globalSeed * 3) - 0.5) * 0.005;

            const typeSeed = seedRandom(globalSeed * 4);
            let type = shipTypes[0];
            if (typeSeed > 0.9) type = shipTypes[3]; // Passenger
            else if (typeSeed > 0.8) type = shipTypes[2]; // Tug
            else if (typeSeed > 0.7) type = shipTypes[4]; // Fishing
            else if (typeSeed > 0.4) type = shipTypes[1]; // Tanker

            const mmsi = Math.floor(seedRandom(globalSeed * 5) * 900000000) + 100000000;
            const heading = Math.atan2(way.endLon - way.startLon, way.endLat - way.startLat) * (180 / Math.PI);

            ships.push({
                mmsi: mmsi.toString(),
                name: `${type.toUpperCase()} VSL ${mmsi.toString().substring(0, 4)}`,
                type: type,
                latitude: currentLat + jitterLat,
                longitude: currentLon + jitterLon,
                heading: heading > 0 ? heading : 360 + heading,
                speed: Math.floor(seedRandom(globalSeed * 6) * 15) + 5, // Knots
                draught: (seedRandom(globalSeed * 7) * 10 + 2).toFixed(1), // Meters
                status: "Under way using engine"
            });
        }
    });

    return NextResponse.json({
        success: true,
        count: ships.length,
        ships: ships
    }, {
        headers: {
            'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=30'
        }
    });
}
