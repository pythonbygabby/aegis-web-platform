"use client";
import { useEffect, useRef } from "react";

export function EquityCurve({ data = [] }: { data: any[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data.length) return;
    const ctx = canvas.getContext("2d")!;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2; canvas.height = rect.height * 2;
    ctx.scale(2, 2);

    const values = data.map(d => d.equity);
    const minVal = Math.min(...values); const maxVal = Math.max(...values);
    const range = maxVal - minVal || 1; const left = 50;
    const cw = rect.width - left - 20; const ch = rect.height - 60;

    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.strokeStyle = "rgba(160, 174, 192, 0.08)"; ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = 20 + (ch * i) / 4;
      ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(rect.width - 20, y); ctx.stroke();
    }

    ctx.beginPath(); ctx.strokeStyle = "#00B4D8"; ctx.lineWidth = 2;
    data.forEach((p, i) => {
      const x = left + (cw * i) / (data.length - 1 || 1);
      const y = 20 + ch - (ch * (p.equity - minVal)) / range;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }, [data]);

  return <div className="w-full h-[300px] relative"><canvas ref={canvasRef} className="w-full h-full" /></div>;
}
