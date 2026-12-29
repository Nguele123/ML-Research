(() => {
  const canvas = document.getElementById('sphere');
  const ctx = canvas.getContext('2d');
  const toggle = document.getElementById('motion-toggle');
  if (!ctx) { toggle.hidden = true; return; }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches, raf = 0, last = 0, elapsed = 0, width = 0, height = 0;
  let mouseX = 0, mouseY = 0, smoothX = 0, smoothY = 0;

  // Generalized geographic coastlines (longitude, latitude); intentionally
  // simplified for a point-cloud globe rather than cartographic navigation.
  const coasts = [
    // North America
    [[-168,66],[-166,60],[-160,58],[-153,57],[-150,60],[-140,59],[-135,55],[-130,54],[-127,49],[-124,48],[-124,41],[-121,36],[-117,32],[-114,30],[-111,23],[-109,23],[-113,29],[-115,32],[-111,31],[-107,31],[-103,28],[-101,23],[-97,20],[-96,16],[-92,15],[-90,17],[-87,21],[-86,18],[-87,16],[-84,14],[-83,10],[-80,8],[-77,9],[-80,12],[-83,15],[-86,16],[-88,19],[-89,21],[-91,21],[-94,18],[-96,22],[-97,26],[-94,29],[-89,29],[-85,30],[-83,28],[-81,25],[-80,26],[-80,30],[-77,34],[-75,36],[-75,39],[-72,41],[-69,44],[-66,44],[-63,46],[-61,48],[-59,51],[-57,53],[-60,56],[-63,58],[-68,60],[-72,62],[-78,62],[-77,58],[-82,55],[-85,52],[-89,54],[-93,57],[-94,61],[-90,63],[-83,65],[-82,69],[-92,71],[-104,72],[-114,70],[-126,71],[-136,69],[-145,70],[-155,71],[-162,70],[-168,66]],
    // Greenland and Canadian Arctic
    [[-73,78],[-67,82],[-52,84],[-31,83],[-19,79],[-20,74],[-26,67],[-37,61],[-43,59],[-49,61],[-55,65],[-53,70],[-58,75],[-65,77]],
    [[-119,74],[-116,77],[-110,77],[-104,74],[-106,71],[-117,71]], [[-105,78],[-100,81],[-91,80],[-86,77],[-93,75]], [[-86,70],[-81,74],[-75,73],[-66,67],[-65,64],[-71,63],[-77,66]], [[-84,80],[-76,83],[-65,83],[-63,79],[-70,76],[-78,77]],
    [[-80,23],[-84,22],[-83,20],[-77,20],[-74,20],[-77,22]], [[-74,19],[-71,20],[-68,19],[-69,18],[-73,18]], [[-63,49],[-59,49],[-53,46],[-54,48],[-56,52],[-60,51]],
    // South America
    [[-79,9],[-75,12],[-71,12],[-67,10],[-61,10],[-60,8],[-55,6],[-52,4],[-50,0],[-47,-1],[-43,-3],[-38,-5],[-35,-7],[-35,-10],[-39,-15],[-40,-19],[-43,-23],[-48,-27],[-50,-30],[-54,-34],[-58,-35],[-62,-40],[-64,-43],[-66,-47],[-68,-52],[-72,-54],[-75,-50],[-74,-45],[-73,-40],[-72,-35],[-71,-29],[-70,-22],[-72,-17],[-76,-13],[-79,-8],[-81,-4],[-80,1],[-77,5]],
    [[-74,-53],[-67,-54],[-65,-55],[-69,-56],[-73,-55]],
    // Africa
    [[-17,36],[-10,36],[-6,35],[-1,36],[6,37],[11,35],[15,32],[20,32],[25,31],[32,31],[34,28],[36,22],[39,15],[43,12],[51,11],[50,7],[45,2],[42,-2],[40,-7],[40,-12],[36,-18],[35,-24],[32,-27],[28,-32],[21,-35],[17,-34],[15,-29],[14,-23],[12,-17],[12,-11],[9,-5],[9,0],[5,4],[0,5],[-5,5],[-9,5],[-13,8],[-17,13],[-17,19],[-16,24],[-12,29],[-10,33]],
    [[47,-13],[50,-16],[49,-22],[45,-26],[43,-24],[44,-19]],
    // Europe and Asia
    [[-10,36],[-10,43],[-5,48],[0,50],[3,51],[7,54],[9,55],[10,58],[5,58],[5,62],[9,65],[15,68],[19,70],[26,71],[32,70],[40,68],[45,67],[48,69],[54,69],[60,72],[69,73],[76,72],[80,73],[89,76],[100,78],[109,77],[115,74],[124,73],[132,71],[139,72],[146,73],[155,71],[164,69],[172,70],[180,68],[180,65],[173,64],[166,60],[163,57],[160,51],[157,51],[156,55],[152,58],[145,59],[140,54],[137,50],[136,45],[131,43],[130,39],[125,39],[124,35],[122,31],[120,26],[117,23],[113,22],[109,20],[108,15],[109,11],[105,8],[103,10],[101,8],[101,3],[104,1],[101,1],[98,7],[98,12],[94,17],[91,21],[88,21],[86,20],[82,16],[80,11],[77,8],[75,11],[73,18],[71,21],[68,23],[66,25],[63,25],[60,25],[57,24],[56,22],[54,18],[50,15],[45,13],[43,13],[43,18],[40,22],[36,28],[34,31],[36,35],[35,36],[32,36],[29,38],[26,40],[29,41],[34,42],[40,41],[42,45],[38,47],[33,46],[30,45],[32,43],[28,42],[26,38],[23,37],[22,39],[19,41],[18,45],[14,44],[16,41],[18,39],[15,38],[12,42],[10,44],[7,44],[4,43],[1,42],[-3,43],[-7,42],[-9,39]],
    // Far eastern Russia across the date line
    [[-180,68],[-171,67],[-169,64],[-174,62],[-180,65]],
    // British Isles, Iceland, Mediterranean islands, Sri Lanka and East Asian islands
    [[-8,50],[-5,50],[-1,51],[1,53],[-1,55],[-3,58],[-5,58],[-6,55],[-5,53]], [[-10,51],[-6,52],[-6,55],[-10,55]], [[-24,66],[-14,66],[-13,64],[-20,63],[-24,64]],
    [[12,38],[15,38],[16,37],[13,36]], [[8,43],[9,43],[9,39],[8,39]], [[79,9],[81,9],[82,6],[80,5],[79,7]],
    [[129,31],[131,34],[135,34],[137,36],[141,40],[141,43],[144,45],[145,43],[142,39],[140,35],[136,34],[132,33]], [[121,25],[122,23],[120,22],[120,24]],
    [[120,18],[122,18],[124,15],[123,13],[124,11],[126,9],[126,6],[122,6],[121,10],[120,14]], 
    // Indonesia and New Guinea
    [[95,5],[99,4],[104,-4],[106,-6],[104,-6],[99,-2],[96,2]], [[105,-6],[110,-6],[114,-8],[111,-9],[106,-7]], [[109,1],[113,6],[117,7],[119,3],[117,-3],[112,-4],[109,-1]], [[119,1],[121,2],[123,0],[121,-2],[123,-4],[121,-5],[119,-3]], [[130,-1],[139,-2],[145,-5],[152,-6],[151,-10],[145,-9],[141,-6],[136,-6],[131,-3]], [[116,-8],[126,-8],[128,-9],[121,-10],[116,-9]],
    // Australia
    [[113,-22],[114,-27],[115,-33],[119,-35],[124,-33],[130,-32],[134,-34],[139,-36],[145,-39],[149,-37],[152,-30],[153,-25],[151,-23],[147,-19],[145,-15],[143,-11],[141,-10],[139,-17],[136,-16],[135,-13],[132,-12],[129,-14],[126,-14],[123,-17],[120,-19],[116,-20]],
    [[144,-40],[148,-40],[148,-43],[146,-44],[144,-42]],
    // New Zealand
    [[172,-34],[175,-36],[178,-38],[177,-40],[175,-41],[173,-39]], [[166,-46],[169,-43],[173,-41],[175,-42],[172,-44],[169,-46],[167,-47]],
    // Antarctica with a generalized coastline
    [[-180,-78],[-168,-77],[-152,-79],[-140,-76],[-125,-74],[-113,-73],[-100,-72],[-86,-73],[-75,-71],[-67,-64],[-61,-68],[-62,-74],[-49,-77],[-34,-78],[-20,-73],[0,-71],[19,-70],[35,-69],[51,-67],[68,-67],[84,-65],[99,-66],[113,-66],[128,-67],[140,-67],[153,-70],[167,-72],[180,-78],[180,-90],[-180,-90]]
  ];
  function contains(lon, lat, poly) {
    let inside = false;
    for (let i=0,j=poly.length-1;i<poly.length;j=i++) {
      const [xi,yi]=poly[i], [xj,yj]=poly[j];
      if ((yi>lat)!==(yj>lat) && lon<(xj-xi)*(lat-yi)/(yj-yi)+xi) inside=!inside;
    }
    return inside;
  }
  const landAt = (lon,lat) => coasts.some(p=>contains(lon,lat,p));

  const N=10800, golden=Math.PI*(3-Math.sqrt(5));
  const points=[];
  for(let i=0;i<N;i++){
    const y=1-2*(i+.5)/N, r=Math.sqrt(1-y*y), a=i*golden;
    const x=r*Math.sin(a),z=r*Math.cos(a);
    const lon=Math.atan2(x,z)*180/Math.PI,lat=Math.asin(y)*180/Math.PI;
    const land=landAt(lon,lat);
    if(land || i%3===0) points.push({x,y:-y,z,land,tone:((i*173)%101)/100});
  }
  function resize(){
    const rect=canvas.getBoundingClientRect();width=rect.width;height=rect.height;
    const dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.max(1,Math.round(width*dpr));canvas.height=Math.max(1,Math.round(height*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);
    if(paused)draw(performance.now());
  }
  function draw(now){
    if(!paused){const dt=last?Math.min(now-last,50):0;elapsed+=dt;last=now;}
    ctx.clearRect(0,0,width,height);
    smoothX+=(mouseX-smoothX)*.035;smoothY+=(mouseY-smoothY)*.035;
    const yaw=elapsed*.000235-.18+smoothX*.35,pitch=.15+smoothY*.18;
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);
    const radius=Math.min(width,height)*.405, centerX=width/2,centerY=height*.48;

    // Subtle sphere horizon and orbit; the continental points stay luminous.
    ctx.strokeStyle='rgba(214,221,203,.20)';ctx.lineWidth=.8;
    ctx.beginPath();ctx.arc(centerX,centerY,radius,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle='rgba(214,221,203,.07)';ctx.setLineDash([2,8]);
    ctx.beginPath();ctx.arc(centerX,centerY,radius*1.11,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);

    // Orthographic projection: hide the far hemisphere for a readable world map.
    for(const p of points){
      const x=p.x*cy+p.z*sy,z=p.z*cy-p.x*sy;
      const y=p.y*cx-z*sx,depth=p.y*sx+z*cx;
      if(depth<0)continue;
      const f=.74+depth*.43;
      const alpha=p.land?(.42+depth*.55):(.055+depth*.15);
      ctx.fillStyle=p.land?(p.tone>.96?'rgba(211,229,179,'+alpha+')':'rgba(238,238,229,'+alpha+')'):'rgba(153,170,170,'+alpha+')';
      ctx.beginPath();ctx.arc(centerX+x*radius,centerY+y*radius,(p.land?1.06:.64)*f*Math.max(.75,Math.min(1.18,radius/177)),0,Math.PI*2);ctx.fill();
    }
    if(!paused)raf=requestAnimationFrame(draw);
  }
  function state(){toggle.textContent=paused?'Resume motion':'Pause motion';toggle.setAttribute('aria-pressed',String(paused));}
  function setPaused(value){paused=value;cancelAnimationFrame(raf);last=0;state();if(!paused)raf=requestAnimationFrame(draw);else draw(performance.now());}
  canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();mouseX=(e.clientX-r.left)/r.width*2-1;mouseY=(e.clientY-r.top)/r.height*2-1;});
  canvas.addEventListener('pointerleave',()=>{mouseX=mouseY=0;});
  toggle.addEventListener('click',()=>setPaused(!paused));
  reduced.addEventListener?.('change',e=>setPaused(e.matches));
  new ResizeObserver(resize).observe(canvas);resize();state();if(!paused)raf=requestAnimationFrame(draw);
  const links=[...document.querySelectorAll('.nav-link')],sections=links.map(a=>document.querySelector(a.getAttribute('href')));
  function updateNav(){let active=0;sections.forEach((section,i)=>{if(section.getBoundingClientRect().top<150)active=i;});links.forEach((link,i)=>link.classList.toggle('active',i===active));}
  window.addEventListener('scroll',updateNav,{passive:true});updateNav();
})();
