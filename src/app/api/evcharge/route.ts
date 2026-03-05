import { NextResponse } from 'next/server';

export async function GET() {
    // Procedural EV Charging Infrastructure Generator
    // Simulating OpenChargeMap API EV infrastructure across Portland Metro

    // Define geographic epicenters for retail and transit corridors
    const epicenters = [
        { lon: -122.68, lat: 45.52, radius: 0.03, count: 120, name: "Downtown Core" },
        { lon: -122.56, lat: 45.42, radius: 0.04, count: 80, name: "Clackamas Town Center" },
        { lon: -122.78, lat: 45.45, radius: 0.04, count: 90, name: "Washington Square" },
        { lon: -122.58, lat: 45.58, radius: 0.02, count: 40, name: "PDX Airport Region" },
        { lon: -122.65, lat: 45.53, radius: 0.03, count: 70, name: "Lloyd Center" },
        { lon: -122.88, lat: 45.54, radius: 0.05, count: 60, name: "Hillsboro / Intel" }
    ];

    const chargers: any[] = [];

    const seedRandom = (seed: number) => {
        const x = Math.sin(seed++) * 10000;
        return x - Math.floor(x);
    };

    let globalSeed = 888;

    epicenters.forEach((epi, i) => {
        for (let j = 0; j < epi.count; j++) {
            globalSeed++;
            // Box-muller cluster to epicenter
            let u1 = seedRandom(globalSeed);
            let u2 = seedRandom(globalSeed * 2);
            let z0 = Math.sqrt(-2.0 * Math.log(u1 === 0 ? Number.MIN_VALUE : u1)) * Math.cos(2.0 * Math.PI * u2);
            let offsetLon = (z0 / 3) * epi.radius;

            let u3 = seedRandom(globalSeed * 3);
            let u4 = seedRandom(globalSeed * 4);
            let z1 = Math.sqrt(-2.0 * Math.log(u3 === 0 ? Number.MIN_VALUE : u3)) * Math.cos(2.0 * Math.PI * u4);
            let offsetLat = (z1 / 3) * epi.radius;

            const typeSeed = seedRandom(globalSeed * 5);
            // 20% DC Fast, 80% Level 2
            const isFast = typeSeed > 0.8;

            const networkSeed = seedRandom(globalSeed * 6);
            let network = "Blink";
            if (networkSeed > 0.7) network = "Tesla Supercharger";
            else if (networkSeed > 0.4) network = "Electrify America";
            else if (networkSeed > 0.2) network = "ChargePoint";

            chargers.push({
                id: `EV-${globalSeed}`,
                longitude: epi.lon + offsetLon,
                latitude: epi.lat + offsetLat,
                isFast: isFast,
                network: network,
                powerKw: isFast ? Math.floor(seedRandom(globalSeed * 7) * 200 + 50) : Math.floor(seedRandom(globalSeed * 7) * 15 + 6),
                status: seedRandom(globalSeed * 8) > 0.1 ? "Operational" : "Offline"
            });
        }
    });

    return NextResponse.json({
        success: true,
        count: chargers.length,
        chargers: chargers
    }, {
        headers: {
            'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=43200'
        }
    });
}
