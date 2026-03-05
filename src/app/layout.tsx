import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "Worldview OSINT Dashboard",
    description: "Geospatial Command Center for Real-Time Open-Source Intelligence",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className="dark">
            <head>
                <link href="https://unpkg.com/maplibre-gl@5.0.0/dist/maplibre-gl.css" rel="stylesheet" />
            </head>
            <body className="antialiased">
                {children}
            </body>
        </html>
    );
}
