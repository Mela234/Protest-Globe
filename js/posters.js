// ═══════════════════════════════════════════════
// POSTER SVG GENERATOR
// ═══════════════════════════════════════════════
function getPosterSVG(key, size='full') {
  const w = size==='thumb' ? 150 : 240;
  const h = size==='thumb' ? 200 : 320;
  const s = `viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"`;
  const scl = size==='thumb' ? 0.625 : 1;

  const designs = {
    'fist-dark': `<svg ${s}><rect width="${w}" height="${h}" fill="#1a1008"/>
      <g transform="translate(${w/2},${h*0.53}) scale(${scl*1.4})">
        <rect x="-18" y="-45" width="36" height="55" rx="5" fill="#e8d5a0"/>
        <rect x="-22" y="-58" width="44" height="16" rx="4" fill="#e8d5a0"/>
        <rect x="-13" y="-65" width="10" height="18" rx="2" fill="#e8d5a0"/>
        <rect x="-1" y="-68" width="10" height="21" rx="2" fill="#e8d5a0"/>
        <rect x="11" y="-65" width="10" height="18" rx="2" fill="#e8d5a0"/>
        <rect x="-13" y="10" width="26" height="38" fill="#e8d5a0"/>
      </g>
      <text x="${w/2}" y="${h*0.15}" text-anchor="middle" font-family="serif" font-size="${14*scl}" font-weight="bold" fill="#e8d5a0" letter-spacing="${4*scl}">WORKERS</text>
      <text x="${w/2}" y="${h*0.22}" text-anchor="middle" font-family="serif" font-size="${9*scl}" fill="#9a8560">OF THE WORLD</text>
      <text x="${w/2}" y="${h*0.9}" text-anchor="middle" font-family="serif" font-size="${22*scl}" fill="#c8281b" letter-spacing="${2*scl}">UNITE!</text>
      <rect x="${6*scl}" y="${6*scl}" width="${w-12*scl}" height="${h-12*scl}" fill="none" stroke="#3a2a10" stroke-width="${2*scl}"/>
    </svg>`,

    'barricade': `<svg ${s}><rect width="${w}" height="${h}" fill="#0e1a0e"/>
      <polygon points="${w*0.08},${h*0.81} ${w*0.92},${h*0.81} ${w*0.83},${h*0.625} ${w*0.25},${h*0.56} ${w*0.17},${h*0.75}" fill="#1e3010" stroke="#4a6030" stroke-width="${2*scl}"/>
      <rect x="${w*0.33}" y="${h*0.3125}" width="${8*scl}" height="${h*0.35}" fill="#8a6030"/>
      <polygon points="${w*0.37},${h*0.3125} ${w*0.37},${h*0.4375} ${w*0.58},${h*0.375}" fill="#c8281b"/>
      <text x="${w/2}" y="${h*0.125}" text-anchor="middle" font-family="serif" font-size="${20*scl}" font-weight="bold" fill="#c8e8a0" letter-spacing="${2*scl}">LIBERTÉ</text>
      <text x="${w/2}" y="${h*0.9}" text-anchor="middle" font-family="monospace" font-size="${7*scl}" fill="#3a5a20">AUX BARRICADES · 1848</text>
      <rect x="${6*scl}" y="${6*scl}" width="${w-12*scl}" height="${h-12*scl}" fill="none" stroke="#1e3010" stroke-width="${3*scl}"/>
    </svg>`,

    'bread': `<svg ${s}><rect width="${w}" height="${h}" fill="#1a0a0a"/>
      <rect x="0" y="0" width="${w}" height="${8*scl}" fill="#c8281b"/>
      <ellipse cx="${w/2}" cy="${h*0.54}" rx="${55*scl}" ry="${30*scl}" fill="#8a5020"/>
      <ellipse cx="${w/2}" cy="${h*0.51}" rx="${55*scl}" ry="${25*scl}" fill="#c87838"/>
      <line x1="${w*0.29}" y1="${h*0.4}" x2="${w*0.71}" y2="${h*0.66}" stroke="#c8281b" stroke-width="${6*scl}" stroke-linecap="round"/>
      <text x="${w/2}" y="${h*0.13}" text-anchor="middle" font-family="serif" font-size="${16*scl}" fill="#e8c8a0" letter-spacing="${3*scl}">BREAD</text>
      <text x="${w/2}" y="${h*0.22}" text-anchor="middle" font-family="serif" font-size="${24*scl}" font-weight="bold" fill="#ffffff">OR BLOOD</text>
      <text x="${w/2}" y="${h*0.75}" text-anchor="middle" font-family="monospace" font-size="${9*scl}" fill="#c8281b">THE HUNGRY SHALL RISE</text>
      <text x="${w/2}" y="${h*0.9}" text-anchor="middle" font-family="monospace" font-size="${6*scl}" fill="#5a2020">CHARTISTS · 1848</text>
    </svg>`,

    'suffragette': `<svg ${s}><rect width="${w}" height="${h}" fill="#2c1a4a"/>
      <rect x="0" y="0" width="${w/3}" height="${h}" fill="#3d2060"/>
      <rect x="${w/3}" y="0" width="${w/3}" height="${h}" fill="#f0e6ff" opacity="0.95"/>
      <rect x="${w*2/3}" y="0" width="${w/3}" height="${h}" fill="#1a4a2a"/>
      <circle cx="${w/2}" cy="${h*0.3}" r="${22*scl}" fill="#1a1a1a"/>
      <path d="M${w/2-25*scl},${h*0.38} Q${w/2},${h*0.34} ${w/2+25*scl},${h*0.38} L${w/2+35*scl},${h*0.625} L${w/2-35*scl},${h*0.625} Z" fill="#1a1a1a"/>
      <ellipse cx="${w/2}" cy="${h*0.78}" rx="${50*scl}" ry="${20*scl}" fill="#8a40c0"/>
      <text x="${w/2}" y="${h*0.79}" text-anchor="middle" font-family="serif" font-size="${11*scl}" font-weight="bold" fill="white">VOTES FOR WOMEN</text>
      <text x="${w/2}" y="${h*0.13}" text-anchor="middle" font-family="serif" font-size="${16*scl}" font-weight="bold" fill="#2c1a4a">DEEDS</text>
      <text x="${w/2}" y="${h*0.19}" text-anchor="middle" font-family="serif" font-size="${11*scl}" fill="#2c1a4a">NOT WORDS</text>
      <text x="${w/2}" y="${h*0.92}" text-anchor="middle" font-family="monospace" font-size="${6*scl}" fill="#9060b0">WSPU · LONDON · 1913</text>
    </svg>`,

    'vote': `<svg ${s}><rect width="${w}" height="${h}" fill="#1a3a1a"/>
      <rect x="0" y="0" width="${w}" height="${6*scl}" fill="#7a2a9a"/>
      <rect x="0" y="${6*scl}" width="${w}" height="${6*scl}" fill="#f0e8ff"/>
      <rect x="0" y="${12*scl}" width="${w}" height="${6*scl}" fill="#3a8a30"/>
      <rect x="${w*0.25}" y="${h*0.375}" width="${w*0.5}" height="${h*0.28}" rx="${5*scl}" fill="#2a5a20" stroke="#4a9a40" stroke-width="${2*scl}"/>
      <text x="${w/2}" y="${h*0.155}" text-anchor="middle" font-family="serif" font-size="${18*scl}" font-weight="bold" fill="#c0f0a0" letter-spacing="${3*scl}">EQUALITY</text>
      <text x="${w/2}" y="${h*0.75}" text-anchor="middle" font-family="monospace" font-size="${10*scl}" fill="#9ae080">GIVE WOMEN</text>
      <text x="${w/2}" y="${h*0.81}" text-anchor="middle" font-family="monospace" font-size="${10*scl}" fill="#c0f0a0">THE VOTE</text>
      <text x="${w/2}" y="${h*0.92}" text-anchor="middle" font-family="monospace" font-size="${6*scl}" fill="#4a7a40">WOMEN'S SUFFRAGE · 1913</text>
    </svg>`,

    'torch': `<svg ${s}><rect width="${w}" height="${h}" fill="#f5f0e8"/>
      <path d="M0,${h*0.125} Q${w/3},${h*0.0625} ${w/2},${h*0.09375} Q${w*2/3},${h*0.125} ${w},${h*0.0625} L${w},0 L0,0 Z" fill="#5a2a7a"/>
      <rect x="${w*0.45}" y="${h*0.28}" width="${16*scl}" height="${h*0.25}" fill="#8a5020"/>
      <ellipse cx="${w/2}" cy="${h*0.28}" rx="${12*scl}" ry="${18*scl}" fill="#ff8800"/>
      <ellipse cx="${w/2}" cy="${h*0.26}" rx="${7*scl}" ry="${12*scl}" fill="#ffdd00"/>
      <text x="${w/2}" y="${h*0.19}" text-anchor="middle" font-family="serif" font-size="${10*scl}" font-weight="bold" fill="#f0e8ff">FORWARD</text>
      <text x="${w/2}" y="${h*0.25}" text-anchor="middle" font-family="serif" font-size="${8*scl}" fill="#d0c0e0">OUT OF DARKNESS</text>
      <text x="${w/2}" y="${h*0.66}" text-anchor="middle" font-family="serif" font-size="${24*scl}" font-weight="bold" fill="#5a2a7a">RISE UP</text>
      <text x="${w/2}" y="${h*0.72}" text-anchor="middle" font-family="serif" font-size="${12*scl}" fill="#7a4a9a">SISTERS</text>
      <text x="${w/2}" y="${h*0.92}" text-anchor="middle" font-family="monospace" font-size="${6*scl}" fill="#9a6aba">SUFFRAGE PARADE · D.C. · 1913</text>
    </svg>`,

    'nopasaran': `<svg ${s}><rect width="${w}" height="${h}" fill="#8b1a1a"/>
      <rect x="0" y="0" width="${w}" height="${h*0.125}" fill="#c8281b"/>
      <g transform="translate(${w/2},${h*0.53}) scale(${scl*1.6})">
        <rect x="-15" y="-38" width="30" height="48" rx="5" fill="#f5e6c8"/>
        <rect x="-19" y="-50" width="38" height="14" rx="3" fill="#f5e6c8"/>
        <rect x="-11" y="-57" width="9" height="16" rx="2" fill="#f5e6c8"/>
        <rect x="-1" y="-59" width="9" height="18" rx="2" fill="#f5e6c8"/>
        <rect x="9" y="-57" width="9" height="16" rx="2" fill="#f5e6c8"/>
        <rect x="-11" y="10" width="22" height="34" fill="#f5e6c8"/>
      </g>
      <text x="${w/2}" y="${h*0.09}" text-anchor="middle" font-family="Impact" font-size="${13*scl}" fill="#f5e6c8" letter-spacing="${3*scl}">¡NO PASARÁN!</text>
      <text x="${w/2}" y="${h*0.86}" text-anchor="middle" font-family="serif" font-size="${18*scl}" font-weight="bold" fill="#f5e6c8">THEY SHALL</text>
      <text x="${w/2}" y="${h*0.93}" text-anchor="middle" font-family="serif" font-size="${18*scl}" font-weight="bold" fill="#ffcc00">NOT PASS</text>
    </svg>`,

    'march': `<svg ${s}><rect width="${w}" height="${h}" fill="#0d2137"/>
      <text x="${w/2}" y="${h*0.17}" text-anchor="middle" font-family="Impact" font-size="${14*scl}" fill="#f5a623" letter-spacing="${4*scl}">WE SHALL</text>
      <text x="${w/2}" y="${h*0.34}" text-anchor="middle" font-family="Impact" font-size="${44*scl}" fill="#ffffff">OVER</text>
      <text x="${w/2}" y="${h*0.5}" text-anchor="middle" font-family="Impact" font-size="${44*scl}" fill="#ffffff">COME</text>
      <g opacity="0.7">
        ${[30,55,80,108,136,162,190,215].map((x,i)=>`<circle cx="${x*scl+(w-240*scl)/2}" cy="${h*0.65}" r="${7*scl}" fill="${i%2===0?'#f5a623':'#e8c080'}"/>
        <rect x="${(x-6)*scl+(w-240*scl)/2}" y="${h*0.67}" width="${10*scl}" height="${28*scl}" fill="${i%2===0?'#f5a623':'#e8c080'}"/>`).join('')}
      </g>
      <text x="${w/2}" y="${h*0.91}" text-anchor="middle" font-family="monospace" font-size="${6*scl}" fill="#4a7aaa">MARCH ON WASHINGTON · 1963</text>
    </svg>`,

    'iamaman': `<svg ${s}><rect width="${w}" height="${h}" fill="#080808"/>
      <rect x="0" y="0" width="${w}" height="${h/2}" fill="#f5f0e8"/>
      <polygon points="${w/2},${h*0.09375} ${w*0.67},${h*0.28} ${w*0.54},${h*0.28} ${w*0.54},${h*0.485} ${w*0.46},${h*0.485} ${w*0.46},${h*0.28} ${w*0.33},${h*0.28}" fill="#0a0a0a"/>
      <rect x="${w*0.33}" y="${h*0.53}" width="${w*0.33}" height="${h*0.17}" fill="#f5a623"/>
      <text x="${w/2}" y="${h*0.63}" text-anchor="middle" font-family="Impact" font-size="${11*scl}" fill="#0a0a0a">I AM A MAN</text>
      <text x="${w/2}" y="${h*0.84}" text-anchor="middle" font-family="monospace" font-size="${7*scl}" fill="#444">MEMPHIS SANITATION</text>
      <text x="${w/2}" y="${h*0.91}" text-anchor="middle" font-family="monospace" font-size="${6*scl}" fill="#333">STRIKE · 1968</text>
    </svg>`,

    'lutte': `<svg ${s}><rect width="${w}" height="${h}" fill="#f0e8d0"/>
      <rect x="${6*scl}" y="${6*scl}" width="${w-12*scl}" height="${h-12*scl}" fill="none" stroke="#c8281b" stroke-width="${3*scl}"/>
      <text x="${w/2}" y="${h*0.13}" text-anchor="middle" font-family="Impact" font-size="${24*scl}" fill="#c8281b" letter-spacing="${2*scl}">LA LUTTE</text>
      <text x="${w/2}" y="${h*0.2}" text-anchor="middle" font-family="serif" font-size="${14*scl}" font-style="italic" fill="#1a3a6b">continue...</text>
      <g transform="translate(${w*0.31},${h*0.25})">
        <circle cx="${25*scl}" cy="${25*scl}" r="${16*scl}" fill="#c8281b"/>
        <rect x="${12*scl}" y="${41*scl}" width="${26*scl}" height="${50*scl}" fill="#c8281b"/>
        <circle cx="${60*scl}" cy="${25*scl}" r="${16*scl}" fill="#1a3a6b"/>
        <rect x="${47*scl}" y="${41*scl}" width="${26*scl}" height="${50*scl}" fill="#1a3a6b"/>
        <line x1="${38*scl}" y1="${58*scl}" x2="${46*scl}" y2="${58*scl}" stroke="#0a0a0a" stroke-width="${4*scl}" stroke-linecap="round"/>
      </g>
      <text x="${w/2}" y="${h*0.73}" text-anchor="middle" font-family="Impact" font-size="${13*scl}" fill="#0a0a0a" letter-spacing="${2*scl}">WORKERS + STUDENTS</text>
      <text x="${w/2}" y="${h*0.88}" text-anchor="middle" font-family="monospace" font-size="${7*scl}" fill="#888">ATELIER POPULAIRE · PARIS</text>
    </svg>`,

    'pave': `<svg ${s}><rect width="${w}" height="${h}" fill="#f5e020"/>
      <rect x="${6*scl}" y="${6*scl}" width="${w-12*scl}" height="${h-12*scl}" fill="none" stroke="#1a1a1a" stroke-width="${4*scl}"/>
      <g fill="#1a1a1a">
        ${[0,1,2,3].map(row=>[0,1,2].map(col=>`<rect x="${(10+col*75)*scl+(row%2===0?0:37.5)*scl}" y="${(h*0.35+row*30)*scl}" width="${68*scl}" height="${22*scl}" rx="${2*scl}"/>`).join('')).join('')}
      </g>
      <text x="${w/2}" y="${h*0.17}" text-anchor="middle" font-family="Impact" font-size="${15*scl}" fill="#1a1a1a">SOUS LES PAVÉS,</text>
      <text x="${w/2}" y="${h*0.25}" text-anchor="middle" font-family="Impact" font-size="${19*scl}" fill="#c8281b">LA PLAGE!</text>
      <text x="${w/2}" y="${h*0.9}" text-anchor="middle" font-family="monospace" font-size="${6*scl}" fill="#3a3a1a">MAI 1968 · PARIS</text>
    </svg>`,

    'peace': `<svg ${s}><rect width="${w}" height="${h}" fill="#1a2a1a"/>
      <circle cx="${w/2}" cy="${h*0.484}" r="${70*scl}" fill="none" stroke="#90ee90" stroke-width="${6*scl}"/>
      <line x1="${w/2}" y1="${h*0.265}" x2="${w/2}" y2="${h*0.703}" stroke="#90ee90" stroke-width="${6*scl}"/>
      <line x1="${w/2}" y1="${h*0.703}" x2="${w*0.283}" y2="${h*0.57}" stroke="#90ee90" stroke-width="${6*scl}"/>
      <line x1="${w/2}" y1="${h*0.703}" x2="${w*0.717}" y2="${h*0.57}" stroke="#90ee90" stroke-width="${6*scl}"/>
      <text x="${w/2}" y="${h*0.12}" text-anchor="middle" font-family="Impact" font-size="${20*scl}" fill="#90ee90" letter-spacing="${4*scl}">MAKE LOVE</text>
      <text x="${w/2}" y="${h*0.2}" text-anchor="middle" font-family="Impact" font-size="${12*scl}" fill="#4a8a4a" letter-spacing="${2*scl}">NOT WAR</text>
      <text x="${w/2}" y="${h*0.84}" text-anchor="middle" font-family="monospace" font-size="${10*scl}" fill="#c8281b">END VIETNAM NOW</text>
      <text x="${w/2}" y="${h*0.91}" text-anchor="middle" font-family="monospace" font-size="${6*scl}" fill="#3a5a3a">USA · 1969</text>
    </svg>`,

    'wall': `<svg ${s}><rect width="${w}" height="${h}" fill="#111"/>
      ${[0,1,2,3,4].map(row=>[0,1,2,3].map(col=>`<rect x="${(col*60+(row%2)*30)*scl}" y="${(h*0.5625+row*22)*scl}" width="${55*scl}" height="${18*scl}" rx="${1*scl}" fill="#2a2a2a" stroke="#111" stroke-width="1"/>`).join('')).join('')}
      <polyline points="${w/2},${h*0.555} ${w/2-5*scl},${h*0.65} ${w/2+5*scl},${h*0.72} ${w/2-8*scl},${h*0.81} ${w/2-2*scl},${h*0.9}" fill="none" stroke="#ffdd00" stroke-width="${3*scl}" stroke-dasharray="${5*scl},${3*scl}"/>
      <text x="${w/2}" y="${h*0.14}" text-anchor="middle" font-family="Impact" font-size="${12*scl}" fill="#ffdd00" letter-spacing="${4*scl}">MAUERFALL</text>
      <text x="${w/2}" y="${h*0.22}" text-anchor="middle" font-family="serif" font-size="${32*scl}" fill="#ffffff" font-weight="bold">FREIHEIT</text>
      <text x="${w/2}" y="${h*0.34}" text-anchor="middle" font-family="monospace" font-size="${8*scl}" fill="#888">FREEDOM</text>
      <text x="${w/2}" y="${h*0.44}" text-anchor="middle" font-family="serif" font-size="${10*scl}" fill="#ffdd00">★ ★ ★</text>
      <text x="${w/2}" y="${h*0.96}" text-anchor="middle" font-family="monospace" font-size="${5*scl}" fill="#444">BERLIN · 9 NOVEMBER 1989</text>
    </svg>`,

    'tankman': `<svg ${s}><rect width="${w}" height="${h}" fill="#f5f0e8"/>
      <rect x="${w*0.54}" y="${h*0.6}" width="${w*0.42}" height="${h*0.11}" rx="${5*scl}" fill="#8a8a8a"/>
      <rect x="${w*0.6}" y="${h*0.555}" width="${w*0.29}" height="${h*0.07}" rx="${3*scl}" fill="#6a6a6a"/>
      <rect x="${w*0.74}" y="${h*0.52}" width="${w*0.29}" height="${h*0.04}" rx="${2*scl}" fill="#5a5a5a"/>
      <circle cx="${w*0.65}" cy="${h*0.715}" r="${15*scl}" fill="#4a4a4a"/>
      <circle cx="${w*0.82}" cy="${h*0.715}" r="${15*scl}" fill="#4a4a4a"/>
      <circle cx="${w*0.48}" cy="${h*0.565}" r="${9*scl}" fill="#1a1a1a"/>
      <rect x="${w*0.45}" y="${h*0.6}" width="${11*scl}" height="${28*scl}" fill="#1a1a1a"/>
      <rect x="${w*0.3}" y="${h*0.155}" text-anchor="middle" fill="none"/>
      <text x="${w*0.29}" y="${h*0.155}" text-anchor="middle" font-family="serif" font-size="${28*scl}" font-weight="bold" fill="#c8281b">ONE</text>
      <text x="${w*0.29}" y="${h*0.25}" text-anchor="middle" font-family="serif" font-size="${28*scl}" font-weight="bold" fill="#1a1a1a">MAN</text>
      <text x="${w*0.29}" y="${h*0.34}" text-anchor="middle" font-family="serif" font-size="${12*scl}" fill="#888">versus</text>
      <text x="${w*0.29}" y="${h*0.43}" text-anchor="middle" font-family="serif" font-size="${13*scl}" fill="#1a1a1a">everything</text>
      <text x="${w/2}" y="${h*0.88}" text-anchor="middle" font-family="monospace" font-size="${7*scl}" fill="#888">TIANANMEN · BEIJING · 1989</text>
      <text x="${w/2}" y="${h*0.94}" text-anchor="middle" font-family="monospace" font-size="${6*scl}" fill="#bbb">NEVER FORGET</text>
    </svg>`,

    'amandla': `<svg ${s}><rect width="${w}" height="${h}" fill="#0a1628"/>
      <rect x="0" y="0" width="${w}" height="${6*scl}" fill="#007a4d"/>
      <rect x="0" y="${6*scl}" width="${w}" height="${6*scl}" fill="#ffb612"/>
      <rect x="0" y="${12*scl}" width="${w}" height="${6*scl}" fill="#de3831"/>
      <g transform="translate(${w/2},${h*0.47})">
        <ellipse cx="${-40*scl}" cy="0" rx="${18*scl}" ry="${12*scl}" fill="none" stroke="#888" stroke-width="${4*scl}"/>
        <ellipse cx="${-18*scl}" cy="0" rx="${18*scl}" ry="${12*scl}" fill="none" stroke="#888" stroke-width="${4*scl}"/>
        <line x1="${-3*scl}" y1="${-12*scl}" x2="${3*scl}" y2="${12*scl}" stroke="#ffb612" stroke-width="${3*scl}"/>
        <ellipse cx="${18*scl}" cy="0" rx="${18*scl}" ry="${12*scl}" fill="none" stroke="#888" stroke-width="${4*scl}"/>
        <ellipse cx="${40*scl}" cy="0" rx="${18*scl}" ry="${12*scl}" fill="none" stroke="#888" stroke-width="${4*scl}"/>
      </g>
      <text x="${w/2}" y="${h*0.18}" text-anchor="middle" font-family="Impact" font-size="${22*scl}" fill="#ffb612" letter-spacing="${3*scl}">AMANDLA!</text>
      <text x="${w/2}" y="${h*0.26}" text-anchor="middle" font-family="monospace" font-size="${8*scl}" fill="#007a4d">POWER TO THE PEOPLE</text>
      <text x="${w/2}" y="${h*0.67}" text-anchor="middle" font-family="Impact" font-size="${16*scl}" fill="#de3831" letter-spacing="${2*scl}">END APARTHEID</text>
      <text x="${w/2}" y="${h*0.91}" text-anchor="middle" font-family="monospace" font-size="${5*scl}" fill="#2a4a6a">ANC · JOHANNESBURG · 1989</text>
    </svg>`,

    'network': `<svg ${s}><rect width="${w}" height="${h}" fill="#0a1628"/>
      <g stroke="#00aaff" stroke-width="0.5" opacity="0.3">
        <line x1="${w*0.17}" y1="${h*0.625}" x2="${w/2}" y2="${h*0.47}"/>
        <line x1="${w/2}" y1="${h*0.47}" x2="${w*0.83}" y2="${h*0.625}"/>
        <line x1="${w*0.33}" y1="${h*0.72}" x2="${w/2}" y2="${h*0.47}"/>
        <line x1="${w*0.67}" y1="${h*0.72}" x2="${w/2}" y2="${h*0.47}"/>
        <line x1="${w*0.17}" y1="${h*0.625}" x2="${w*0.33}" y2="${h*0.84}"/>
        <line x1="${w*0.83}" y1="${h*0.625}" x2="${w*0.67}" y2="${h*0.84}"/>
      </g>
      ${[[w/2,h*0.47],[w*0.17,h*0.625],[w*0.83,h*0.625],[w*0.33,h*0.72],[w*0.67,h*0.72],[w*0.33,h*0.84],[w*0.67,h*0.84]].map(([cx,cy],i)=>`<circle cx="${cx}" cy="${cy}" r="${i===0?6*scl:4*scl}" fill="#00aaff" opacity="${i===0?1:0.7}"/>`).join('')}
      <path d="M${w*0.375},${h*0.3125} Q${w/2},${h*0.25} ${w*0.625},${h*0.3125}" fill="none" stroke="#00aaff" stroke-width="${2.5*scl}"/>
      <path d="M${w*0.313},${h*0.265} Q${w/2},${h*0.1875} ${w*0.688},${h*0.265}" fill="none" stroke="#00aaff" stroke-width="${2*scl}" opacity="0.7"/>
      <text x="${w/2}" y="${h*0.125}" text-anchor="middle" font-family="Impact" font-size="${11*scl}" fill="#00aaff" letter-spacing="${2*scl}">THE PEOPLE</text>
      <text x="${w/2}" y="${h*0.175}" text-anchor="middle" font-family="Impact" font-size="${11*scl}" fill="#fff" letter-spacing="${2*scl}">DEMAND THE</text>
      <text x="${w/2}" y="${h*0.225}" text-anchor="middle" font-family="Impact" font-size="${10*scl}" fill="#c8281b" letter-spacing="${2*scl}">FALL OF THE REGIME</text>
      <text x="${w/2}" y="${h*0.94}" text-anchor="middle" font-family="monospace" font-size="${5*scl}" fill="#2a5a8a">TAHRIR SQUARE · CAIRO · 2011</text>
    </svg>`,

    'blm': `<svg ${s}><rect width="${w}" height="${h}" fill="#0a0a0a"/>
      <g transform="translate(${w/2},${h*0.46}) scale(${scl*1.8})">
        <rect x="-15" y="-38" width="30" height="48" rx="5" fill="#f5a623"/>
        <rect x="-19" y="-50" width="38" height="14" rx="3" fill="#f5a623"/>
        <rect x="-11" y="-57" width="9" height="16" rx="2" fill="#f5a623"/>
        <rect x="-1" y="-59" width="9" height="18" rx="2" fill="#f5a623"/>
        <rect x="9" y="-57" width="9" height="16" rx="2" fill="#f5a623"/>
        <rect x="-11" y="10" width="22" height="34" fill="#f5a623"/>
      </g>
      <text x="${w/2}" y="${h*0.12}" text-anchor="middle" font-family="Impact" font-size="${24*scl}" fill="#f5a623" letter-spacing="${3*scl}">BLACK</text>
      <text x="${w/2}" y="${h*0.22}" text-anchor="middle" font-family="Impact" font-size="${24*scl}" fill="#ffffff" letter-spacing="${3*scl}">LIVES</text>
      <text x="${w/2}" y="${h*0.3}" text-anchor="middle" font-family="Impact" font-size="${24*scl}" fill="#c8281b" letter-spacing="${3*scl}">MATTER</text>
      <text x="${w/2}" y="${h*0.8}" text-anchor="middle" font-family="monospace" font-size="${8*scl}" fill="#f5a623">NO JUSTICE · NO PEACE</text>
      <text x="${w/2}" y="${h*0.92}" text-anchor="middle" font-family="monospace" font-size="${5*scl}" fill="#333">MINNEAPOLIS + WORLDWIDE · 2020</text>
    </svg>`,

    'climate': `<svg ${s}><rect width="${w}" height="${h}" fill="#003322"/>
      <circle cx="${w/2}" cy="${h*0.47}" r="${65*scl}" fill="none" stroke="#00ff88" stroke-width="${2*scl}"/>
      <circle cx="${w/2}" cy="${h*0.47}" r="${65*scl}" fill="#001a11" opacity="0.8"/>
      <ellipse cx="${w*0.42}" cy="${h*0.41}" rx="${25*scl}" ry="${35*scl}" fill="#00aa55" opacity="0.6"/>
      <ellipse cx="${w*0.6}" cy="${h*0.45}" rx="${20*scl}" ry="${30*scl}" fill="#00aa55" opacity="0.6"/>
      <circle cx="${w/2}" cy="${h*0.47}" r="${75*scl}" fill="none" stroke="#ff6600" stroke-width="${1*scl}" opacity="0.4" stroke-dasharray="${8*scl},${4*scl}"/>
      <text x="${w/2}" y="${h*0.14}" text-anchor="middle" font-family="monospace" font-size="${11*scl}" fill="#00ff88" letter-spacing="${2*scl}">THERE IS NO</text>
      <text x="${w/2}" y="${h*0.21}" text-anchor="middle" font-family="Impact" font-size="${24*scl}" fill="#ff6600">PLANET B</text>
      <text x="${w/2}" y="${h*0.77}" text-anchor="middle" font-family="monospace" font-size="${9*scl}" fill="#00cc66">CLIMATE JUSTICE NOW</text>
      <text x="${w/2}" y="${h*0.93}" text-anchor="middle" font-family="monospace" font-size="${5*scl}" fill="#004422">GLOBAL CLIMATE STRIKE · 2019</text>
    </svg>`,

    'farmers': `<svg ${s}><rect width="${w}" height="${h}" fill="#0a1a04"/>
      <rect x="0" y="${h*0.6}" width="${w}" height="${h*0.4}" fill="#1a3a08"/>
      ${Array.from({length:8},(_,i)=>`<line x1="${i*30*scl}" y1="${h*0.6}" x2="${(i+0.5)*30*scl}" y2="${h}" stroke="#2a5a10" stroke-width="${2*scl}"/>`).join('')}
      <g transform="translate(${w/2},${h*0.47}) scale(${scl})">
        <rect x="-18" y="-42" width="36" height="52" rx="5" fill="#c8a050"/>
        <rect x="-22" y="-55" width="44" height="16" rx="4" fill="#c8a050"/>
        <rect x="-13" y="-62" width="10" height="18" rx="2" fill="#c8a050"/>
        <rect x="-1" y="-65" width="10" height="21" rx="2" fill="#c8a050"/>
        <rect x="11" y="-62" width="10" height="18" rx="2" fill="#c8a050"/>
        <rect x="-13" y="10" width="26" height="38" fill="#c8a050"/>
      </g>
      <text x="${w/2}" y="${h*0.13}" text-anchor="middle" font-family="Impact" font-size="${18*scl}" fill="#c8a050" letter-spacing="${2*scl}">WE WILL</text>
      <text x="${w/2}" y="${h*0.21}" text-anchor="middle" font-family="Impact" font-size="${18*scl}" fill="#ffffff">NOT MOVE</text>
      <text x="${w/2}" y="${h*0.9}" text-anchor="middle" font-family="monospace" font-size="${6*scl}" fill="#4a7a20">FARMERS' PROTEST · DELHI · 2020</text>
    </svg>`,

    'hk': `<svg ${s}><rect width="${w}" height="${h}" fill="#0a0a14"/>
      ${Array.from({length:20},(_,i)=>`<circle cx="${Math.cos(i/20*Math.PI*2)*70*scl+w/2}" cy="${Math.sin(i/20*Math.PI*2)*70*scl+h*0.47}" r="${3*scl}" fill="#ffdd00" opacity="${0.3+i%3*0.2}"/>`).join('')}
      <text x="${w/2}" y="${h*0.13}" text-anchor="middle" font-family="Impact" font-size="${13*scl}" fill="#ffdd00" letter-spacing="${2*scl}">五大訴求</text>
      <text x="${w/2}" y="${h*0.2}" text-anchor="middle" font-family="monospace" font-size="${7*scl}" fill="#fff">FIVE DEMANDS</text>
      <text x="${w/2}" y="${h*0.27}" text-anchor="middle" font-family="monospace" font-size="${7*scl}" fill="#ffdd00">NOT ONE LESS</text>
      <text x="${w/2}" y="${h*0.77}" text-anchor="middle" font-family="monospace" font-size="${8*scl}" fill="#3a9aff">BE WATER, MY FRIEND</text>
      <text x="${w/2}" y="${h*0.92}" text-anchor="middle" font-family="monospace" font-size="${5*scl}" fill="#2a3a5a">HONG KONG · 2019</text>
    </svg>`,

    'user': `<svg ${s}><rect width="${w}" height="${h}" fill="#1a1a2a"/>
      <text x="${w/2}" y="${h/2}" text-anchor="middle" dominant-baseline="middle" font-size="${30*scl}" opacity="0.3">✊</text>
    </svg>`
  };
  return designs[key] || designs['user'];
}
