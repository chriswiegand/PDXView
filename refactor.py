import re

with open('src/app/page.tsx', 'r') as f:
    content = f.read()

# We want to rewrite the layout. 
# Let's extract the pieces we need.

# Extract Active Signals Buttons
active_signals_match = re.search(r'(<div className="space-y-2 md:space-y-3 font-mono text-\[10px\] md:text-xs">.*?</div>\s*</div>)', content, re.DOTALL)
active_signals = active_signals_match.group(1) if active_signals_match else ""

# Extract Crime Filters
crimes_match = re.search(r'(\{/\* Crime Filters Panel \.*?\}\s*\{activeLayers\.crimes && \(.*?\)\s*\})', content, re.DOTALL)
crime_filters = crimes_match.group(1) if crimes_match else ""

# Extract Live Scanner
scanner_match = re.search(r'(\{/\* Live Audio Scanner \*/\}\s*\{showUI && \(\s*<div[^>]*>\s*<div className="glass-panel p-3.*?</div>\s*</div>\s*\)\})', content, re.DOTALL)
scanner = scanner_match.group(1) if scanner_match else ""
# Clean scanner up (remove the {showUI && (  )} wrapper)
scanner_core = scanner.replace('{/* Live Audio Scanner */}\n            {showUI && (', '{/* Live Audio Scanner */}')
scanner_core = scanner_core.rsplit(')}', 1)[0].strip()

# Change scanner_core wrapper 
# It currently has: <div className="absolute bottom-6 md:bottom-8 left-4 md:left-6 z-40 pointer-events-auto">
# We want it to just be a standard block in the sidebar
scanner_core = re.sub(r'<div className="absolute[^>]*>', '<div className="pointer-events-auto mt-4 shrink-0">', scanner_core, count=1)
# Also change the glass-panel className
scanner_core = scanner_core.replace('className="glass-panel p-3 rounded-xl shadow-lg shadow-black/50 border border-worldview-border bg-black/80 backdrop-blur-md flex flex-col gap-2 w-48 md:w-64"', 'className="glass-panel p-3 rounded-xl shadow-lg shadow-black/50 border border-worldview-border bg-black/80 backdrop-blur-md flex flex-col gap-2 w-full"')


# Extract Event Horizon
event_horizon_match = re.search(r'(\{/\* Temporal Delta Slider \*/\}\s*\{showUI && \(\s*<div[^>]*>\s*<div className="glass-panel px-4.*?\)\})', content, re.DOTALL)
event_horizon = event_horizon_match.group(1) if event_horizon_match else ""
event_horizon_core = event_horizon.replace('{/* Temporal Delta Slider */}\n            {showUI && (', '{/* Temporal Delta Slider */}')
event_horizon_core = event_horizon_core.rsplit(')}', 1)[0].strip()
# Remove absolute positioning wrapper
event_horizon_core = re.sub(r'<div className="absolute [^>]*>', '<div className="pointer-events-auto w-full max-w-2xl mx-auto">', event_horizon_core, count=1)


# Extract Official PPB Button
ppb_match = re.search(r'(\{\/\* Official PPB Dashboard Link \*\/\}.*?<\/button>)', content, re.DOTALL)
ppb = ppb_match.group(1) if ppb_match else ""

# Extract Modals and existing stuff from end
modals_start_idx = content.find('{/* Official PPB Tableau Modal Embed */}')
modals = content[modals_start_idx:-10].strip()

# Now construct the new return block
new_layout = f"""    return (
        <main className="h-screen w-screen overflow-hidden bg-worldview-bg flex flex-col md:flex-row relative">
            
            {{/* LEFT SIDEBAR (Mobile Bottom Sheet / Desktop Left Pane) */}}
            <aside className={{`
                fixed md:relative z-[60] md:z-40
                bottom-0 left-0 w-full md:w-72 
                h-[50vh] md:h-full 
                bg-black/90 md:bg-worldview-panel backdrop-blur-xl 
                border-t md:border-t-0 md:border-r border-worldview-border 
                transition-transform duration-300 ease-in-out flex flex-col
                ${{showUI ? 'translate-y-0 md:translate-x-0' : 'translate-y-full md:-translate-x-full'}}
            `}}>
                <div className="p-3 md:p-4 border-b border-worldview-border shrink-0 bg-black/40 flex justify-between items-center">
                    <h2 className="text-sm md:text-lg font-bold flex items-center gap-2 text-white">
                        <Activity className="w-4 h-4 md:w-5 md:h-5 text-worldview-accent" />
                        Active Signals
                    </h2>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar p-3 md:p-4">
                    {active_signals.split('<div className="space-y-2', 1)[-1].rsplit('</div>', 1)[0]}
                    </div>
                </div>
            </aside>

            {{/* CENTER MAP AREA */}}
            <div className="flex-1 h-full relative flex flex-col min-w-0">
                {{/* Top Overlay (Banner & Toggle) */}}
                <div className="absolute top-0 left-0 w-full p-4 pointer-events-none flex justify-between items-start z-50">
                    {{/* Top Banner */}}
                    <div className={{`glass-panel p-2 md:p-4 pointer-events-auto transition-opacity duration-300 ${{showUI ? 'opacity-100' : 'opacity-0'}}`}}>
                        <h1 className="text-sm md:text-xl font-bold text-worldview-accent tracking-widest uppercase flex items-center gap-2">
                            <Target className="w-4 h-4 md:w-6 md:h-6" />
                            Worldview
                        </h1>
                        <p className="text-[10px] md:text-sm text-gray-400 mt-1 font-mono">Geospatial Command Center</p>
                    </div>

                    {{/* Global UI Toggle Component */}}
                    <div className="pointer-events-auto">
                        <button
                            onClick={{() => setShowUI(!showUI)}}
                            className={{`px-4 py-2 md:px-6 md:py-3.5 rounded-full shadow-2xl shadow-black flex items-center gap-2 md:gap-3 transition-all cursor-pointer border-2 uppercase tracking-widest text-[10px] md:text-xs font-black ${{
                                showUI 
                                ? 'bg-black text-gray-400 border-gray-700 hover:text-white hover:border-gray-500' 
                                : 'bg-worldview-accent text-black border-worldview-accent hover:bg-white hover:border-white shadow-worldview-accent/30 animate-pulse'
                            }}`}}
                        >
                            <Layers className="w-4 h-4 md:w-5 md:h-5" />
                            <span>{{showUI ? 'HIDE INTERFACE' : 'COMMAND CENTER'}}</span>
                        </button>
                    </div>
                </div>

                {{/* 3D Map Background */}}
                <div className="absolute inset-0 z-0">
                    <WorldMap activeLayers={{activeLayers}} crimeFilters={{crimeFilters}} timeDelta={{timeDelta}} />
                </div>

                {{/* Targeting reticle aesthetic in center */}}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-30 z-10">
                    <div className="w-[300px] h-[300px] md:w-[400px] md:h-[400px] border border-worldview-border rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-worldview-accent rounded-full"></div>
                    </div>
                    <div className="absolute w-[600px] md:w-[800px] h-[1px] bg-worldview-border/50"></div>
                    <div className="absolute h-[600px] md:h-[800px] w-[1px] bg-worldview-border/50"></div>
                </div>

                {{/* BOTTOM BAR (Event Horizon) */}}
                <div className={{`absolute bottom-0 left-0 w-full p-4 pointer-events-none z-50 transition-transform duration-300 ${{showUI ? 'translate-y-0' : 'translate-y-full md:translate-y-0 opacity-0 md:opacity-100'}}`}}>
                    {event_horizon_core}
                </div>
            </div>

            {{/* RIGHT SIDEBAR (Crime Filters, Scanner, etc) */}}
            <aside className={{`
                fixed md:relative z-[70] md:z-40
                top-0 right-0 w-72 md:w-80 
                h-full 
                bg-black/90 md:bg-worldview-panel backdrop-blur-xl 
                border-l border-worldview-border 
                transition-transform duration-300 ease-in-out flex flex-col
                ${{showUI ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}}
            `}}>
                <div className="flex-1 overflow-y-auto custom-scrollbar p-3 md:p-4 flex flex-col">
                    {crime_filters.replace('className="glass-panel', 'className="')}
                    {ppb}
                    <div className="mt-auto">
                        {{/* Hidden Audio Element */}}
                        <audio ref={{audioRef}} preload="none" />
                        {scanner_core}
                    </div>
                </div>
            </aside>

            {modals}
        </main>
    );
"""

# Replace the content
start_idx = content.find('return (')
if start_idx != -1:
    content = content[:start_idx] + new_layout + "\n}\n"

with open('src/app/page.tsx', 'w') as f:
    f.write(content)

print("Refactor complete.")
