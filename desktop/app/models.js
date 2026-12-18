/* Original procedural geometry for the desktop/card edition. */
(()=>{'use strict';
const TAU=Math.PI*2,rand=(n)=>{let x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)},palette={green:[.12,.67,.27],gold:[1,.73,.20],red:[.95,.12,.14],snow:[.83,.9,1],wood:[.48,.24,.11]};
class Cloud{
 constructor(){this.a=[];this.count=0;this.rng=17}
 random(){this.rng=(Math.imul(this.rng,1664525)+1013904223)>>>0;return this.rng/4294967296}
 add(x,y,z,nx,ny,nz,c,kind=0,born=0,phase=0,ao=1){let d=Math.hypot(nx,ny,nz)||1;this.a.push(x,y,z,nx/d,ny/d,nz/d,...c,kind,born,phase,ao);this.count++}
 finish(){let data=new Float32Array(this.a);this.a=null;return {data,count:this.count}}
 sphere(cx,cy,cz,r,c,kind=2,n=350,born=0){for(let j=0;j<n;j++){let y=1-2*(j+.5)/n,a=j*2.399963,rho=Math.sqrt(1-y*y);this.add(cx+r*rho*Math.cos(a),cy+r*y,cz+r*rho*Math.sin(a),rho*Math.cos(a),y,rho*Math.sin(a),c,kind,born,j*.73)}}
 box(cx,cy,cz,w,h,d,c,n=2500,born=0){for(let i=0;i<n;i++){let f=i%6,u=this.random()-.5,v=this.random()-.5,x=u*w,y=(v+.5)*h,z=u*d,nx=0,ny=0,nz=0;if(f<2){x=u*w;z=(f?1:-1)*d/2;nz=f?1:-1}else if(f<4){x=(f===2?1:-1)*w/2;z=u*d;nx=f===2?1:-1}else{x=u*w;y=f===4?h:0;z=v*d;ny=f===4?1:-1}let ribbon=(Math.abs(x)<w*.075||Math.abs(z)<d*.075);this.add(cx+x,cy+y,cz+z,nx,ny,nz,ribbon?palette.gold:c,0,born,i*.13)}}
}
function sky(q,n=900){for(let i=0;i<n;i++){let x=(q.random()-.5)*7,y=(q.random()-.5)*5,z=2+q.random()*2;let c=.12+q.random()*.3;q.add(x,y,z,0,0,-1,[c*.8,c*.9,c],11,0,q.random()*TAU)}}
function pine(q,cx,base,cz,height,radius,detail=1,grow=false){
 for(let level=0;level<32;level++){let u=level/32,y=base+u*height,R=radius*Math.pow(1-u,1.05),nb=7+Math.floor(15*(1-u));for(let b=0;b<nb;b++){let a=b*TAU/nb+level*.83,L=R*(.9+.2*q.random());for(let j=0;j<Math.round(150*detail);j++){let s=Math.pow(q.random(),.65),rr=L*s,spread=(q.random()-.5)*(.025+.19*s)*(height/2.2),x=Math.cos(a)*rr-Math.sin(a)*spread,z=Math.sin(a)*rr+Math.cos(a)*spread,yy=y+.05*s-.18*s*s*(height/2.2)+(q.random()-.5)*.035;let flake=q.random(),snow=grow?((b*11+level*7)%4===0&&s>.55&&flake>.18):(flake<.035&&s>.6);if(snow)yy+=.012;let c=snow?palette.snow:[.08+q.random()*.11,.42+q.random()*.43,.16+q.random()*.16];let ny=.4+q.random()*.4;q.add(cx+x,yy,cz+z,snow?0:Math.cos(a),snow?1:ny,snow?0:Math.sin(a),c,snow?5:0,grow?.3+u*5:0,q.random()*TAU,snow?1:.42+.58*Math.pow(s,1.3))}}}
 for(let j=0;j<Math.round(14000*detail);j++){let u=q.random(),a=q.random()*TAU,r=radius*(1-u)*.72;q.add(cx+Math.cos(a)*r,base+height*u,cz+Math.sin(a)*r,Math.cos(a),.35,Math.sin(a),[.05,.40,.15],0,grow?.3+u*5:0,0,.45)}
 for(let j=0;j<Math.round(1200*detail);j++){let a=q.random()*TAU;q.add(cx+Math.cos(a)*radius*.085,base-.22+q.random()*.4,cz+Math.sin(a)*radius*.085,Math.cos(a),0,Math.sin(a),palette.wood,4)}
}
function star(q,cx,cy,cz,r,n=2400,born=0){for(let j=0;j<n;j++){let a=q.random()*TAU,d=Math.sqrt(q.random())*r,sector=(a/(TAU/5))%1,edge=r*(.44+.56*Math.abs(sector-.5)*2);if(d<edge)q.add(cx+Math.sin(a)*d,cy+Math.cos(a)*d,cz,0,0,-1,palette.gold,16,born,cx,cz)}}
function tree(){const q=new Cloud();
 // Screen-wide snowfall uses three depth cues and the same depth buffer as the tree.
 for(let i=0;i<1300;i++)q.add(q.random(),q.random(),q.random(),0,1,0,palette.snow,17,0,q.random()*TAU);
 pine(q,0,-.96,0,2.12,.86,2.15,true);
 for(let i=0;i<9000;i++){let u=i/8999,a=u*TAU*4,y=-.9+u*1.94,r=.88*Math.pow(1-u,1.05)+.035;let jitter=(q.random()-.5)*.025;q.add(Math.cos(a)*(r+jitter),y-.055*Math.abs(Math.sin(a*2.5)),Math.sin(a)*(r+jitter),Math.cos(a),.4,Math.sin(a),palette.gold,1,5.4+u*2,i*.7)}
 for(let i=0;i<48;i++){let u=(i+.5)/48,y=-.85+u*1.77,a=i*2.399963,r=.88*Math.pow(1-u,1.05);q.sphere(Math.cos(a)*r,y,Math.sin(a)*r,.052+.03*(1-u),i%3?palette.red:palette.gold,2,430,7.3+u*1.5)}
 for(let i=0;i<220;i++){let u=q.random(),a=i*2.399963,r=.90*Math.pow(1-u,1.05);q.sphere(Math.cos(a)*r,-.94+2.03*u,Math.sin(a)*r,.016,i%5===0?[.2,.5,1]:[1,.85,.52],3,32,8.3+q.random())}
 for(let i=0;i<6;i++){let a=i*TAU/6+.15;q.box(Math.cos(a)*.90,-1.19,Math.sin(a)*.9,.26,.23+(i%3)*.06,.26,[palette.red,[.10,.3,.9],palette.green,palette.gold][i%4],3000,9.1+i*.15)}
 star(q,0,1.25,0,.17,3000,10.3);
 for(let i=0;i<6500;i++){let a=q.random()*TAU,r=Math.sqrt(q.random())*1.48;q.add(Math.cos(a)*r,-1.2,Math.sin(a)*r,0,1,0,[.18,.22,.31],0,0,0,.5)}
 return q.finish()}
function cottage(q,cx,cz,w,h,d){q.box(cx,-.42,cz,w,h,d,[.60,.19,.15],6500);for(let j=0;j<12000;j++){let x=(q.random()-.5)*w*1.3,z=(q.random()-.5)*d*1.35,y=-.42+h+.21*(1-Math.abs(x)/(w*.65));q.add(cx+x,y,cz+z,x<0?-.65:.65,.76,0,palette.snow,5)}q.box(cx+w*.23,-.42+h+.11,cz+.02,.065,.18,.07,[.42,.19,.12],1300);for(let side of [-1,1])for(let j=0;j<800;j++){let x=cx+side*w*.24+(q.random()-.5)*w*.17,y=-.42+h*.53+(q.random()-.5)*h*.30;q.add(x,y,cz-d/2-.005,0,0,-1,[1,.72,.29],3,0,side*3)} }
function globe(){let q=new Cloud();sky(q);for(let i=0;i<24000;i++){let a=q.random()*TAU,u=q.random(),r=.82+.025*Math.cos(u*TAU);q.add(Math.cos(a)*r,-1.18+u*.47,Math.sin(a)*r,Math.cos(a),0,Math.sin(a),[.43+.08*Math.sin(a*18+u*12),.23,.12],4)}
 for(let i=0;i<10000;i++){let a=q.random()*TAU,r=Math.sqrt(q.random())*.84;q.add(Math.cos(a)*r,-.70,Math.sin(a)*r,0,1,0,palette.wood,4)}
 for(let i=0;i<30000;i++){let a=q.random()*TAU,r=Math.sqrt(q.random())*.70;q.add(Math.cos(a)*r,-.42,Math.sin(a)*r,0,1,0,palette.snow,5)}
 for(let i=0;i<16000;i++){let y=-.76+q.random()*.34,a=q.random()*TAU,r=Math.sqrt(Math.max(0,1-(y-.22)*(y-.22)))*.98;q.add(Math.cos(a)*r,y,Math.sin(a)*r,Math.cos(a),.35,Math.sin(a),palette.snow,5)}
 cottage(q,-.29,-.15,.40,.34,.32);cottage(q,.35,-.11,.29,.25,.27);pine(q,.02,-.40,.30,1.13,.28,.45);star(q,.02,.78,.30,.045,250);
 for(let j=0;j<3500;j++){let u=q.random(),a=j*2.399963,r=.29*(1-u);q.add(.02+Math.cos(a)*r,-.39+u*1.1,.30+Math.sin(a)*r,0,1,0,j%8?[1,.8,.3]:[1,.13,.14],3,0,j*.3)}
 for(let i=0;i<1000;i++){let a=i*TAU/1000;q.add(Math.cos(a)*.85,-.83,Math.sin(a)*.85,Math.cos(a),0,Math.sin(a),palette.gold,3,0,i*.1)}
 for(let i=0;i<560;i++){let a=q.random()*TAU,r=Math.sqrt(q.random())*.91;q.add(Math.cos(a)*r,q.random(),Math.sin(a)*r,0,1,0,palette.snow,9,0,q.random(),1)}return q.finish()}
function jelly(){let q=new Cloud();sky(q,3000);const centers=[[0,0,0,1],[-1.4,.6,.8,.27],[1.5,-.55,1,.32]];
 centers.forEach(([cx,cy,cz,size],g)=>{for(let i=0;i<(g?14000:100000);i++){let a=q.random()*Math.PI/2,phi=q.random()*TAU,r=.64*Math.sin(a),x=r*Math.cos(phi),z=r*Math.sin(phi),y=.52+.5*Math.cos(a);q.add(cx+x*size,cy+y*size,cz+z*size,Math.sin(a)*Math.cos(phi),Math.cos(a),Math.sin(a)*Math.sin(phi),[.3,.6,1],7,g,phi,a)}
 for(let k=0;k<(g?9:24);k++)for(let i=0;i<(g?200:1100);i++){let u=i/(g?199:1099),a=k*TAU/(g?9:24),r=k<6?.18:.56,x=r*Math.cos(a)+.08*u*Math.sin(u*9+k),z=r*Math.sin(a)+.1*u*Math.cos(u*8+k),y=.53-u*(1.8+.15*Math.sin(k));let thick=k<6?.05*(1-u):.008;let side=(q.random()-.5)*thick;q.add(cx+(x+side)*size,cy+y*size,cz+z*size,Math.cos(a),0,Math.sin(a),[.4,.8,1],8,g,k,u)} });return q.finish()}
function hue(h){let a=(n)=>.18+.82*Math.max(0,Math.min(1,Math.abs(((h*6+n)%6)-3)-1));return [a(0),a(4),a(2)]}
function fireworks(){let q=new Cloud();sky(q,2400);
 const line=(x,y,x2,y2,c)=>{let n=Math.ceil(Math.hypot(x2-x,y2-y)*160);for(let j=0;j<n;j++){let u=j/n;q.add(x+(x2-x)*u,y+(y2-y)*u,0,0,0,-1,c,0,0,j*.03)}};
 for(let side of [-1,1]){let x=side*1.65;line(x,-.78,x,-.30,[.35,.5,.7]);for(let k=1;k<15;k++){line(x,-.30,x+k*.105,-.78,[.17,.28,.45]);line(x,-.30,x-k*.105,-.78,[.17,.28,.45])}q.sphere(x,-.29,0,.018,[1,.35,.15],3,120)}line(-3.5,-.78,3.5,-.78,[.4,.55,.7]);
 for(let i=0;i<5000;i++){let x=(q.random()-.5)*6,y=-.79+q.random()*.17;q.add(x,y,.3,0,0,-1,[.24,.3,.40],11,0,i)}
 for(let i=0;i<15000;i++)q.add((q.random()-.5)*6,-.81-q.random()*.59,0,0,1,0,[.10,.14,.19],12,0,i*.7);
 for(let i=0;i<2400;i++){let y=1-2*(i+.5)/2400,r=Math.sqrt(1-y*y),a=i*2.399963;for(let trail=0;trail<4;trail++)q.add(r*Math.cos(a),y,r*Math.sin(a),0,1,0,[1,.76,.34],10,0,i+trail/8,rand(i))}
 for(let g=0;g<12;g++)for(let i=0;i<200;i++){let y=1-2*(i+.5)/200,a=i*2.399963,r=Math.sqrt(1-y*y);q.add(r*Math.cos(a),y,r*Math.sin(a),0,1,0,hue(g/12),14,.5+rand(g)*.9,g,rand(i))}
 for(let g=0;g<9;g++)for(let i=0;i<160;i++){let a=i*2.399963,y=1-2*(i+.5)/160,r=Math.sqrt(1-y*y);q.add(r*Math.cos(a),y,r*Math.sin(a),0,1,0,[1,.95,.80],15,1.8+(g%4)*.32,g,rand(i))}
 for(let i=0;i<500;i++)q.add(0,i/500,0,0,1,0,[1,.91,.65],13,0,i/500);return q.finish()}
globalThis.WinterModels={build:{tree,globe,jelly,fireworks},Cloud,palette,sources:{tree:tree.toString(),globe:globe.toString(),jelly:jelly.toString(),fireworks:fireworks.toString()}};
})();
