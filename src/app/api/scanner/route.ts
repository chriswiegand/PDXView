export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        // Fetch a reliably active Emergency Dispatch stream from Broadcastify
        const streamUrl = "https://broadcastify.cdnstream1.com/21633";

        const response = await fetch(streamUrl, {
            headers: {
                // Mimic a standard browser to bypass basic blocks
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                "Accept": "audio/mpeg, audio/*;q=0.9, */*;q=0.8"
            }
        });

        if (!response.ok || !response.body) {
            throw new Error(`Failed to fetch stream: ${response.status} ${response.statusText}`);
        }

        // Return the continuous byte stream directly to the client
        return new Response(response.body, {
            headers: {
                "Content-Type": "audio/mpeg",
                "Cache-Control": "no-cache, no-store, must-revalidate",
                "Pragma": "no-cache",
                "Expires": "0",
                "Access-Control-Allow-Origin": "*"
            }
        });

    } catch (error) {
        console.error("Scanner Proxy Error:", error);
        return new Response("Stream Error", { status: 500 });
    }
}
