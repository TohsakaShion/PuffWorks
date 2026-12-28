// All pictures in the sample film are original vector scenes.
// Every visual is generated locally without web assets or external fonts.
(() => {
  const wrap=(w,h,s)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'">'+s+'</svg>';
  const path=(d,fill,extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`;
  const line=(d,color,width=2,extra='')=>path(d,'none',`stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}`);
  const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const group=(x,y,s,art,rot=0)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${art}</g>`;
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const grad=(id,a,b,h=false)=>`<linearGradient id="${id}" x1="0" x2="${h?1:0}" y1="0" y2="${h?0:1}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const sky=(a,b,w=800,h=400)=>grad('sky',a,b)+box(0,0,w,h,'url(#sky)');
  const gull=(x,y,s=1,c='#fffce8',a=-10)=>group(x,y,s,line('M-14 -4 Q-3 -6 0 3 Q4 -5 16 -3',c,2.8),a);
  const birds=(x,y,c='#fffde9')=>gull(x,y,1.4,c)+gull(x+54,y-21,.83,c,8)+gull(x+98,y+7,1,c,17)+gull(x+21,y+41,.65,c,-4);
  const cloud=(x,y,s,col)=>group(x,y,s,path('M0 0 Q27 -8 42 -5 Q64 -52 98 -29 Q135 -107 191 -53 Q215 -66 235 -36 Q275 -43 303 -10 L361 0Z',col)+box(70,10,98,5,col,4)+box(173,10,31,5,col,4));
  const pine=(x,y,s,c)=>group(x,y,s,path('M0 0 L-4 -11 -27 -10 -14 -22 -23 -21 -8 -38 -18 -36 -5 -53 -11 -52 0 -84 13 -52 6 -54 21 -35 11 -37 25 -20 15 -22 32 -7 6 -11 5 0Z',c));
  const forest=(x,y,w,n,c,sz=1,rise=0)=>repeat(n,i=>pine(x+i*w/n,y+Math.sin(i*6.63)*6-i/n*rise,sz*(.37+.69*Math.abs(Math.sin(i*.729+18))),c));
  const glints=(x,y,n,c,w=240,h=100)=>repeat(n,i=>box(x+w*(.42*Math.sin(i*43.5)+.46),y+h*((i*139%99)/99),3+22*(.5+.5*Math.cos(i*.823)),i%4===0?3:1.6,c,3));
  const sail=(x,y,s=1)=>group(x,y,s,path('M-26 0 L20 0 12 7 -18 7Z','#264958')+path('M-1 -53 V-4 H-24Z','#fffbea')+path('M3 -42 V-4 H18Z','#ffd58e')+line('M1 -52V-1','#233b49',1.6));
  const lighthouse=(x,y,s)=>group(x,y,s,[
    path('M-33 0 L-19 -143 21 -143 36 0Z','#fff8dc'),path('M8 -142H21L36 0H9Z','#ddbb9c'),
    path('M-28 -44L-25 -74H28L31 -44Z M-22 -109L-20 -129H22L24 -109Z','#dc5336'),
    box(-29,-153,58,10,'#224653',1),box(-20,-183,41,30,'#173c4e'),box(-14,-180,11,21,'#ffd882'),box(2,-180,12,21,'#fff7cf'),
    line('M-27 -151V-163H28V-150 M-3 -198V-214','#193b44',3),dot(-3,-214,4,'#e05a31'),path('M-27 -183L-4 -205 27 -183Z','#ea5c35'),
    box(-11,-34,21,37,'#1a4556',6),box(-6,-100,11,19,'#1a4556',4),
    box(32,-45,64,47,'#ffebc9'),path('M25 -44L40 -69H85L101 -43Z','#e35738'),box(44,-31,13,17,'#335966'),box(73,-31,13,17,'#335966')
  ].join(''));
  function coast(){
    return wrap(2400,560,[
      sky('#2e91ab','#b8e7d5',2400,560),dot(1810,177,103,'#fff0b8'),
      cloud(860,300,.75,'#e2f4dc'),cloud(1220,253,1.24,'#eff3dc'),cloud(1940,163,1.6,'#fff5d9'),
      cloud(884,128,.62,'#d2efdf'),cloud(1380,114,.49,'#cdeee1'),
      path('M0 309L374 243 624 282 814 262 965 303 1070 280 1230 315 1328 298 1470 319 1655 258 1970 309V390H0Z','#77b2ac'),
      path('M0 302L596 311 830 295 1103 338 1300 329 1443 346 1564 307 1655 340 1905 305 2400 220V390H0Z','#448e94'),
      grad('sea','#40b8b5','#16768d'),box(0,345,2400,215,'url(#sea)'),
      glints(500,353,141,'#a5e8d3',1410,181),glints(1395,366,39,'#fff5bf',247,180),
      path('M1275 354L1341 337 1426 333 1453 318 1502 316 1572 327 1607 348 1637 354Z','#296d75'),
      sail(1179,429,1.55),sail(1301,389,.78),sail(847,487,1.16),
      birds(1058,198),birds(1636,141,'#365c66'),
      path('M1713 433L1764 347 1839 329 1941 281 2030 291 2057 320 2169 336 2340 270 2400 303V560H1430L1511 477Z','#1a5358'),
      path('M1774 341L1856 327 1947 287 2032 296 2063 324 2158 345 2094 398 1931 379 1863 416 1708 436Z','#508554'),
      lighthouse(1952,304,1.21),path('M1701 421L1785 342 1900 315 1981 300 2058 317 2160 350 2169 385 2019 353 1940 334 1837 366Z','#ecce7b'),
      path('M1693 447L1820 405 1887 424 2014 376 2097 408 2217 336 2400 300V560H1466Z','#23615c'),
      path('M1675 496Q1821 429 1914 486Q2059 534 2400 311V560H1470Z','#154650'),
      path('M1907 560Q1925 498 2011 455T2024 395Q1958 371 1956 318L1972 316Q1985 367 2072 387Q2156 423 2076 456Q1999 506 1998 560Z','#efbe6b'),
      forest(2130,417,306,13,'#113d42',2.4,85),forest(2219,480,211,9,'#0e323b',2.9,70),
      repeat(44,i=>dot(1650+(i*151%281),495+Math.sin(i*1.31)*47,3+i%4,i%3?'#ffb744':'#ff8562')),
      repeat(27,i=>dot(2120+(i*129%362),495+Math.sin(i*8.04)*56,4+i%5,i%3?'#ffd670':'#ef8860')),
      grad('shade','#08384ee8','#0e476e00',true),box(0,0,1095,560,'url(#shade)')
    ].join(''));
  }
  const palettes=[
    ['#f39662','#ffdb90','#fff3b3','#ca8070','#8a555e','#663c4c','#233745'],
    ['#80c9c6','#f8e5bb','#fff4b9','#73a59f','#538c7f','#2b7064','#16494b'],
    ['#2c446d','#a3b0e9','#fff4bf','#6877ae','#434e8d','#303765','#1e2b4c'],
    ['#e99891','#ffe4a7','#fff6b7','#bb8790','#916881','#694c69','#353d5e'],
    ['#40a5c3','#c8e8ce','#fff5c6','#3687aa','#277d97','#236379','#143e56'],
    ['#a4c3e4','#fff4e1','#fffff1','#88a4c4','#527aa5','#46618f','#2a4668']
  ];
  function stars(seed){
    return repeat(93,i=>dot((i*113+seed)%810,(i*137+seed)%205,.7+i%4*.44,'#fff9d9'));
  }
  function peak(x,y,s,c,b){
    return group(x,y,s,path('M-306 263 L-201 165 -183 164 -137 114 -119 122 -28 18 0 0 46 55 56 52 108 116 127 118 282 263Z',c)+path('M-112 114L-28 18 0 0 46 55 56 52 106 113 68 96 43 72 54 106 9 50 -15 93 -14 47 -61 92 -52 61Z',b));
  }
  function illustration(n){
    const index=n%9,id=[0,1,2,4,3,5,1,0,4, 2,3,5,0,1,4,2,5,3][n%18];
    const [a,b,c,d,e,f,g]=palettes[id], right=n>=9, colors=[];
    const sx=right?175:595;
    colors.push(sky(a,b),id===2?stars(35+n):cloud(39,117,.55,'#fff7e080')+cloud(499,100,.82,'#fffbe08a'),
      dot(sx,index===2?142:109,index===2?77:52,c),birds(260,68,id===2?'#fffaf3':f));
    if(index===0){
      colors.push(peak(145,117,1.1,d,c),peak(397,172,.6,d,c),path('M0 257L262 217 427 280 622 199 800 129V400H0Z',e),
        path('M0 319Q272 249 420 332T800 270V400H0Z',f),forest(0,377,805,44,g,1.16,-2),
        line('M-20 57 L820 225',g,5),line('M-20 66L820 234',g,2));
      const car=x=>group(x,61+.2*x,1,line('M0 0V32L-29 63 M-29 63H32L0 32',g,6)+box(-52,59,104,76,'#f5e5bd',16)+box(-52,98,104,38,'#e35632',11)+box(-46,66,92,36,g,7)+line('M-17 65V102M17 65V102',c,4)+line('M-45 115H45',c,3)+box(-18,-5,36,14,g,4));
      colors.push(car(236),car(498),forest(636,420,215,12,g,1.65,49));
    }else if(index===1){
      colors.push(path('M0 196Q118 92 420 207T800 148V400H0Z',d),path('M0 277Q244 122 515 193T800 249V400H0Z',e),
        path('M0 273Q248 354 592 235L800 230V400H0Z','#f9cf72'),path('M0 258Q257 213 577 348L800 322V400H0Z','#589469'),
        path('M0 337Q268 270 516 367T810 287V400H0Z',f));
      const mill=(x,y,s)=>group(x,y,s,
        path('M-47 2L-31 -119H32L48 2Z','#fff4db')+path('M17 2L10 -117H32L48 2Z','#e8aec0')+
        path('M-44 -118L-2 -167 42 -118Z','#b84a36')+box(-9,-34,18,35,g,6)+
        group(0,-116,1,repeat(4,i=>group(0,0,1,line('M0 0V-96',g,4)+path('M-3 -26L-18 -37 -24 -96H-3Z','#fff5dc'),i*90)),24)+dot(0,-116,8,'#dc693b'));
      colors.push(mill(527,235,.7),mill(304,260,1.03),repeat(83,i=>dot(i*157%809,337+i*179%67,2+i%5,i%3?'#ffe379':'#f69962')));
    }else if(index===2){
      colors.push(peak(83,127,1,d,c),peak(315,184,.77,d,c),peak(711,168,1,d,c),
        forest(0,355,875,40,f,1.3,28),path('M0 310 Q290 198 588 286T800 247V400H0Z',f),
        group(364,256,1,box(-103,-56,205,76,'#fae0be')+path('M-107 -56A107 107 0 0 1 107 -56Z',g)+line('M-100 -56H100','#8cb3c9',9)+
        group(-21,-142,1,box(-21,-96,42,121,'#57779c',6)+box(-28,-101,56,16,g,5)+box(-17,-95,11,87,'#9fc7cd'),42)+repeat(5,i=>box(-85+i*37,-37,18,27,i%2?e:'#ffbb64',4))),
        path('M0 330Q330 175 800 336V400H0Z',g),forest(26,389,327,20,g,1.2,36),forest(619,383,195,12,g,2,32));
    }else if(index===3){
      colors.push(peak(239,139,1,d,c),peak(47,137,1,e,c),box(0,233,800,200,d),glints(7,248,110,'#fff7dcaa',829,149),
        sail(224,298,1.36),sail(336,261,.62),path('M463 284L525 205 669 217 805 184V400H346Z',e),lighthouse(612,226,.9),
        path('M442 347L552 260 659 291 808 204V400H312Z',f),forest(733,303,86,8,g,1.4,48),
        path('M0 246L94 271 168 330 223 400H0Z',g),forest(8,331,96,9,g,1.45,-29));
    }else if(index===4){
      colors.push(peak(610,104,1,d,c),peak(247,109,.8,e,c),box(0,240,800,170,d),glints(0,249,82,'#fff9df88',788,163),
        repeat(7,i=>box(-2+i*139,235,12,171,g)),box(0,231,800,15,g),
        repeat(4,i=>group(99+141*i,175,1,box(0,0,137,53,'#f0e3bc',9)+box(0,30,137,22,'#dd5730',6)+repeat(6,j=>box(7+j*21,7,16,18,g,3))+line('M1 37H135',c,4))),
        path('M0 141L70 167 152 305 218 400H0Z M800 191L733 235 645 400H800Z',f),forest(6,337,136,11,g,1.33,-48),forest(705,340,110,12,g,1.74,55));
    }else if(index===5){
      colors.push(peak(510,81,1.26,d,c),peak(246,134,1,e,c),path('M0 220 Q350 145 800 232V400H0Z',c),
        forest(0,266,820,32,f,.63,17),path('M0 236Q395 329 810 230V400H0Z',c),group(336,270,1,
        box(-75,-74,152,86,'#ad5438')+path('M-103 -69L0 -140 108 -69Z',g)+line('M-102 -73L0 -144 108 -71','#fffef0',12)+box(-15,-39,29,54,g)+box(-59,-42,25,25,'#ffe38f')+box(31,-42,25,25,'#ffe38f')),
        path('M0 277Q291 208 800 332V400H0Z','#dbe6ed'),path('M0 316Q425 253 800 388V405H0Z',c),forest(0,394,206,14,g,2.2,42),forest(632,380,199,16,g,2.6,56));
    }else if(index===6){
      colors.push(path('M0 156Q200 241 335 197T810 172V400H0Z',d),path('M0 265Q376 281 530 188T820 215V400H0Z',e),
        path('M0 290Q149 149 461 304T822 268V400H0Z',f),path('M0 269L252 278C232 345 521 319 542 400H131C233 341 93 347 0 330Z','#e0e4a2'));
      const tree=(x,y,s)=>group(x,y,s,box(-7,-110,14,122,g)+dot(-11,-103,51,'#f7976b')+dot(26,-71,37,'#ba5344')+dot(8,-96,29,'#ec6840')+line('M0 -81V6M-1 -57L-25 -83',g,5));
      colors.push(tree(292,248,1.24),tree(394,271,.72),tree(671,317,1.7),repeat(130,i=>dot(i*148%819,335+i*139%77,2+i%4,i%3?'#ffe090':'#ef8c60')));
    }else if(index===7){
      colors.push(peak(273,109,1,d,c),peak(487,167,1.2,e,c),box(0,257,800,150,d),glints(15,268,118,'#ffe3a388',825,150),
        group(397,312,1.25,path('M-89 -190Q12 -109 87 -32L0 -39Z','#ffffeb')+path('M-94 -191L-146 -46H-98Z','#f4904d')+
          line('M-91 -190V-10',g,4)+path('M-169 -19H111L76 6H-141Z',g)+box(-87,-32,65,13,c)),
        path('M0 377C140 365 285 353 476 369S648 335 800 357V405H0Z',f),sail(613,280,.75));
    }else{
      colors.push(path('M0 239Q167 116 455 236T815 193V410H0Z',e),box(0,271,800,177,d),
        glints(0,278,112,'#afe6e0',833,151),path('M-3 314L105 278V121Q163 96 196 141V270L266 294 273 173Q355 80 411 183V254L449 296H518L542 208Q595 156 625 233L650 268 710 258 823 159V400H0Z',f),
        forest(88,142,113,13,g,.82,12),forest(283,163,120,13,g,.98,37),forest(535,222,100,12,g,.82,12),
        path('M0 344Q311 234 800 331V410H0Z',d),glints(218,319,73,c,573,94),sail(477,345,1.1));
    }
    return wrap(800,400,colors.join(''));
  }
  window.coverURI=i=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(i===-1?coast():illustration(i));
})();
