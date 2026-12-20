'use strict';
const navPaths=['<path d="M3 10 12 3l9 7v11h-6v-7H9v7H3Z"/>','<path d="M5 3v7m3-7v7M3 7h7m-4 3v11M17 3v18m0-18c5 2 5 9 0 10"/>','<path d="M7 4H4v17h16V4h-3M8 3h8v4H8Zm0 9h8m-8 5h8"/>','<path d="M20 15A8 8 0 0 1 9 4a8.5 8.5 0 1 0 11 11Z"/>','<circle cx="6" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>'];
navPaths.push('<path d="M12 20 4.5 12.6a4.5 4.5 0 0 1 6.4-6.4l1.1 1.1 1.1-1.1a4.5 4.5 0 0 1 6.4 6.4Z"/>');
const hairNavIcon='<path d="M4 20c3-1 4-3 4-7V9a4 4 0 0 1 8 0v5c0 3 1 5 4 6M8 11c3 0 5-1 7-4M12 14v6"/>';
const navBaseRender=render;
render=function(){navBaseRender();if(page===7)$('app').innerHTML=hairGuidePanel();if(page===8)$('app').innerHTML=platePanel();$('nav').innerHTML=[['היום','Today'],['מזונות','Foods'],['יומן','Journal'],['שינה','Sleep'],['עוד','More'],['בשבילי','For me'],['שיער','Hair']].map((x,slot)=>{const i=slot===6?7:slot;return '<button class="'+(page===i?'active':'')+'" onclick="go('+i+')" '+(page===i?'aria-current="page"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true">'+(i===7?hairNavIcon:navPaths[i])+'</svg>'+T(x[0],x[1])+'</button>';}).join('');};
render();
