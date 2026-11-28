const Game = {
  create() { return { state:'playing', health:3, time:0, laserTimer:2, player:{x:0,y:0,z:0}, robot:{x:0,y:0,z:10,health:5}, mace:{active:false,returning:false,x:0,y:0,z:0}, lasers:[],events:[] }; },
  hitRobot(g) { if(g.state !== 'playing') return; g.robot.health--; g.events.push('robotHit'); g.flash=0.3; if(g.robot.health<=0) g.state='won'; },
  throwMace(g) { if (g.state !== 'playing' || g.mace.active) return; Object.assign(g.mace,{active:true,returning:false,x:g.player.x,y:g.player.y+1,z:g.player.z+0.5}); },
  update(g, dt, input) {
    if (g.state !== 'playing') return;
    dt=Math.min(dt,0.05); g.time+=dt;
    const p=g.player, m=g.mace;
    p.x=Math.max(-5,Math.min(5,p.x+((input.right?1:0)-(input.left?1:0))*5*dt));
    p.z=Math.max(-1,Math.min(8,p.z+((input.forward?1:0)-(input.back?1:0))*4*dt));
    p.y=Math.max(0,Math.min(3,p.y+((input.up?1:0)-(input.down?1:0))*3*dt));
    if(m.active){
      if(!m.returning){m.z+=12*dt;if(Math.abs(m.x-g.robot.x)<1 && Math.abs(m.y-(g.robot.y+1))<1.6 && m.z>=g.robot.z-0.7){Game.hitRobot(g);m.returning=true;} if(m.z>Math.min(12,p.z+7))m.returning=true;}
      else { const dx=p.x-m.x,dy=p.y+1-m.y,dz=p.z-m.z,dist=Math.hypot(dx,dy,dz); if(dist<0.55) m.active=false; else {const step=Math.min(dist,14*dt);m.x+=dx/dist*step;m.y+=dy/dist*step;m.z+=dz/dist*step;} }
    }
    g.laserTimer-=dt;
    if(g.laserTimer<=0){const dx=p.x-g.robot.x,dy=p.y+1.1-1.8,dz=p.z-g.robot.z,d=Math.hypot(dx,dy,dz);g.lasers.push({x:g.robot.x,y:1.8,z:g.robot.z,vx:dx/d*7,vy:dy/d*7,vz:dz/d*7});g.laserTimer=2;}
    for(const l of g.lasers){l.x+=l.vx*dt;l.y+=l.vy*dt;l.z+=l.vz*dt;if(!l.reflected && m.active && Math.hypot(l.x-m.x,l.y-m.y,l.z-m.z)<0.9){l.reflected=true;l.vx=0;l.vy=0;l.vz=9;g.flash=0.3;}else if(!l.reflected && Math.hypot(l.x-p.x,l.y-(p.y+1),l.z-p.z)<0.65){l.dead=true;g.health--;g.events.push('playerHit');g.flash=0.3;}else if(l.reflected && Math.abs(l.x-g.robot.x)<1 && l.z>=g.robot.z-.7){l.dead=true;Game.hitRobot(g);} if(l.z< -4||l.z>15)l.dead=true;}
    g.lasers=g.lasers.filter(l=>!l.dead);g.flash=Math.max(0,(g.flash||0)-dt);if(g.health<=0)g.state='lost';
  }
};
if (typeof module !== 'undefined') module.exports = Game;
