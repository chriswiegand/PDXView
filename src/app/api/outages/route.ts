import { NextResponse } from 'next/server';

export async function GET() {
    try {
        // Power Outage Data (Simulating PGE / Pacific Power Scraped API)
        // Represented as polygons mapped over affected ZIP codes/neighborhood grids
        // or as localized clusters (scatter plots or heatmaps)

        // We will generate a few active outage zones showing number of households affected
        // Outages usually happen due to wind (Coast range/Gorge) or equipment failure (City limits)

        const now = Date.now();
        const simulatedOutages = [
            { id: "OUT-001", active: true, cause: "Unknown", zip: "97229", affectedCustomers: 1250, estRestoreTime: "2 hours", centerLat: 45.555, centerLon: -122.845, radiusPixels: 45, timestamp: now - 3600000 * 1 },
            { id: "OUT-002", active: true, cause: "Fallen Tree", zip: "97034", affectedCustomers: 450, estRestoreTime: "5 hours", centerLat: 45.418, centerLon: -122.675, radiusPixels: 30, timestamp: now - 3600000 * 18 },
            { id: "OUT-003", active: true, cause: "Equipment Failure", zip: "97005", affectedCustomers: 2100, estRestoreTime: "Under Investigation", centerLat: 45.485, centerLon: -122.805, radiusPixels: 55, timestamp: now - 3600000 * 42 },
            { id: "OUT-004", active: true, cause: "Vehicle vs Pole", zip: "97203", affectedCustomers: 300, estRestoreTime: "1 hour", centerLat: 45.588, centerLon: -122.748, radiusPixels: 20, timestamp: now - 3600000 * 90 },
            { id: "OUT-005", active: true, cause: "High Winds", zip: "97024", affectedCustomers: 8500, estRestoreTime: "12 hours", centerLat: 45.539, centerLon: -122.385, radiusPixels: 120, timestamp: now - 3600000 * 140 }
        ];

        return NextResponse.json({
            success: true,
            count: simulatedOutages.reduce((sum, o) => sum + o.affectedCustomers, 0), // Total customers dark
            outages: simulatedOutages
        });

    } catch (error) {
        console.error("Outage fetch error:", error);
        return NextResponse.json({ success: false, error: 'Failed to fetch power outages' }, { status: 500 });
    }
}
