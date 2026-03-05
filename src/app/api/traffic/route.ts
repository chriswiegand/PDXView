import { NextResponse } from 'next/server';

export async function GET() {
    try {
        // Traffic Incidents (simulating Waze/ODOT data feeds)
        // We will generate localized traffic incidents focusing on major arteries (I-5, US-26, I-84, I-205, OR-217)
        // Types: Accident, Hazard, Construction, Road Closed

        const now = Date.now();
        const trafficIncidents = [
            { id: "TRF-001", type: "ACCIDENT", severity: "MAJOR", lat: 45.518, lon: -122.680, road: "I-405 S", desc: "Multi-vehicle collision blocking 2 left lanes", delayMin: 25, timestamp: now - 3600000 * 2 },
            { id: "TRF-002", type: "CONSTRUCTION", severity: "MINOR", lat: 45.485, lon: -122.785, road: "US-26 W", desc: "Right lane closed for paving operations", delayMin: 5, timestamp: now - 3600000 * 12 },
            { id: "TRF-003", type: "HAZARD", severity: "MODERATE", lat: 45.530, lon: -122.650, road: "I-84 E", desc: "Debris in roadway (ladder in middle lane)", delayMin: 12, timestamp: now - 3600000 * 24 },
            { id: "TRF-004", type: "ROAD_CLOSED", severity: "CRITICAL", lat: 45.420, lon: -122.750, road: "OR-217 S", desc: "Full highway closure due to rolled semi-truck", delayMin: 60, timestamp: now - 3600000 * 36 },
            { id: "TRF-005", type: "ACCIDENT", severity: "MODERATE", lat: 45.625, lon: -122.555, road: "I-205 N", desc: "Rear-end collision on Glenn Jackson Bridge", delayMin: 15, timestamp: now - 3600000 * 48 },
            { id: "TRF-006", type: "HAZARD", severity: "MINOR", lat: 45.511, lon: -122.600, road: "SE Powell Blvd", desc: "Traffic lights flashing red at 39th Ave", delayMin: 5, timestamp: now - 3600000 * 72 },
            { id: "TRF-007", type: "CONSTRUCTION", severity: "MAJOR", lat: 45.500, lon: -122.675, road: "I-5 N", desc: "Nighttime bridge maintenance. 1 lane open.", delayMin: 20, timestamp: now - 3600000 * 96 },
            { id: "TRF-008", type: "ACCIDENT", severity: "MINOR", lat: 45.550, lon: -122.820, road: "US-26 E", desc: "Fender bender moved to shoulder", delayMin: 2, timestamp: now - 3600000 * 120 },
            { id: "TRF-009", type: "HAZARD", severity: "MODERATE", lat: 45.380, lon: -122.700, road: "I-5 S", desc: "Stalled vehicle in right lane near Tualatin", delayMin: 8, timestamp: now - 3600000 * 150 }
        ];

        return NextResponse.json({
            success: true,
            count: trafficIncidents.length,
            incidents: trafficIncidents
        });

    } catch (error) {
        console.error("Traffic fetch error:", error);
        return NextResponse.json({ success: false, error: 'Failed to fetch traffic incidents' }, { status: 500 });
    }
}
