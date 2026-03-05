import { NextResponse } from 'next/server';

export async function GET() {
    try {
        // 100 brightest satellites
        const res = await fetch('https://celestrak.org/NORAD/elements/gp.php?GROUP=visual&FORMAT=tle', { next: { revalidate: 3600 } });
        if (!res.ok) throw new Error('Failed to fetch Celestrak TLE data');
        const text = await res.text();
        return NextResponse.json({ tle: text });
    } catch (error) {
        console.error('Celestrak fetch error:', error);
        return NextResponse.json({ error: 'Failed to fetch Celestrak data', tle: "" }, { status: 500 });
    }
}
