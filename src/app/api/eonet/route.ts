import { NextResponse } from 'next/server';

export async function GET() {
    try {
        const res = await fetch('https://eonet.gsfc.nasa.gov/api/v3/events?status=open', { next: { revalidate: 60 } });
        if (!res.ok) throw new Error('Failed to fetch NASA EONET data');
        const data = await res.json();
        return NextResponse.json(data);
    } catch (error) {
        console.error('EONET fetch error:', error);
        return NextResponse.json({ error: 'Failed to fetch NASA EONET data', events: [] }, { status: 500 });
    }
}
