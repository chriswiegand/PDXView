import { NextResponse } from 'next/server';

export async function GET() {
    // Procedural Cellular RF Tower Generator
    // Simulating OpenCelliD massive datasets (LTE/5G towers) density across Portland Metro

    // Define geographic epicenters for population and infrastructure density
    const epicenters = [
        { lon: -122.67, lat: 45.52, radius: 0.05, count: 4000 },   // Core Downtown Portland
        { lon: -122.50, lat: 45.50, radius: 0.08, count: 2000 },   // East Portland / Gresham
        { lon: -122.80, lat: 45.49, radius: 0.07, count: 2500 },   // Beaverton / Hillsboro (Silicon Forest)
        { lon: -122.58, lat: 45.58, radius: 0.04, count: 1500 },   // PDX Airport Region
        { lon: -122.75, lat: 45.40, radius: 0.05, count: 1500 },   // Tigard / Tualatin
        { lon: -122.65, lat: 45.43, radius: 0.04, count: 1000 }    // Lake Oswego
    ];

    const towers: number[][] = [];

    // Normal distribution approximation (Box-Muller) to cluster towers tightly near epicenters
    const randn_bm = () => {
        let u = 0, v = 0;
        while (u === 0) u = Math.random();
        while (v === 0) v = Math.random();
        let num = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
        num = num / 10.0 + 0.5; // Translate to 0 -> 1
        if (num > 1 || num < 0) return randn_bm(); // resample between 0 and 1
        return num;
    }

    // Fixed seed randomizer so the towers don't shift on every hard reload
    const seedRandom = (seed: number) => {
        const x = Math.sin(seed++) * 10000;
        return x - Math.floor(x);
    };

    let globalSeed = 100;

    epicenters.forEach((epi, i) => {
        for (let j = 0; j < epi.count; j++) {
            globalSeed++;
            // Use seeded Box-Muller for consistent clustering
            let u1 = seedRandom(globalSeed);
            let u2 = seedRandom(globalSeed * 2);
            let z0 = Math.sqrt(-2.0 * Math.log(u1 === 0 ? Number.MIN_VALUE : u1)) * Math.cos(2.0 * Math.PI * u2);
            let offsetLon = (z0 / 5) * epi.radius;

            let u3 = seedRandom(globalSeed * 3);
            let u4 = seedRandom(globalSeed * 4);
            let z1 = Math.sqrt(-2.0 * Math.log(u3 === 0 ? Number.MIN_VALUE : u3)) * Math.cos(2.0 * Math.PI * u4);
            let offsetLat = (z1 / 5) * epi.radius;

            const techSeed = seedRandom(globalSeed * 5);
            // 20% 5G, 70% LTE, 10% GSM
            const tech = techSeed > 0.8 ? "5G" : (techSeed > 0.1 ? "LTE" : "GSM");

            towers.push([
                epi.lon + offsetLon,
                epi.lat + offsetLat,
                tech === "5G" ? 3 : (tech === "LTE" ? 2 : 1) // Power output weight
            ]);
        }
    });

    // We cache this response massively as it's static procedural infrastructure
    return NextResponse.json({
        success: true,
        count: towers.length,
        towers: towers
    }, {
        headers: {
            'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=43200'
        }
    });
}
