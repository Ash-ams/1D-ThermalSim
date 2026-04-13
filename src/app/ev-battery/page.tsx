"use client";

import React, { useState, useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from "recharts";
import Link from "next/link";

export default function EVBatteryHeatRetro() {
  const [timeStep, setTimeStep] = useState<number>(0);
  const [fourierTerms, setFourierTerms] = useState<number>(5);

  // Generate data points
  const data = useMemo(() => {
    const points = [];
    const L = 5; // Length is 5mm
    for (let x = 0; x <= L; x += 0.1) { // 0.1mm resolution
      let u = 0;
      for (let n = 1; n <= fourierTerms; n += 2) { // only odd n
        const term =
          (1 / n) *
          Math.sin((n * Math.PI * x) / L) *
          Math.exp(-0.05 * Math.pow((n * Math.PI) / L, 2) * timeStep);
        u += term;
      }
      u = 20 + (720 / Math.PI) * u;
      
      // Floating point errors can cause x like 0.3000000000004
      // Keep x to 1 decimal place for cleaner chart tooltips and ticks
      points.push({ x: parseFloat(x.toFixed(1)), u });
    }
    return points;
  }, [timeStep, fourierTerms]);

  const handleTermsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = parseInt(e.target.value, 10);
    if (val % 2 === 0) val -= 1; // force odd
    setFourierTerms(Math.max(1, Math.min(31, val)));
  };

  return (
    <div className="min-h-screen p-8 flex items-center justify-center bg-white text-black font-mono selection:bg-black selection:text-white">
      {/* 1984 Window Container */}
      <div className="w-full max-w-4xl border-[2px] border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)] bg-white overflow-hidden relative">
        
        {/* Navigation Link Back */}
        <div className="absolute top-[-30px] left-0 text-xs">
          <Link href="/" className="underline hover:bg-black hover:text-white p-1">
            Back to Home
          </Link>
        </div>

        {/* Title Bar */}
        <div className="border-b-[2px] border-black flex items-center px-2 py-1 bg-white relative">
          <div className="flex gap-1">
            <div className="w-3 h-3 border-[2px] border-black cursor-pointer hover:bg-black active:bg-black/50" />
          </div>
          <div className="flex-1 flex justify-center">
            <div className="text-center font-bold uppercase tracking-widest text-sm relative z-10 px-4 bg-white">
              EV_Batt_Pad.exe
            </div>
            {/* Title bar striping */}
            <div className="absolute inset-x-12 inset-y-0 flex flex-col justify-evenly pointer-events-none opacity-20">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-[1px] bg-black w-full" />
              ))}
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-6 md:p-10 flex flex-col gap-8">
          
          <div className="flex flex-col md:flex-row gap-8 items-start">
            
            {/* Formula & Info Panel */}
            <div className="md:w-1/3 flex flex-col gap-6">
              <div className="border-[2px] border-black p-4 inline-block">
                <h2 className="text-lg font-bold border-b-[2px] border-black pb-2 mb-3">EV Battery Pad</h2>
                <div className="text-xs space-y-4 leading-relaxed">
                  <p>
                    <b>eq (shifted):</b> <br/>
                    u(x,t) = 20 + (720/π) * Σ [ <br/>
                    &nbsp;&nbsp;(1/n) * sin(nπx/5) <br/>
                    &nbsp;&nbsp;* e^(-0.05*(nπ/5)²*t) <br/>
                    ]
                  </p>
                  <p>
                    Dissipates to 20°C base.
                  </p>
                </div>
              </div>

              {/* Controls */}
              <div className="flex flex-col gap-6 border-[2px] border-black p-4">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold flex justify-between">
                    <span>Time (t)</span>
                    <span>{timeStep}</span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    value={timeStep}
                    onChange={(e) => setTimeStep(parseInt(e.target.value, 10))}
                    className="w-full accent-black appearance-none h-4 border-2 border-black bg-white cursor-pointer"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold flex justify-between">
                    <span>Terms (N)</span>
                    <span>{fourierTerms}</span>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="31"
                    step="2" // Steps of 2 map nicely for odds
                    value={fourierTerms}
                    onChange={handleTermsChange}
                    className="w-full accent-black appearance-none h-4 border-2 border-black bg-white cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Graph Area */}
            <div className="md:w-2/3 w-full h-[400px] border-[2px] border-black p-4 relative pt-8">
              <div className="absolute top-2 left-2 text-xs font-bold px-2 py-1 border-[2px] border-black bg-white z-10 block">
                Temp vs. Pos
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis 
                    dataKey="x" 
                    type="number" 
                    domain={[0, 5]} 
                    tick={{ fontFamily: 'inherit', fill: 'black', fontSize: 12 }} 
                    axisLine={{ stroke: 'black', strokeWidth: 2 }}
                    tickLine={{ stroke: 'black', strokeWidth: 2 }}
                  />
                  <YAxis 
                    type="number" 
                    domain={[0, 220]} 
                    tick={{ fontFamily: 'inherit', fill: 'black', fontSize: 12 }}
                    axisLine={{ stroke: 'black', strokeWidth: 2 }}
                    tickLine={{ stroke: 'black', strokeWidth: 2 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="u" 
                    stroke="black" 
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false} // Retro feel, no smooth fancy anim
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
