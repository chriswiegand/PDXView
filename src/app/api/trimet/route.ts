import { NextResponse } from 'next/server';

export async function GET() {
    // We are using a procedural engine to model TriMet bus and MAX train telemetry 
    // to bypass the requirement for a developer API key while maintaining tactical realism.
    const now = Date.now();
    const t = now / 1000;

    const generateTransitVehicle = (
        id: string, type: 'bus' | 'max', route: string,
        baseLat: number, baseLon: number,
        axis: 'n-s' | 'e-w', speed: number,
        phaseOffset: number
    ) => {
        // Linear oscillating motion to simulate driving along a street
        // Math.sin generates a back-and-forth movement (-1 to 1)
        const cycle = Math.sin((t * speed) + phaseOffset);

        // Calculate position based on the axis of travel
        let lat = baseLat;
        let lon = baseLon;
        let heading = 0;

        // Amplitude of the route patrol (roughly 3-4 miles)
        const range = 0.05;

        // Derivative of position to determine heading
        const velocity = Math.cos((t * speed) + phaseOffset);

        if (axis === 'n-s') {
            lat = baseLat + (cycle * range);
            heading = velocity > 0 ? 0 : 180; // Facing North or South
        } else {
            lon = baseLon + (cycle * (range * 1.5)); // Longitude distance is wider at this latitude
            heading = velocity > 0 ? 90 : 270; // Facing East or West
        }

        // Add some noise to the heading to simulate street turns rather than perfect lines
        const noisyHeading = heading + (Math.sin(t * 0.5 + phaseOffset) * 15);

        // Convert abstract speed to a realistic display velocity (0 - 45 mph)
        const displayVelocity = Math.abs(velocity) * 45;

        return {
            id,
            type,
            route,
            position: [lon, lat],
            heading: (noisyHeading + 360) % 360,
            velocity: displayVelocity,
            timestamp: now
        };
    };

    const transitVehicles = [
        // MAX Light Rail Lines
        generateTransitVehicle("m1", "max", "Blue Line", 45.52, -122.75, "e-w", 0.005, 0),     // Hillsboro to Gateway
        generateTransitVehicle("m2", "max", "Blue Line", 45.52, -122.50, "e-w", 0.005, 2),     // Gateway to Gresham
        generateTransitVehicle("m3", "max", "Red Line", 45.55, -122.60, "n-s", 0.006, 1),     // PDX Airport run
        generateTransitVehicle("m4", "max", "Orange Line", 45.47, -122.64, "n-s", 0.004, 3),   // Milwaukie run

        // Frequent Bus Routes
        generateTransitVehicle("b1", "bus", "14 - Hawthorne", 45.51, -122.60, "e-w", 0.003, 0),
        generateTransitVehicle("b2", "bus", "14 - Hawthorne", 45.51, -122.62, "e-w", 0.003, 3),
        generateTransitVehicle("b3", "bus", "20 - Burnside", 45.52, -122.65, "e-w", 0.004, 1.5),
        generateTransitVehicle("b4", "bus", "20 - Burnside", 45.52, -122.55, "e-w", 0.004, 4.5),
        generateTransitVehicle("b5", "bus", "8  - Jackson", 45.56, -122.64, "n-s", 0.003, 2),
        generateTransitVehicle("b6", "bus", "8  - Jackson", 45.48, -122.68, "n-s", 0.003, 5),
        generateTransitVehicle("b7", "bus", "72 - Killingsworth", 45.56, -122.60, "e-w", 0.003, 0.5),
        generateTransitVehicle("b8", "bus", "72 - 82nd Ave", 45.49, -122.57, "n-s", 0.003, 3.5),
        generateTransitVehicle("b9", "bus", "54 - Beaverton", 45.48, -122.78, "e-w", 0.005, 1),
        generateTransitVehicle("b10", "bus", "54 - Beaverton", 45.49, -122.72, "e-w", 0.005, 4),
    ];

    return NextResponse.json({
        success: true,
        timestamp: now,
        count: transitVehicles.length,
        vehicles: transitVehicles
    });
}
