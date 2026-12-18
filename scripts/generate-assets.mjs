import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const OUT = path.resolve('assets');
const DEMO = path.join(OUT, 'demo');
await mkdir(DEMO, { recursive: true });

const BG = (a = '#F4F1ED', b = '#EAE5DF') => `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/>
    </linearGradient>
    <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#2B2118" flood-opacity="0.16"/>
    </filter>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#201810" flood-opacity="0.13"/>
    </filter>
  </defs>
  <rect width="600" height="600" fill="url(#bg)"/>
`;

const wrap = (defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">${BG()}${defs}${body}</svg>`;

const art = {};

/* ---------- White oxford shirt ---------- */
art['white-shirt'] = wrap(`
  <defs>
    <linearGradient id="cloth" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EDE8E0"/></linearGradient>
    <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9D2C7"/><stop offset="1" stop-color="#C9C1B6"/></linearGradient>
  </defs>
  <ellipse cx="300" cy="532" rx="155" ry="16" fill="#2B2118" opacity=".10"/>
  <g filter="url(#shadow)">
    <path d="M205 104 L246 82 Q300 112 354 82 L395 104 L460 205 L402 240 L370 180 L374 500 Q300 516 226 500 L230 180 L198 240 L140 205 Z" fill="url(#cloth)"/>
    <path d="M205 104 L246 82 Q264 98 264 128 L240 160 L214 142 Z" fill="#F8F5EF"/>
    <path d="M395 104 L354 82 Q336 98 336 128 L360 160 L386 142 Z" fill="#F8F5EF"/>
    <path d="M264 128 L300 176 L336 128 Q320 118 300 118 Q280 118 264 128 Z" fill="#DCD5CA"/>
    <path d="M292 170 L300 184 L308 170 L308 506 L292 506 Z" fill="#F2EEE7"/>
    <path d="M300 190 L300 504" stroke="#D8D1C6" stroke-width="2"/>
    <circle cx="300" cy="232" r="5.5" fill="#CFC8BD"/><circle cx="300" cy="292" r="5.5" fill="#CFC8BD"/><circle cx="300" cy="352" r="5.5" fill="#CFC8BD"/><circle cx="300" cy="412" r="5.5" fill="#CFC8BD"/><circle cx="300" cy="472" r="5.5" fill="#CFC8BD"/>
    <path d="M248 262 L325 262 L325 326 Q286 338 248 322 Z" fill="#F4F0EA" stroke="#D8D1C6" stroke-width="2"/>
    <path d="M198 240 L214 196 L230 180" stroke="#D5CEC3" stroke-width="2.5" fill="none" opacity=".8"/>
    <path d="M402 240 L386 196 L370 180" stroke="#D5CEC3" stroke-width="2.5" fill="none" opacity=".8"/>
    <path d="M142 204 L198 240 M458 204 L402 240" stroke="#CFC8BD" stroke-width="3"/>
    <path d="M232 474 Q300 490 368 474" stroke="#D8D1C6" stroke-width="3" fill="none" stroke-dasharray="2 8" stroke-linecap="round"/>
  </g>`, '');

/* ---------- Black tee ---------- */
art['black-tee'] = wrap(`
  <defs>
    <linearGradient id="tee" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2A2A2A"/><stop offset=".55" stop-color="#181818"/><stop offset="1" stop-color="#0F0F0F"/></linearGradient>
    <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".12"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
  </defs>
  <ellipse cx="300" cy="530" rx="150" ry="16" fill="#2B2118" opacity=".12"/>
  <g filter="url(#shadow)">
    <path d="M224 110 Q262 92 300 92 Q338 92 376 110 L468 176 L420 268 L372 236 L372 500 Q300 518 228 500 L228 236 L180 268 L132 176 Z" fill="url(#tee)"/>
    <path d="M254 108 Q300 170 346 108 Q335 98 300 98 Q265 98 254 108 Z" fill="#111111"/>
    <path d="M260 110 Q300 156 340 110" stroke="#3A3A3A" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M228 258 L228 498 Q262 508 300 508 L300 250 Z" fill="url(#sheen)"/>
    <path d="M230 484 Q300 500 370 484" stroke="#393939" stroke-width="2" stroke-dasharray="2 6" fill="none" stroke-linecap="round"/>
  </g>`, '');

/* ---------- Blue jeans ---------- */
art['blue-jeans'] = wrap(`
  <defs>
    <linearGradient id="denim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6D8FB5"/><stop offset=".55" stop-color="#4D6E94"/><stop offset="1" stop-color="#3A5678"/></linearGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".22"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
  </defs>
  <ellipse cx="300" cy="544" rx="145" ry="14" fill="#2B2118" opacity=".12"/>
  <g filter="url(#shadow)">
    <path d="M192 88 L408 88 L420 140 L394 520 Q352 534 312 526 L300 250 L288 526 Q248 534 206 520 L180 140 Z" fill="url(#denim)"/>
    <rect x="188" y="88" width="224" height="46" rx="6" fill="#547699"/>
    <path d="M192 134 H408" stroke="#2E4764" stroke-width="3"/>
    <path d="M206 88 L218 134 M394 88 L382 134 M428 88 L440 134 M172 88 L160 134" stroke="#2E4764" stroke-width="5"/>
    <circle cx="300" cy="111" r="8" fill="#C8B089" stroke="#2E4764" stroke-width="2"/>
    <path d="M192 156 Q236 174 258 154 M408 156 Q364 174 342 154" stroke="#2E4764" stroke-width="3" fill="none"/>
    <path d="M300 134 L300 242" stroke="#2E4764" stroke-width="3"/>
    <path d="M300 242 Q292 252 286 238" stroke="#C8B089" stroke-width="2" fill="none"/>
    <path d="M196 170 Q238 198 266 166" stroke="#C8B089" stroke-width="2" stroke-dasharray="5 5" fill="none"/>
    <path d="M404 170 Q362 198 334 166" stroke="#C8B089" stroke-width="2" stroke-dasharray="5 5" fill="none"/>
    <path d="M208 150 L222 510 M234 154 L244 512 M392 150 L378 510 M366 154 L356 512" stroke="#93AECB" stroke-width="7" opacity=".20" stroke-linecap="round"/>
    <path d="M212 500 Q252 514 286 506 M388 500 Q348 514 314 506" stroke="#C8B089" stroke-width="2.5" stroke-dasharray="6 5" fill="none"/>
    <path d="M230 196 L270 196 L270 226 L250 238 L230 226 Z" fill="#456485" stroke="#2E4764" stroke-width="2" opacity=".7"/>
  </g>`, '');

/* ---------- Cream sweater ---------- */
art['cream-sweater'] = wrap(`
  <defs>
    <linearGradient id="knit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4EAD9"/><stop offset=".55" stop-color="#E7D8C2"/><stop offset="1" stop-color="#D6C4A9"/></linearGradient>
    <pattern id="rib" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M2 0 V18 M9 0 V18 M16 0 V18" stroke="#CDB99C" stroke-width="2" opacity=".45"/></pattern>
  </defs>
  <ellipse cx="300" cy="534" rx="162" ry="16" fill="#2B2118" opacity=".12"/>
  <g filter="url(#shadow)">
    <path d="M218 112 Q258 96 300 96 Q342 96 382 112 L478 190 Q492 226 462 262 L410 300 L370 256 L374 494 Q300 512 226 494 L230 256 L190 300 L138 262 Q108 226 122 190 Z" fill="url(#knit)"/>
    <path d="M238 112 Q300 156 362 112 L350 100 Q300 124 250 100 Z" fill="#D9C7AD"/>
    <path d="M240 116 Q300 150 360 116" stroke="#C8B497" stroke-width="5" fill="none"/>
    <rect x="226" y="454" width="148" height="42" rx="8" fill="url(#rib)" opacity=".8"/>
    <path d="M230 454 H370" stroke="#C7B294" stroke-width="3"/>
    <rect x="132" y="246" width="62" height="30" rx="8" transform="rotate(-34 163 261)" fill="url(#rib)" opacity=".7"/>
    <rect x="406" y="246" width="62" height="30" rx="8" transform="rotate(34 437 261)" fill="url(#rib)" opacity=".7"/>
    <rect x="236" y="150" width="128" height="298" fill="url(#rib)" opacity=".28"/>
    <path d="M262 172 Q252 310 258 444 M300 166 V444 M338 172 Q348 310 342 444" stroke="#C9B698" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/>
  </g>`, '');

/* ---------- Black blazer ---------- */
art['black-blazer'] = wrap(`
  <defs>
    <linearGradient id="suit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#303030"/><stop offset=".5" stop-color="#1B1B1B"/><stop offset="1" stop-color="#101010"/></linearGradient>
    <linearGradient id="lapel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3D3D3D"/><stop offset="1" stop-color="#222222"/></linearGradient>
  </defs>
  <ellipse cx="300" cy="536" rx="160" ry="16" fill="#2B2118" opacity=".14"/>
  <g filter="url(#shadow)">
    <path d="M214 96 L262 82 L300 130 L338 82 L386 96 L470 190 L448 472 L386 488 L372 278 L380 508 Q300 524 220 508 L228 278 L214 488 L152 472 L130 190 Z" fill="url(#suit)"/>
    <path d="M262 82 L300 130 L260 300 L238 196 Z" fill="url(#lapel)"/>
    <path d="M338 82 L300 130 L340 300 L362 196 Z" fill="url(#lapel)"/>
    <path d="M300 130 L284 300 L300 508 L316 300 Z" fill="#161616"/>
    <circle cx="274" cy="326" r="6" fill="#0B0B0B" stroke="#4C4C4C" stroke-width="2"/>
    <circle cx="274" cy="376" r="6" fill="#0B0B0B" stroke="#4C4C4C" stroke-width="2"/>
    <path d="M228 430 L282 430" stroke="#424242" stroke-width="5" stroke-linecap="round"/>
    <path d="M318 430 L372 430" stroke="#424242" stroke-width="5" stroke-linecap="round"/>
    <path d="M318 198 L318 238" stroke="#4B4B4B" stroke-width="3" stroke-linecap="round"/>
    <path d="M168 448 L208 442 M432 448 L392 442" stroke="#454545" stroke-width="3" stroke-linecap="round"/>
  </g>`, '');

/* ---------- Beige trench ---------- */
art['beige-trench'] = wrap(`
  <defs>
    <linearGradient id="trench" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E0CBA9"/><stop offset=".55" stop-color="#CDB28B"/><stop offset="1" stop-color="#B89B72"/></linearGradient>
    <linearGradient id="belt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B89A70"/><stop offset="1" stop-color="#9F825B"/></linearGradient>
  </defs>
  <ellipse cx="300" cy="544" rx="168" ry="16" fill="#2B2118" opacity=".14"/>
  <g filter="url(#shadow)">
    <path d="M216 98 L260 80 L300 124 L340 80 L384 98 L474 188 Q488 238 462 312 L420 490 L382 500 L370 276 L386 520 Q300 540 214 520 L230 276 L218 500 L180 490 L138 312 Q112 238 126 188 Z" fill="url(#trench)"/>
    <path d="M260 80 L300 124 L252 300 L232 196 Z" fill="#D4BA95"/>
    <path d="M340 80 L300 124 L348 300 L368 196 Z" fill="#D4BA95"/>
    <path d="M300 124 L286 300 L300 524 L314 300 Z" fill="#BFA27A"/>
    <path d="M232 292 H368 V332 H232 Z" fill="url(#belt)" transform="rotate(-2 300 312)"/>
    <rect x="286" y="292" width="32" height="42" rx="5" fill="none" stroke="#7D6545" stroke-width="6" transform="rotate(-2 302 313)"/>
    <path d="M324 322 L346 418 L318 422 Z" fill="#A98C64"/>
    <circle cx="272" cy="206" r="6" fill="#8E7350"/><circle cx="272" cy="388" r="6" fill="#8E7350"/><circle cx="272" cy="440" r="6" fill="#8E7350"/>
    <path d="M330 180 L378 180 L386 240 L334 232 Z" fill="#D9C09C" opacity=".9"/>
    <path d="M340 188 L376 188" stroke="#B89B73" stroke-width="3" stroke-dasharray="5 4"/>
    <path d="M218 478 L222 500 M382 478 L378 500" stroke="#A88B63" stroke-width="3"/>
    <path d="M170 454 L208 458 M430 454 L392 458" stroke="#A98E67" stroke-width="4" stroke-linecap="round"/>
  </g>`, '');

/* ---------- White sneakers ---------- */
art['white-sneakers'] = wrap(`
  <defs>
    <linearGradient id="shoe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E3DFD8"/></linearGradient>
    <linearGradient id="sole" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBFAF7"/><stop offset="1" stop-color="#CFCAC2"/></linearGradient>
  </defs>
  <ellipse cx="300" cy="482" rx="202" ry="24" fill="#2B2118" opacity=".13"/>
  <g filter="url(#shadow)">
    <g transform="translate(-8 22) rotate(-6 210 350)">
      <path d="M98 334 Q112 258 170 250 Q208 246 238 286 L314 336 Q370 356 382 404 Q386 430 354 436 L130 436 Q96 428 98 390 Z" fill="url(#shoe)"/>
      <path d="M96 402 Q212 438 384 406 L380 442 Q372 468 338 468 L134 468 Q100 464 94 436 Z" fill="url(#sole)"/>
      <path d="M156 274 Q186 256 212 278 L270 330 L238 356 L146 318 Z" fill="#EAE6DF"/>
      <path d="M244 300 L280 324 M236 316 L272 340 M228 332 L264 356" stroke="#BDB7AD" stroke-width="6" stroke-linecap="round"/>
      <path d="M184 274 L160 300 M210 288 L184 318" stroke="#CFC9BF" stroke-width="7" stroke-linecap="round"/>
      <path d="M98 404 Q212 436 382 408" stroke="#C9C3B9" stroke-width="4" fill="none"/>
      <path d="M120 448 Q214 470 356 446" stroke="#C4BEB5" stroke-width="3" stroke-dasharray="9 7" fill="none" opacity=".8"/>
    </g>
    <g transform="translate(18 -4) rotate(9 400 310)">
      <path d="M502 334 Q488 258 430 250 Q392 246 362 286 L286 336 Q230 356 218 404 Q214 430 246 436 L470 436 Q504 428 502 390 Z" fill="url(#shoe)"/>
      <path d="M504 402 Q388 438 216 406 L220 442 Q228 468 262 468 L466 468 Q500 464 506 436 Z" fill="url(#sole)"/>
      <path d="M444 274 Q414 256 388 278 L330 330 L362 356 L454 318 Z" fill="#EAE6DF"/>
      <path d="M356 300 L320 324 M364 316 L328 340 M372 332 L336 356" stroke="#BDB7AD" stroke-width="6" stroke-linecap="round"/>
      <path d="M416 274 L440 300 M390 288 L416 318" stroke="#CFC9BF" stroke-width="7" stroke-linecap="round"/>
      <path d="M502 404 Q388 436 218 408" stroke="#C9C3B9" stroke-width="4" fill="none"/>
      <path d="M480 448 Q386 470 244 446" stroke="#C4BEB5" stroke-width="3" stroke-dasharray="9 7" fill="none" opacity=".8"/>
    </g>
  </g>`, '');

/* ---------- Tan tote ---------- */
art['tan-tote'] = wrap(`
  <defs>
    <linearGradient id="leather" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D2A46E"/><stop offset=".55" stop-color="#B98553"/><stop offset="1" stop-color="#996A3E"/></linearGradient>
    <linearGradient id="leatherDark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9A6B40"/><stop offset="1" stop-color="#7D552F"/></linearGradient>
  </defs>
  <ellipse cx="300" cy="514" rx="150" ry="18" fill="#2B2118" opacity=".16"/>
  <g filter="url(#shadow)">
    <path d="M236 194 Q236 66 300 66 Q364 66 364 194" stroke="url(#leatherDark)" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M250 194 Q250 82 300 82 Q350 82 350 194" stroke="#C99B66" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
    <path d="M168 186 L432 186 L466 480 Q466 502 442 504 L158 504 Q134 502 134 480 Z" fill="url(#leather)"/>
    <path d="M168 186 L432 186 L436 224 L164 224 Z" fill="#C59662"/>
    <path d="M172 190 L170 500 M428 190 L430 500" stroke="#E2BC8C" stroke-width="3" stroke-dasharray="8 7" opacity=".7"/>
    <circle cx="184" cy="206" r="6" fill="#7D552F"/><circle cx="416" cy="206" r="6" fill="#7D552F"/>
    <path d="M266 186 L266 142 Q266 126 282 126 L318 126 Q334 126 334 142 L334 186" fill="#A87749"/>
    <rect x="274" y="228" width="52" height="34" rx="6" fill="#A87749" stroke="#7D552F" stroke-width="3"/>
    <circle cx="300" cy="245" r="5" fill="#E7C08E"/>
    <path d="M184 252 Q180 380 190 482" stroke="#E8C495" stroke-width="8" opacity=".20" stroke-linecap="round"/>
    <path d="M146 480 Q300 498 454 480" stroke="#7D552F" stroke-width="2.5" opacity=".7" fill="none"/>
  </g>`, '');

/* ---------- Olive cargo trousers ---------- */
art['olive-cargo'] = wrap(`
  <defs>
    <linearGradient id="olive" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#858C64"/><stop offset=".55" stop-color="#666D4C"/><stop offset="1" stop-color="#4E5539"/></linearGradient>
  </defs>
  <ellipse cx="300" cy="544" rx="150" ry="15" fill="#2B2118" opacity=".13"/>
  <g filter="url(#shadow)">
    <path d="M190 84 L410 84 L430 200 L412 522 Q368 536 316 526 L300 270 L284 526 Q232 536 188 522 L170 200 Z" fill="url(#olive)"/>
    <rect x="184" y="84" width="232" height="44" rx="6" fill="#5E6545"/>
    <path d="M184 128 H416" stroke="#3E4530" stroke-width="3"/>
    <path d="M202 84 L216 128 M398 84 L384 128 M182 84 L170 128 M418 84 L430 128" stroke="#3E4530" stroke-width="5"/>
    <circle cx="300" cy="106" r="7" fill="#B3A17F" stroke="#3E4530" stroke-width="2"/>
    <path d="M300 128 V256" stroke="#3E4530" stroke-width="3"/>
    <path d="M196 148 Q240 176 272 150 Q286 172 300 150 Q314 172 328 150 Q360 176 404 148" stroke="#3E4530" stroke-width="3" fill="none"/>
    <path d="M188 196 L184 486 M412 196 L416 486" stroke="#9BA27A" stroke-width="5" opacity=".28" stroke-linecap="round"/>
    <path d="M180 276 L236 276 L236 370 L178 370 Z" fill="#737A57" stroke="#454C35" stroke-width="3"/>
    <path d="M176 294 L238 294 M172 352 L238 352" stroke="#454C35" stroke-width="3"/>
    <path d="M364 276 L420 276 L422 370 L364 370 Z" fill="#737A57" stroke="#454C35" stroke-width="3"/>
    <path d="M362 294 L424 294 M362 352 L426 352" stroke="#454C35" stroke-width="3"/>
    <path d="M210 504 L284 512 M390 504 L316 512" stroke="#454C35" stroke-width="3"/>
  </g>`, '');

/* ---------- Striped long-sleeve shirt ---------- */
art['striped-shirt'] = wrap(`
  <defs>
    <linearGradient id="navy" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3F5478"/><stop offset="1" stop-color="#253652"/></linearGradient>
    <pattern id="stripes" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(0)">
      <rect width="40" height="40" fill="#2D4162"/>
      <rect x="0" y="10" width="40" height="15" fill="#F1EEE7"/>
    </pattern>
  </defs>
  <ellipse cx="300" cy="532" rx="155" ry="15" fill="#2B2118" opacity=".12"/>
  <g filter="url(#shadow)">
    <path d="M212 104 Q256 88 300 88 Q344 88 388 104 L482 214 Q492 250 462 284 L414 318 L374 276 L376 500 Q300 516 224 500 L226 276 L186 318 L138 284 Q108 250 118 214 Z" fill="url(#stripes)"/>
    <path d="M212 104 Q256 88 300 88 Q344 88 388 104 L482 214 Q492 250 462 284 L414 318 L374 276 L376 500 Q300 516 224 500 L226 276 L186 318 L138 284 Q108 250 118 214 Z" fill="url(#navy)" opacity=".35"/>
    <path d="M252 102 Q300 158 348 102 L336 90 Q300 128 264 90 Z" fill="#253652"/>
    <path d="M254 104 Q300 148 346 104" stroke="#F1EEE7" stroke-width="4" fill="none"/>
    <path d="M292 124 L300 140 L308 124 L308 504 L292 504 Z" fill="#2D4162"/>
    <circle cx="300" cy="192" r="5" fill="#D7D0C3"/><circle cx="300" cy="252" r="5" fill="#D7D0C3"/><circle cx="300" cy="312" r="5" fill="#D7D0C3"/><circle cx="300" cy="372" r="5" fill="#D7D0C3"/><circle cx="300" cy="432" r="5" fill="#D7D0C3"/><circle cx="300" cy="486" r="5" fill="#D7D0C3"/>
    <path d="M138 284 L186 318 M462 284 L414 318" stroke="#1C2B43" stroke-width="4"/>
    <path d="M216 110 L132 214 L184 254 L230 188 Z" fill="#FFFFFF" opacity=".07"/>
    <path d="M384 110 L468 214 L416 254 L370 188 Z" fill="#FFFFFF" opacity=".05"/>
    <path d="M232 486 Q300 500 368 486" stroke="#1C2B43" stroke-width="3" stroke-dasharray="2 7" fill="none" stroke-linecap="round"/>
  </g>`, '');

for (const [name, svg] of Object.entries(art)) {
  await sharp(Buffer.from(svg)).resize(600, 600).png({ quality: 92 }).toFile(path.join(DEMO, `${name}.png`));
}

/* ---------- Brand icons ---------- */
const mascotInner = (bg = true) => `
  ${bg ? '<rect width="1024" height="1024" fill="#111111"/><circle cx="512" cy="512" r="430" fill="#1B1A20"/>' : ''}
  <g transform="translate(212 188) scale(3)">
    <defs>
      <radialGradient id="body" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#E7DDFB"/><stop offset=".55" stop-color="#C3B2EE"/><stop offset="1" stop-color="#9D86D8"/></radialGradient>
    </defs>
    <ellipse cx="100" cy="180" rx="58" ry="8" fill="#000" opacity="${bg ? '.35' : '.12'}"/>
    <path d="M44 112 Q22 106 26 88" stroke="#B9A7E8" stroke-width="11" stroke-linecap="round" fill="none"/>
    <path d="M156 112 Q178 106 174 88" stroke="#B9A7E8" stroke-width="11" stroke-linecap="round" fill="none"/>
    <circle cx="66" cy="128" r="30" fill="url(#body)"/><circle cx="134" cy="128" r="30" fill="url(#body)"/>
    <circle cx="100" cy="108" r="55" fill="url(#body)"/>
    <rect x="58" y="122" width="84" height="34" rx="17" fill="url(#body)"/>
    <ellipse cx="112" cy="50" rx="33" ry="13" transform="rotate(-10 112 50)" fill="#2B2638"/>
    <path d="M104 40 Q102 28 110 24" stroke="#2B2638" stroke-width="5" stroke-linecap="round" fill="none"/>
    <circle cx="82" cy="106" r="5.5" fill="#221D30"/><circle cx="118" cy="106" r="5.5" fill="#221D30"/>
    <circle cx="80.2" cy="104" r="1.6" fill="#fff"/><circle cx="116.2" cy="104" r="1.6" fill="#fff"/>
    <path d="M91 120 Q100 129 109 120" stroke="#221D30" stroke-width="3.4" stroke-linecap="round" fill="none"/>
    <ellipse cx="70" cy="122" rx="6" ry="3.6" fill="#E7A8CF" opacity=".65"/><ellipse cx="130" cy="122" rx="6" ry="3.6" fill="#E7A8CF" opacity=".65"/>
    <path d="M44 64 Q48 56 56 56 M152 54 Q160 52 164 60" stroke="#B9A7E8" stroke-width="3" stroke-linecap="round" fill="none" opacity="${bg ? '.9' : '.6'}"/>
  </g>`;

await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">${mascotInner(true)}</svg>`)).png().toFile(path.join(OUT, 'icon.png'));
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">${mascotInner(false)}</svg>`)).png().toFile(path.join(OUT, 'android-icon-foreground.png'));
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="#111111"/></svg>`)).png().toFile(path.join(OUT, 'android-icon-background.png'));
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">${mascotInner(false)}</svg>`)).png().toFile(path.join(OUT, 'splash-icon.png'));
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">${mascotInner(false)}</svg>`)).resize(96, 96).png().toFile(path.join(OUT, 'favicon.png'));
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">${mascotInner(false)}</svg>`)).resize(512, 512).png().toFile(path.join(OUT, 'brand', 'mascot.png'));

console.log('Generated', Object.keys(art).length, 'demo garments and brand icons.');
