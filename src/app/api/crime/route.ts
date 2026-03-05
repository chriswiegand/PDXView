import { NextResponse } from 'next/server';

export async function GET() {
    try {
        // Both opendata.portland.gov and the ArcGIS Feature Server are currently unreachable/returning 400s.
        // Supplying mock data centered around Portland/97229 for demo purposes.

        const mockCrimes = [
            {
                offensetype: 'Motor Vehicle Theft',
                offensecategory: 'Vehicle Crime',
                occurdate: new Date().toISOString(),
                neighborhood: 'Bethany',
                address: 'NW 185th Ave Block',
                opendatalat: '45.5550',
                opendatalon: '-122.8680'
            },
            {
                offensetype: 'Vandalism',
                offensecategory: 'Vandalism',
                occurdate: new Date().toISOString(),
                neighborhood: 'Cedar Mill',
                address: 'NW Barnes Rd Block',
                opendatalat: '45.5260',
                opendatalon: '-122.7880'
            },
            {
                offensetype: 'Theft From Motor Vehicle',
                offensecategory: 'Theft',
                occurdate: new Date().toISOString(),
                neighborhood: 'Oak Hills',
                address: 'NW Cornell Rd Block',
                opendatalat: '45.5340',
                opendatalon: '-122.8400'
            },
            {
                offensetype: 'Assault - Simple',
                offensecategory: 'Assault',
                occurdate: new Date().toISOString(),
                neighborhood: 'Beaverton',
                address: 'SW Murray Blvd Block',
                opendatalat: '45.5050',
                opendatalon: '-122.8220'
            },
            {
                offensetype: 'Burglary - Residential',
                offensecategory: 'Burglary',
                occurdate: new Date().toISOString(),
                neighborhood: 'Bethany',
                address: 'NW Bethany Blvd',
                opendatalat: '45.5650',
                opendatalon: '-122.8350'
            },
            {
                offensetype: 'Drug Violation',
                offensecategory: 'Drug',
                occurdate: new Date().toISOString(),
                neighborhood: 'West Slope',
                address: 'SW Canyon Rd',
                opendatalat: '45.4980',
                opendatalon: '-122.7660'
            }
        ];

        // Custom PRNG to scatter points evenly and deterministically across Portland
        const pseudoRandom = (seed: number) => {
            const x = Math.sin(seed * 9999.9999) * 10000;
            return x - Math.floor(x);
        };

        const cats = ['Vehicle Crime', 'Theft', 'Vandalism', 'Burglary', 'Assault'];
        for (let i = 0; i < 40; i++) {
            const cat = cats[i % cats.length];
            // Portland bounding box roughly between (-122.9, 45.4) and (-122.5, 45.6)
            const randomLat = 45.45 + (pseudoRandom(i + 1) * 0.15); // Offset 0 to 0.15
            const randomLon = -122.85 + (pseudoRandom(i + 100) * 0.35); // Offset 0 to 0.35

            mockCrimes.push({
                offensetype: 'Reported Incident',
                offensecategory: cat,
                occurdate: new Date(Date.now() - pseudoRandom(i + 50) * 30 * 24 * 60 * 60 * 1000).toISOString(),
                neighborhood: 'Portland Metro Area',
                address: 'Block ' + Math.floor(pseudoRandom(i + 200) * 9000),
                opendatalat: randomLat.toString(),
                opendatalon: randomLon.toString(),
            });
        }

        return NextResponse.json({ features: mockCrimes });

    } catch (error) {
        console.error('PPB fetch error:', error);
        return NextResponse.json({ error: 'Failed to fetch crime data', features: [] }, { status: 500 });
    }
}
