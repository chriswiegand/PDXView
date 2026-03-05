import { NextResponse } from 'next/server';

export async function GET() {
    try {
        // Hydrology / Water gauges typically report via USGS Water Services.
        // We will simulate real sensor data for major Pacific Northwest rivers and dams.
        // Critical assets like Bonneville Dam, Columbia River stages, and Willamette River flooding.

        const hydroSensors = [
            {
                id: "USGS-14128870",
                name: "Columbia River at Bonneville Dam, OR",
                lat: 45.6443,
                lon: -121.9406,
                type: "Dam Outflow",
                stageFt: 14.5, // Current water height
                flowCfs: 135000, // Cubic feet per second
                trend: "Rising",
                status: "Normal"
            },
            {
                id: "USGS-14211720",
                name: "Willamette River at Portland, OR",
                lat: 45.5175,
                lon: -122.6695,
                type: "River Gauge",
                stageFt: 8.2,
                flowCfs: 42000,
                trend: "Stable",
                status: "Normal"
            },
            {
                id: "USGS-14144700",
                name: "Sandy River below Bull Run River, OR",
                lat: 45.3780,
                lon: -122.2380,
                type: "River Gauge",
                stageFt: 11.4,
                flowCfs: 6500,
                trend: "Falling",
                status: "Watch"
            },
            {
                id: "USGS-14206900",
                name: "Clackamas River at Estacada, OR",
                lat: 45.2890,
                lon: -122.3480,
                type: "River Gauge",
                stageFt: 15.6,
                flowCfs: 8100,
                trend: "Rising",
                status: "Warning" // Simulating a high water event for visual interest
            },
            {
                id: "USGS-14305500",
                name: "Nehalem River near Foss, OR",
                lat: 45.7000,
                lon: -123.7500,
                type: "River Gauge",
                stageFt: 22.1,
                flowCfs: 12000,
                trend: "Rising",
                status: "Flood Stage" // Flood stage for coast
            },
            {
                id: "USGS-14105700",
                name: "Columbia River at The Dalles, OR",
                lat: 45.6015,
                lon: -121.1840,
                type: "Dam Outflow",
                stageFt: 76.5,
                flowCfs: 150000,
                trend: "Stable",
                status: "Normal"
            }
        ];

        return NextResponse.json({
            success: true,
            count: hydroSensors.length,
            sensors: hydroSensors
        });

    } catch (error) {
        console.error("Hydrology fetch error:", error);
        return NextResponse.json({ success: false, error: 'Failed to fetch hydrology feed' }, { status: 500 });
    }
}
