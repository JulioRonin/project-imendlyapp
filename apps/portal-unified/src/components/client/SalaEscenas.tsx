"use client";

import { useEffect, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import { OFICIOS } from '@/lib/oficios';

/**
 * La sala de la portada. Hay una versión de la misma foto por oficio (sofá
 * recién lavado, minisplit nuevo, lámpara encendida, otra silla, muro
 * pintado). Al elegir un oficio se funde su versión, la cámara se acerca al
 * objeto y el resto se oscurece un poco.
 */
export function SalaEscenas({ index, onSelect }: { index: number; onSelect: (i: number) => void }) {
  const sel = OFICIOS[index];

  // Primero carga la escena visible; las demás, cuando la página ya respondió,
  // para que el primer toque no espere a la red.
  const [todas, setTodas] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setTodas(true), 1200);
    return () => clearTimeout(t);
  }, []);

  const pos = {
    '--mx': `${sel.spot.m[0]}%`, '--my': `${sel.spot.m[1]}%`,
    '--dx': `${sel.spot.d[0]}%`, '--dy': `${sel.spot.d[1]}%`,
    '--zoom': sel.scene.zoom,
  } as CSSProperties;

  return (
    <div className="absolute inset-0 overflow-clip">
      <div className="m-camara absolute inset-0" style={pos}>
        {OFICIOS.map((o, i) => {
          const on = i === index;
          if (!on && !todas) return null;
          return (
            <div
              key={o.slug}
              aria-hidden={!on}
              className={`m-escena absolute inset-0 ${on ? 'opacity-100' : 'opacity-0'}`}
              style={{
                '--mx': `${o.spot.m[0]}%`, '--my': `${o.spot.m[1]}%`,
                '--dx': `${o.spot.d[0]}%`, '--dy': `${o.spot.d[1]}%`,
                '--sombra': o.scene.sombra,
              } as CSSProperties}
            >
              <Image
                src={o.scene.image}
                alt={on ? o.scene.alt : ''}
                fill
                preload={i === 0}
                loading={i === 0 ? undefined : 'eager'}
                sizes="(min-width: 1280px) 860px, (min-width: 768px) 80vw, 170vw"
                className="object-cover object-[45%_50%]"
              />
              <span className="m-foco absolute inset-0" />
            </div>
          );
        })}

        {OFICIOS.map((o, i) => {
          const on = i === index;
          return (
            <button
              key={o.slug}
              type="button"
              onClick={() => onSelect(i)}
              aria-label={`${o.num}, ${o.name}`}
              aria-pressed={on}
              style={{
                '--mx': `${o.spot.m[0]}%`, '--my': `${o.spot.m[1]}%`,
                '--dx': `${o.spot.d[0]}%`, '--dy': `${o.spot.d[1]}%`,
              } as CSSProperties}
              className={`m-punto group absolute h-11 flex items-center cursor-pointer ${on ? 'z-10' : ''}`}
            >
              <span className="relative w-11 h-11 shrink-0 flex items-center justify-center">
                {on && <span key={index} aria-hidden className="m-round m-onda absolute w-[30px] h-[30px] rounded-full border border-white" />}
                <span
                  className={`m-round w-[30px] h-[30px] rounded-full border-[1.5px] border-white flex items-center justify-center text-[10.5px] font-bold shadow-[0_2px_10px_rgba(27,26,24,0.2)] ${
                    on ? 'bg-m-ink text-white' : 'bg-white/70 text-m-ink group-hover:bg-white'
                  }`}
                >
                  {o.num}
                </span>
              </span>
              <span
                className={`m-label px-2.5 py-1.5 m-chip-shadow whitespace-nowrap ${
                  on ? 'm-fade bg-m-ink text-white' : 'max-md:hidden bg-white text-m-ink'
                } ${o.spot.m[0] > 60 ? 'max-md:absolute max-md:right-full' : ''}`}
              >
                {o.short}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
