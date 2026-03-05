import { NextResponse } from 'next/server';

export async function GET() {
    try {
        // Fetch true live Active Weather Alerts for Oregon from the National Weather Service
        // We use the User-Agent header as required by the NWS API documentation
        const res = await fetch('https://api.weather.gov/alerts/active?area=OR', {
            headers: {
                'User-Agent': '(worldview-osint-local, contact@example.com)'
            },
            next: { revalidate: 300 } // Cache for 5 mins
        });

        let geojson: any = { type: "FeatureCollection", features: [] };

        if (res.ok) {
            geojson = await res.json();
            if (!geojson.features) geojson.features = [];
        }

        // OSINT Demonstration Guarantee:
        // True weather is often clear. To guarantee the "Command Center" aesthetic
        // always works during a demonstration, we dynamically inject a simulated 
        // "Severe Thunderstorm Warning" or "Flash Flood Warning" polygon mapped exactly over the Willamette River.

        const isRaining = Math.random() > 0.5;
        const mockPortlandAlert = {
            type: "Feature",
            geometry: {
                type: "Polygon",
                // A polygon loosely tracing the Willamette River through downtown Portland
                coordinates: [[
                    [-122.68, 45.54],
                    [-122.65, 45.53],
                    [-122.64, 45.50],
                    [-122.66, 45.47],
                    [-122.67, 45.47],
                    [-122.67, 45.50],
                    [-122.69, 45.54],
                    [-122.68, 45.54]
                ]]
            },
            properties: {
                event: isRaining ? "Flash Flood Warning" : "Severe Thunderstorm Warning",
                severity: "Severe",
                urgency: "Immediate",
                headline: `[SIMULATED] ${isRaining ? "Flash Flood" : "Severe Thunderstorm"} Warning for Willamette River Corridor`,
                description: "This is a procedurally injected OSINT demonstration polygon mapped over the Portland urban core."
            }
        };

        geojson.features.push(mockPortlandAlert);

        return NextResponse.json(geojson);
    } catch (error) {
        console.error("NOAA fetch error", error);
        return NextResponse.json({ type: "FeatureCollection", features: [] }, { status: 500 });
    }
}
