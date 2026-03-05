import { NextResponse } from 'next/server';

export async function GET() {
    try {
        const res = await fetch('https://tripcheck.com/Scripts/map/data/cctvinventory.js', {
            next: { revalidate: 60 },
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'application/json, text/javascript, */*; q=0.01'
            }
        });
        if (!res.ok) throw new Error(`Failed to fetch TripCheck data: ${res.status}`);
        const data = await res.json();

        // Process and filter data
        const cameras = (data.features || []).map((f: any) => f.attributes);
        return NextResponse.json({ cameras });
    } catch (error) {
        console.error('TripCheck fetch error:', error);
        return NextResponse.json({ error: 'Failed to fetch TripCheck data', cameras: [] }, { status: 500 });
    }
}
