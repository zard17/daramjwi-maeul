const D = '#3B2A20';
const eye = (x, y, r = 2.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${D}" stroke="none"/>`;

export default {
  '치즈': `
    <polygon points="10,56 60,26 90,44" fill="#FFE08A"/>
    <polygon points="10,56 90,44 90,72 10,84" fill="#FFC857"/>
    <ellipse cx="30" cy="69" rx="7" ry="6" fill="#E8A030"/>
    <ellipse cx="56" cy="62" rx="5" ry="4.5" fill="#E8A030"/>
    <ellipse cx="74" cy="64" rx="6.5" ry="5.5" fill="#E8A030"/>
    <ellipse cx="50" cy="76" rx="3.5" ry="3" fill="#E8A030"/>
    <ellipse cx="58" cy="40" rx="6" ry="3" fill="#E8A030"/>`,

  '혀': `
    <circle cx="50" cy="44" r="35" fill="#FFD9B8"/>
    ${eye(36, 34, 3)}${eye(64, 34, 3)}
    <circle cx="26" cy="48" r="5" fill="#FFB088" stroke="none"/>
    <circle cx="74" cy="48" r="5" fill="#FFB088" stroke="none"/>
    <path d="M30 52 Q50 68 70 52 Z" fill="#7A2E2E"/>
    <path d="M39 57 V76 Q39 91 50 91 Q61 91 61 76 V57 Z" fill="#F4788A"/>
    <path d="M50 62 V78"/>`,

  '피자': `
    <path d="M22 36 Q50 22 78 36 L50 92 Z" fill="#FFC857"/>
    <path d="M12 28 Q50 6 88 28 L79 38 Q50 22 21 38 Z" fill="#E89A4F"/>
    <circle cx="41" cy="42" r="6.5" fill="#E8604C"/>
    <circle cx="61" cy="46" r="6.5" fill="#E8604C"/>
    <circle cx="50" cy="65" r="6" fill="#E8604C"/>
    <path d="M50 34 l5 2 M38 56 l4 -3 M60 60 l-4 -2 M50 80 l1 -4" stroke="#2F7D5B" stroke-width="3.5"/>`,

  '포크': `
    <g transform="rotate(18 50 50)">
    <path d="M31 8 H38 V32 H46.500 V8 H53.500 V32 H62 V8 H69 V36 Q69 51 55 54 V86 Q55 92 50 92 Q45 92 45 86 V54 Q31 51 31 36 Z" fill="#DCE3E9"/>
    <path d="M45 62 H55" />
    </g>`,

  '티셔츠': `
    <path d="M34 16 L10 30 L20 48 L31 42 V86 H69 V42 L80 48 L90 30 L66 16 Q50 30 34 16 Z" fill="#7CC4E8"/>
    <path d="M31 58 H69 M31 70 H69" stroke="#FFF6E5" stroke-width="5" stroke-linecap="butt"/>
    <path d="M31 42 V86 H69 V42"/>`,

  '새': `
    <polygon points="28,54 8,42 12,62" fill="#F2A93B"/>
    <path d="M42 78 V90 M36 90 H46 M56 78 V90 M50 90 H60"/>
    <ellipse cx="46" cy="60" rx="26" ry="20" fill="#FFC857"/>
    <polygon points="80,32 94,38 80,44" fill="#F08A3C"/>
    <circle cx="67" cy="37" r="16" fill="#FFC857"/>
    <path d="M32 56 Q48 50 58 62 Q44 74 32 56 Z" fill="#F2A93B"/>
    ${eye(72, 33, 2.6)}`,

  '개': `
    <path d="M74 84 Q88 80 86 66" />
    <path d="M28 91 Q26 58 50 58 Q74 58 72 91 Z" fill="#F3C58D"/>
    <path d="M42 91 V78 M58 91 V78"/>
    <ellipse cx="25" cy="38" rx="9" ry="18" transform="rotate(14 25 38)" fill="#B9794A"/>
    <ellipse cx="75" cy="38" rx="9" ry="18" transform="rotate(-14 75 38)" fill="#B9794A"/>
    <circle cx="50" cy="36" r="25" fill="#F3C58D"/>
    <ellipse cx="62" cy="28" rx="9" ry="10" fill="#B9794A" stroke="none"/>
    <path d="M46 54 Q46 64 50 64 Q54 64 54 54 Z" fill="#F4788A"/>
    <ellipse cx="50" cy="47" rx="12" ry="9" fill="#FFFFFF"/>
    <ellipse cx="50" cy="42" rx="5" ry="3.5" fill="${D}" stroke="none"/>
    <path d="M50 45 V50"/>
    ${eye(39, 30, 2.8)}${eye(61, 30, 2.8)}
    <path d="M36 61 Q50 68 64 61" stroke="#E8604C" stroke-width="5"/>`,

  '배': `
    <path d="M50 10 V60"/>
    <polygon points="55,12 55,54 86,54" fill="#FFF6E5"/>
    <polygon points="45,24 45,54 22,54" fill="#E8604C"/>
    <path d="M10 60 H90 L78 80 H22 Z" fill="#B9794A"/>
    <path d="M16 67 H84" />
    <path d="M8 88 Q15 81 22 88 T36 88 T50 88 T64 88 T78 88 T92 88" stroke="#4AA3D0" stroke-width="4"/>`,

  '게': `
    <path d="M28 62 L12 60 L8 70 M29 70 L14 74 L12 84 M34 76 L24 84 L24 91"/>
    <path d="M72 62 L88 60 L92 70 M71 70 L86 74 L88 84 M66 76 L76 84 L76 91"/>
    <path d="M30 52 L20 40 M70 52 L80 40" stroke-width="5"/>
    <circle cx="19" cy="28" r="12" fill="#E8604C"/>
    <polygon points="19,30 12,13 26,13" fill="#FFFFFF"/>
    <circle cx="81" cy="28" r="12" fill="#E8604C"/>
    <polygon points="81,30 74,13 88,13" fill="#FFFFFF"/>
    <path d="M42 46 V34 M58 46 V34"/>
    <ellipse cx="50" cy="62" rx="26" ry="18" fill="#E8604C"/>
    <circle cx="42" cy="32" r="4" fill="#FFFFFF"/><circle cx="58" cy="32" r="4" fill="#FFFFFF"/>
    ${eye(42, 32, 1.8)}${eye(58, 32, 1.8)}
    <path d="M43 66 Q50 71 57 66"/>`,

  '해': `
    ${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<polygon points="50,7 43,21 57,21" transform="rotate(${a} 50 50)" fill="#FFB088"/>`).join('')}
    <circle cx="50" cy="50" r="24" fill="#FFC857"/>
    ${eye(42, 46, 2.5)}${eye(58, 46, 2.5)}
    <circle cx="37" cy="54" r="3.5" fill="#FFB088" stroke="none"/><circle cx="63" cy="54" r="3.5" fill="#FFB088" stroke="none"/>
    <path d="M43 55 Q50 62 57 55"/>`,

  '고래': `
    <path d="M36 34 V24 M36 24 Q28 12 20 20 M36 24 Q44 12 52 20" stroke="#4AA3D0" stroke-width="4"/>
    <path d="M8 60 Q8 34 40 34 Q64 34 72 54 Q80 52 80 38 Q87 45 94 38 Q96 58 80 66 Q66 84 38 82 Q8 80 8 60 Z" fill="#7CC4E8"/>
    <path d="M10 68 Q36 76 62 70 Q50 82 38 82 Q16 82 10 68 Z" fill="#FFF6E5"/>
    <path d="M46 66 Q50 78 60 72 Z" fill="#4AA3D0"/>
    ${eye(24, 54, 2.8)}
    <path d="M12 62 Q18 66 24 63"/>`,

  '노래': `
    <path d="M12 52 Q10 22 38 22 Q66 22 64 52 Z" fill="#6B4A32"/>
    <circle cx="38" cy="58" r="27" fill="#FFD9B8"/>
    <path d="M13 50 Q24 34 40 36 Q54 36 63 50 Q60 28 38 28 Q16 28 13 50 Z" fill="#6B4A32"/>
    <path d="M22 54 Q27 49 32 54 M44 54 Q49 49 54 54"/>
    <circle cx="20" cy="64" r="4" fill="#FFB088" stroke="none"/><circle cx="56" cy="64" r="4" fill="#FFB088" stroke="none"/>
    <ellipse cx="38" cy="70" rx="8" ry="10" fill="#C0392B"/>
    <g fill="${D}">
      <ellipse cx="70" cy="32" rx="5.5" ry="4.2" transform="rotate(-20 70 32)"/>
      <ellipse cx="87" cy="28" rx="5.500" ry="4.2" transform="rotate(-20 87 28)"/>
      <path d="M74.500 31 V12 L91.500 8 V27" fill="none"/>
      <path d="M74.500 12 L91.500 8 V14 L74.500 18 Z"/>
      <ellipse cx="80" cy="66" rx="5.500" ry="4.2" transform="rotate(-20 80 66)"/>
      <path d="M84.500 65 V46 Q92 48 92 56" fill="none"/>
    </g>`,

  '매미': `
    <rect x="26" y="8" width="48" height="84" rx="4" fill="#C98F5F"/>
    <path d="M34 16 V28 M66 70 V84 M36 78 V86 M64 14 V22" stroke="#8A5A36"/>
    <path d="M40 34 L30 28 M60 34 L70 28 M39 42 L28 42 M61 42 L72 42"/>
    <ellipse cx="38" cy="58" rx="11" ry="27" transform="rotate(14 38 58)" fill="#E4F4FA"/>
    <ellipse cx="62" cy="58" rx="11" ry="27" transform="rotate(-14 62 58)" fill="#E4F4FA"/>
    <path d="M36 44 Q34 62 30 78 M64 44 Q66 62 70 78" stroke-width="2"/>
    <ellipse cx="50" cy="48" rx="11" ry="21" fill="#4E6B3A"/>
    <path d="M41 50 H59 M42 58 H58"/>
    <ellipse cx="50" cy="26" rx="15" ry="8" fill="#4E6B3A"/>
    <circle cx="36" cy="25" r="4.5" fill="#E8604C"/><circle cx="64" cy="25" r="4.5" fill="#E8604C"/>`,

  '세모': `<polygon points="50,12 90,84 10,84" fill="#E8604C"/>`,

  '네모': `<rect x="14" y="14" width="72" height="72" rx="2" fill="#7CC4E8"/>`,

  '가게': `
    <rect x="20" y="9" width="60" height="14" rx="3" fill="#B9794A"/>
    <rect x="15" y="40" width="70" height="50" fill="#FFF6E5"/>
    <rect x="57" y="56" width="19" height="34" fill="#4E9F6B"/>
    <circle cx="62" cy="74" r="1.800" fill="${D}" stroke="none"/>
    <rect x="23" y="50" width="26" height="16" fill="#7CC4E8"/>
    <circle cx="29" cy="73" r="4.5" fill="#E8604C"/><circle cx="37" cy="73" r="4.5" fill="#FFC857"/><circle cx="45" cy="73" r="4.5" fill="#E8604C"/>
    <rect x="22" y="76" width="29" height="13" fill="#B9794A"/>
    <polygon points="12,23 88,23 93,42 7,42" fill="#FFFFFF"/>
    <polygon points="12,23 24.700,23 21.300,42 7,42" fill="#E8604C"/>
    <polygon points="37.300,23 50,23 50,42 35.700,42" fill="#E8604C"/>
    <polygon points="62.700,23 75.300,23 78.700,42 64.300,42" fill="#E8604C"/>
    <polygon points="12,23 88,23 93,42 7,42"/>`,

  '토끼': `
    <ellipse cx="50" cy="80" rx="21" ry="12" fill="#FFFFFF"/>
    <ellipse cx="39" cy="24" rx="8" ry="18" transform="rotate(-8 39 24)" fill="#FFFFFF"/>
    <ellipse cx="61" cy="24" rx="8" ry="18" transform="rotate(8 61 24)" fill="#FFFFFF"/>
    <ellipse cx="39" cy="26" rx="3.500" ry="11" transform="rotate(-8 39 26)" fill="#F7A6B4" stroke="none"/>
    <ellipse cx="61" cy="26" rx="3.500" ry="11" transform="rotate(8 61 26)" fill="#F7A6B4" stroke="none"/>
    <circle cx="50" cy="54" r="23" fill="#FFFFFF"/>
    ${eye(40, 50, 2.8)}${eye(60, 50, 2.8)}
    <circle cx="33" cy="59" r="4" fill="#F7A6B4" stroke="none"/><circle cx="67" cy="59" r="4" fill="#F7A6B4" stroke="none"/>
    <path d="M47 57 H53 L50 60 Z" fill="#F4788A"/>
    <path d="M50 60 V64 M44 64 Q47 67 50 64 Q53 67 56 64"/>
    <rect x="47" y="65.500" width="6" height="5" fill="#FFFFFF" stroke-width="2"/>`,

  '아빠': `
    <path d="M10 92 V66 Q10 50 34 50 Q58 50 58 66 V92 Z" fill="#4E9F6B"/>
    <rect x="60" y="58" width="24" height="24" rx="8" fill="#FFC857"/>
    <circle cx="72" cy="46" r="12" fill="#FFD9B8"/>
    <path d="M60 44 Q62 32 72 32 Q82 32 84 44 Q76 38 60 44 Z" fill="#6B4A32"/>
    ${eye(68, 47, 1.8)}${eye(76, 47, 1.8)}
    <path d="M69 52 Q72 55 75 52"/>
    <path d="M30 68 Q52 88 82 76" stroke-width="13"/>
    <path d="M30 68 Q52 88 82 76" stroke="#4E9F6B" stroke-width="7"/>
    <circle cx="84" cy="75" r="5" fill="#FFD9B8"/>
    <circle cx="34" cy="30" r="18" fill="#FFD9B8"/>
    <path d="M16 28 Q14 10 34 10 Q54 10 52 28 Q44 18 30 20 Q20 20 16 28 Z" fill="#3B2A20"/>
    ${eye(28, 30, 2.2)}${eye(41, 30, 2.2)}
    <path d="M26 37 Q34 45 43 37"/>`,

  '오빠': `
    <path d="M18 92 V78 Q18 64 50 64 Q82 64 82 78 V92 Z" fill="#7CC4E8"/>
    <path d="M40 65 Q50 74 60 65"/>
    <circle cx="27" cy="46" r="5" fill="#FFD9B8"/><circle cx="73" cy="46" r="5" fill="#FFD9B8"/>
    <circle cx="50" cy="44" r="23" fill="#FFD9B8"/>
    <path d="M27 36 Q26 10 50 10 Q74 10 73 36 Z" fill="#E8604C"/>
    <path d="M27 36 H88 Q90 30 80 29 L73 30" fill="#E8604C"/>
    <circle cx="50" cy="11" r="2.500" fill="#FFC857"/>
    ${eye(41, 46, 2.6)}${eye(59, 46, 2.6)}
    <path d="M40 54 Q50 64 60 54 Z" fill="#FFFFFF"/>`,

  '뽀뽀': `
    <path d="M50 36 C28 22 38 4 50 16 C62 4 72 22 50 36 Z" fill="#E8604C"/>
    <circle cx="28" cy="66" r="21" fill="#FFD9B8"/>
    <path d="M8 62 Q6 42 28 42 Q46 42 48 58 Q36 50 22 52 Q12 54 8 62 Z" fill="#6B4A32"/>
    <path d="M22 64 Q26 68 30 64 M36 64 Q40 68 44 64"/>
    <circle cx="20" cy="73" r="3.500" fill="#FFB088" stroke="none"/>
    <circle cx="87" cy="46" r="6" fill="#3B2A20"/>
    <circle cx="72" cy="66" r="21" fill="#FFD9B8"/>
    <path d="M52 60 Q54 42 72 42 Q94 42 92 62 Q84 52 72 52 Q60 52 52 60 Z" fill="#3B2A20"/>
    <path d="M66 64 Q70 60 74 64 M80 64 Q84 60 88 64"/>
    <path d="M70 74 Q76 80 82 74"/>
    <circle cx="60" cy="72" r="4.500" fill="#F7A6B4" stroke="none"/>
    <ellipse cx="50" cy="72" rx="4.500" ry="3.500" fill="#E8604C"/>`,

  '까치': `
    <path d="M46 72 V88 M40 88 H50 M58 72 V88 M52 88 H62"/>
    <polygon points="32,48 4,72 9,82 38,62" fill="#2B2B33"/>
    <ellipse cx="50" cy="56" rx="24" ry="18" fill="#FFFFFF"/>
    <polygon points="80,29 95,35 80,41" fill="#3B2A20"/>
    <path d="M56 40 Q78 42 75 58 Q68 66 56 60 Z" fill="#2B2B33"/>
    <circle cx="68" cy="34" r="14" fill="#2B2B33"/>
    <path d="M26 50 Q44 36 62 50 Q46 64 26 50 Z" fill="#3A66B0"/>
    <circle cx="72" cy="31" r="2.600" fill="#FFFFFF" stroke="none"/>`,

  '코끼리': `
    <path d="M86 46 Q94 52 92 64"/>
    <rect x="40" y="62" width="14" height="28" rx="3" fill="#A9B8C6"/>
    <rect x="68" y="62" width="14" height="28" rx="3" fill="#A9B8C6"/>
    <rect x="32" y="30" width="56" height="42" rx="18" fill="#A9B8C6"/>
    <path d="M10 44 Q4 70 8 86 Q14 93 20 86 Q17 72 28 58 Z" fill="#A9B8C6"/>
    <circle cx="28" cy="40" r="21" fill="#A9B8C6"/>
    <path d="M22 58 Q26 70 16 70 Q20 64 16 58 Z" fill="#FFFFFF"/>
    <ellipse cx="42" cy="40" rx="12" ry="17" fill="#8799AB"/>
    ${eye(20, 36, 2.6)}
    <path d="M10 68 H16 M9 76 H15"  stroke-width="2"/>`,

  '뿌리': `
    <rect x="8" y="34" width="84" height="58" rx="8" fill="#D9A66B"/>
    <path d="M8 40 Q8 34 16 34 H84 Q92 34 92 40" stroke="#2F7D5B" stroke-width="4"/>
    <path d="M50 34 V14"  stroke="#2F7D5B" stroke-width="5"/>
    <path d="M50 22 Q36 22 34 10 Q48 8 50 22 Z" fill="#4E9F6B"/>
    <path d="M50 18 Q64 18 66 6 Q52 4 50 18 Z" fill="#4E9F6B"/>
    <g stroke-width="9">
      <path d="M50 34 V84 M50 46 Q36 50 24 68 M50 46 Q64 50 76 68 M50 62 Q42 68 36 84 M50 62 Q58 68 64 84 M32 58 Q22 56 16 50 M68 58 Q78 56 84 50"/>
    </g>
    <g stroke="#FFF6E5" stroke-width="4">
      <path d="M50 34 V84 M50 46 Q36 50 24 68 M50 46 Q64 50 76 68 M50 62 Q42 68 36 84 M50 62 Q58 68 64 84 M32 58 Q22 56 16 50 M68 58 Q78 56 84 50"/>
    </g>`,

  '찌개': `
    <path d="M32 26 Q26 20 32 14 Q38 8 32 4 M50 28 Q44 22 50 16 Q56 10 50 6 M68 26 Q62 20 68 14 Q74 8 68 4" stroke="#B8A99A"/>
    <rect x="4" y="46" width="14" height="9" rx="3" fill="#5A4334"/>
    <rect x="82" y="46" width="14" height="9" rx="3" fill="#5A4334"/>
    <path d="M12 46 H88 Q90 78 68 84 H32 Q10 78 12 46 Z" fill="#5A4334"/>
    <ellipse cx="50" cy="46" rx="38" ry="12" fill="#E8604C"/>
    <rect x="28" y="38" width="13" height="10" rx="1.500" fill="#FFFFFF"/>
    <rect x="56" y="42" width="13" height="10" rx="1.500" fill="#FFFFFF"/>
    <rect x="44" y="36" width="11" height="8" rx="1.500" fill="#FFFFFF"/>
    <path d="M22 46 l5 3 M72 40 l5 -2 M46 52 l5 1" stroke="#4E9F6B" stroke-width="4"/>
    <path d="M30 88 H70" stroke-width="5"/>`,

  '메뚜기': `
    <path d="M6 86 Q50 78 94 86" stroke="#4E9F6B" stroke-width="5"/>
    <path d="M82 38 Q78 20 60 14 M86 38 Q90 22 82 10" stroke-width="2.500"/>
    <path d="M62 66 L58 82 L52 82 M72 64 L75 82 L81 82"/>
    <path d="M10 62 Q30 40 72 46 Q84 58 74 68 Q40 76 10 62 Z" fill="#8FD07A"/>
    <path d="M14 60 Q38 50 70 54" />
    <path d="M70 46 Q64 56 72 68" />
    <circle cx="82" cy="50" r="12" fill="#8FD07A"/>
    ${eye(86, 46, 3.2)}
    <path d="M78 58 Q82 60 86 57"/>
    <path d="M28 24 L18 84 L10 84"/>
    <path d="M28 22 Q44 30 54 62 Q46 70 40 62 Q30 40 28 22 Z" fill="#4E9F6B"/>`,

  '베개': `
    <path d="M18 30 Q50 22 82 30 Q94 32 90 44 Q86 54 90 64 Q94 76 82 78 Q50 86 18 78 Q6 76 10 64 Q14 54 10 44 Q6 32 18 30 Z" fill="#FFFFFF"/>
    <path d="M30 28 Q26 54 30 80 M70 28 Q74 54 70 80" stroke="#7CC4E8" stroke-width="6" stroke-linecap="butt"/>
    <path d="M18 30 Q50 22 82 30 Q94 32 90 44 Q86 54 90 64 Q94 76 82 78 Q50 86 18 78 Q6 76 10 64 Q14 54 10 44 Q6 32 18 30 Z"/>
    <ellipse cx="50" cy="54" rx="13" ry="9" fill="#EAF4FA" stroke="none"/>
    <path d="M38 50 Q42 46 46 48 M62 58 Q58 62 54 60" stroke-width="2.500"/>
    <path d="M14 36 l6 4 M86 36 l-6 4 M14 72 l6 -4 M86 72 l-6 -4" stroke-width="2.500"/>`,

  '무지개': `
    <g stroke-linecap="butt">
      <path d="M25 72 A25 25 0 0 1 75 72" stroke-width="33"/>
      <path d="M14 72 A36 36 0 0 1 86 72" stroke="#E8604C" stroke-width="5.500"/>
      <path d="M19.500 72 A30.500 30.500 0 0 1 80.500 72" stroke="#F5A040" stroke-width="5.500"/>
      <path d="M25 72 A25 25 0 0 1 75 72" stroke="#FFD95A" stroke-width="5.500"/>
      <path d="M30.500 72 A19.500 19.500 0 0 1 69.500 72" stroke="#4E9F6B" stroke-width="5.500"/>
      <path d="M36 72 A14 14 0 0 1 64 72" stroke="#5AA8E0" stroke-width="5.500"/>
    </g>
    <path d="M8 84 Q4 74 14 72 Q16 62 26 66 Q36 60 40 72 Q48 76 42 84 Z" fill="#FFFFFF"/>
    <path d="M58 84 Q52 76 60 72 Q64 60 74 66 Q84 62 86 72 Q96 74 92 84 Z" fill="#FFFFFF"/>`,

  '지우개': `
    <path d="M6 84 Q11 76 16 84 T26 84 T36 84" stroke="#8A8A8A" stroke-width="3.500"/>
    <path d="M72 84 Q77 76 82 84 T92 84" stroke="#8A8A8A" stroke-width="3.500"/>
    <path d="M44 86 l4 2 M54 82 l4 3 M62 88 l4 -1" stroke="#F7A6B4" stroke-width="4"/>
    <g transform="rotate(-28 50 48)">
      <rect x="16" y="32" width="68" height="32" rx="7" fill="#F7A6B4"/>
      <path d="M40 32 H77 Q84 32 84 39 V57 Q84 64 77 64 H40 Z" fill="#7CC4E8"/>
      <path d="M50 32 V64" stroke="#FFF6E5" stroke-width="5" stroke-linecap="butt"/>
      <path d="M40 32 H77 Q84 32 84 39 V57 Q84 64 77 64 H40 Z"/>
    </g>`,

  '새우': `
    <path d="M78 36 Q94 30 90 12 M80 40 Q97 44 95 60" stroke="#E8604C" stroke-width="2.500"/>
    <polygon points="61,62.700 71.300,75 88,80 80,68 88,58" fill="#E8604C"/>
    <path d="M71.300 29 A30 30 0 1 0 71.300 75 L61 62.700 A14 14 0 1 1 61 41.300 L88 42 Z" fill="#FF9A76"/>
    <path d="M47.200 38.800 L41.700 23.800 M38.800 47.200 L23.800 41.700 M38.800 56.800 L23.800 62.300 M47.200 65.200 L41.700 80.200 M56.800 65.200 L62.300 80.200"/>
    <path d="M42 42 L47 47 M38 52 H45 M42 62 L47 57"/>
    ${eye(70, 36, 2.6)}`,

  '배추': `
    <path d="M50 8 Q38 6 34 16 Q22 18 24 30 Q14 42 22 56 Q20 76 32 90 H68 Q80 76 78 56 Q86 42 76 30 Q78 18 66 16 Q62 6 50 8 Z" fill="#7CC36A"/>
    <path d="M32 90 Q26 70 34 50 Q38 40 40 52 Q42 30 50 26 Q58 30 60 52 Q62 40 66 50 Q74 70 68 90 Z" fill="#FFF6E5"/>
    <path d="M50 88 V40 M40 88 Q38 72 38 60 M60 88 Q62 72 62 60"/>
    <path d="M34 26 Q38 22 42 26 M58 20 Q62 16 66 22" stroke="#2F7D5B"/>`,

  '그네': `
    <polygon points="14,12 22,12 14,90 6,90" fill="#B9794A"/>
    <polygon points="78,12 86,12 94,90 86,90" fill="#B9794A"/>
    <rect x="8" y="8" width="84" height="9" rx="3" fill="#B9794A"/>
    <path d="M38 17 L35 66 M62 17 L65 66" stroke-width="2.500"/>
    <rect x="29" y="64" width="42" height="8" rx="3" fill="#E8604C"/>
    <path d="M30 90 H70" stroke="#4E9F6B" stroke-width="4"/>`,
};
