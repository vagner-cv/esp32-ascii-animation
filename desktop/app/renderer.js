(()=>{'use strict';
const VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;layout(location=1) in vec3 normal;layout(location=2) in vec3 tint;layout(location=3) in vec4 meta;
uniform float time,aspect,distanceToCamera;uniform int scene;
out vec4 color;
vec3 hsv(float h){vec3 p=abs(fract(vec3(h)+vec3(0.,.6667,.3333))*6.-3.);return .15+.85*clamp(p-1.,0.,1.);}
void main(){vec3 p=pos,n=normal,c=tint;float k=meta.x,age=time-meta.y,emit=0.,gain=1.;float clock=mod(time,52.);bool hide=false;
 // Flakes stay in camera space; their depth still lets branches occlude distant snow.
 if(k==17.){float layer=pos.z;float x=2.*fract(pos.x+.018*sin(time*.35+meta.z)+time*(.003+.006*layer))-1.;float y=1.-2.*fract(pos.y+time*(.025+.085*layer));float z=distanceToCamera+2.6-4.8*layer;gl_Position=vec4(x*z,y*z,(30.1/29.9)*z-(6./29.9),z);gl_PointSize=mix(1.,1.3,layer);color=vec4(tint*(.28+.66*layer),1.);return;}
 if(scene==0 && clock<meta.y)hide=true;
 if(scene==0)gain=smoothstep(0.,.5,clock-meta.y);
 if(k==9.){float halfHeight=sqrt(max(0.,.98*.98-dot(p.xz,p.xz)));float top=.22+halfHeight,bottom=-.40;p.y=top-mod(meta.z*(top-bottom)+time*(.10+.10*fract(meta.z*31.)),top-bottom);p.x+=.012*sin(time+meta.z*30.);n=vec3(0,1,-1);}
 if(k==7. || k==8.){int group=int(meta.y+.5);vec3 center=group==1?vec3(-1.4,.6,.8):(group==2?vec3(1.5,-.55,1.):vec3(0));float size=group==1?.27:(group==2?.32:1.);p-=center;float pulse=1.+.08*sin(time*2.1+float(group));if(k==7.){p.xz*=pulse;p.y=.52*size+(p.y-.52*size)/pulse;}else{p.x+=.18*size*meta.w*sin(time*1.9-meta.w*8.+meta.z);p.z+=.12*size*meta.w*cos(time*1.7-meta.w*7.+meta.z);}p+=center;p.y+=.04*size*sin(time);c=hsv(.56+.1*sin(time*.2)+pos.y*.10+meta.z*.014);}
 float ft=mod(time,18.),fa=ft-3.5;
 if(k==10.){float trail=fract(meta.z)*8.,dt=max(0.,fa-trail*.075);float life=6.+meta.w*5.2;hide=fa<0.||fa>life;p=vec3(0,.5,0)+pos*(1.-exp(-dt*.95))*1.25;p.y-=.055*dt*dt;gain=clamp((life-fa)/3.8,0.,1.)*exp(-max(fa,0.)*.09)*(.35+.65*meta.w)*(1.-trail*.20);n=normalize(-pos+vec3(0,.3,-1));emit=.6;if(trail==0. && sin(time*6.+floor(meta.z))>.7)c=vec3(1.,.96,.85);}
 if(k==14. || k==15.){float dt=fa-meta.y;hide=dt<0.||dt>4.5;float a=meta.z*2.399963;float r=k==14.?.43:.88;vec3 center=vec3(cos(a)*r,.5+sin(a)*r*.8,0);p=center+pos*(1.-exp(-max(dt,0.)*1.7))*(k==14.?.13:.20);p.y-=.055*max(fa,0.)*max(fa,0.);gain=clamp((4.5-dt)/3.,0.,1.);emit=.75;n=vec3(0,1,-1);}
 if(k==13.){hide=ft>=3.5;float u=ft/3.5,u2=u*u*(3.-2.*u);p=vec3(.005*sin(time*5.),-.77+1.27*u2-meta.z*.18,0);gain=1.-meta.z;emit=.9;n=vec3(0,1,-1);}
 if((k==10. || k==14. || k==15.) && p.y<-.78)hide=true;
 if(k==12.){float bright=clamp(fa,0.,1.)*clamp((11.-fa)/7.,0.,1.);float strip=pow(.5+.5*sin(pos.y*240.+time*4.+meta.z),6.);c=mix(tint,vec3(1.,.73,.32),bright*exp(-abs(pos.x)*.9)*strip);emit=.04;}
 float angle=scene==3?0.:time*(scene==2?.261799:.314159);if(k==11.)angle=0.;float co=cos(angle),si=sin(angle);mat3 spin=mat3(co,0.,si,0.,1.,0.,-si,0.,co);p=spin*p;n=spin*n;if(k==16.){vec3 center=spin*vec3(meta.z,0.,meta.w);p=center+vec3(pos.x-meta.z,pos.y,pos.z-meta.w);n=normal;}
 mat3 tilt=mat3(1.,0.,0.,0.,.987227,-.159318,0.,.159318,.987227);p=tilt*p;n=normalize(tilt*n);
 float lam=max(0.,dot(n,normalize(vec3(-.50,.64,-.61))));float light=(.26+.84*lam)*meta.w;
 if(k==7. || k==8.)light=.18+.82*lam+.14*pow(1.-abs(n.z),3.);
 if(k==5.)light=.60+.40*lam;
 float spec=pow(max(0.,dot(n,normalize(vec3(-.27,.35,-.90)))),26.);
 if(k==1. || k==2. || k==7.)c=mix(c*light,vec3(1.,.95,.82),spec*(k==7.?.72:.9));else c*=light;
 if(k==3. || k==16.){c=tint*(.75+.35*pow(.5+.5*sin(time*3.+meta.z),2.));emit=.9;}
 if(k==9.){c=tint*(.20+.40*clamp((1.-p.z)*.5,0.,1.));emit=.08;}
 if(k>=10. && k<=15.)c=(k==11.?tint*.55*(.6+.4*pow(.5+.5*sin(time+meta.z),4.)):c/max(light,.02));
 c*=gain;color=vec4(clamp(c,0.,1.),emit*gain);
 float z=distanceToCamera+p.z,f=2.7;gl_Position=vec4(p.x*f/aspect,p.y*f,(30.1/29.9)*z-(6./29.9),z);gl_PointSize=k==3.?1.45:1.15;
 if(hide||z<.1)gl_Position=vec4(10.,10.,10.,1.);
}`;
const FS=`#version 300 es
precision highp float;in vec4 color;out vec4 frag;void main(){frag=color;}`;
const QVS=`#version 300 es
precision highp float;out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const QFS=`#version 300 es
precision highp float;uniform sampler2D image,depthImage,atlas;uniform vec2 grid,resolution;uniform float exposure,aspect,distanceToCamera;uniform int scene;out vec4 frag;
float hit(vec2 ray){vec3 oc=vec3(0.,-.22*.987227,-distanceToCamera+.22*.159318);vec3 d=vec3(ray,1.);float a=dot(d,d),b=dot(oc,d),c=dot(oc,oc)-1.;float disc=b*b-a*c;return disc>0.?(-b-sqrt(disc))/a:-1.;}
void main(){vec2 cell=floor(gl_FragCoord.xy/resolution*grid),at=(cell+.5)/grid;vec4 sampleColor=texelFetch(image,ivec2(cell),0);vec3 col=sampleColor.rgb;float emit=sampleColor.a;bool snowfall=scene==0 && emit>.98;if(snowfall)emit=0.;
 if(scene==2){vec2 ray=(at*2.-1.)*vec2(aspect,1.)/2.7;float t=hit(ray);if(t>0.){vec3 p=vec3(ray*t,t-distanceToCamera);vec3 center=vec3(0.,.22*.987227,-.22*.159318);vec3 n=normalize(p-center);float worldY=p.y*.987227-p.z*.159318;float ndc=texture(depthImage,at).r*2.-1.;float stored=6./(30.1-ndc*29.9);if(worldY>-.67 && stored>t-.025){float rim=pow(clamp(1.+n.z,0.,1.),2.);vec2 s=(n.xy-vec2(-.48,.48))/vec2(.17,.27);vec2 s2=(n.xy-vec2(.72,.08))/vec2(.10,.22);float shine=exp(-dot(s,s)*2.)*.8+exp(-dot(s2,s2)*2.)*.4;bool edge=hit(ray+vec2(2.*aspect/(grid.x*2.7),0.))<0.||hit(ray-vec2(2.*aspect/(grid.x*2.7),0.))<0.||hit(ray+vec2(0.,2./(grid.y*2.7)))<0.||hit(ray-vec2(0.,2./(grid.y*2.7)))<0.;col+=vec3(.13,.20,.37)*(edge?.8:.05*rim);col+=vec3(.65,.75,1.)*shine;emit+=shine*.12;}}}
 float lum=dot(col,vec3(.2126,.7152,.0722));int glyph=1+int(clamp(lum*1.45,0.,.999)*14.);if(lum<.006)glyph=0;if(snowfall)glyph=lum>.65?7:(lum>.45?6:1);
 vec2 local=fract(gl_FragCoord.xy/resolution*grid);local.y=1.-local.y;float mask=texture(atlas,vec2((float(glyph)+local.x)/15.,local.y)).r;
 vec3 glow=vec3(0.);for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec4 c=texelFetch(image,clamp(ivec2(cell)+ivec2(x,y),ivec2(0),ivec2(grid)-ivec2(1)),0);glow+=c.rgb*(scene==0&&c.a>.98?0.:c.a)*(3.-float(abs(x)))*(3.-float(abs(y)))/81.;}
 frag=vec4(pow(clamp((col*mask+glow*.72+col*emit*.08)*exposure,0.,1.),vec3(.9)),1.);
}`;
function compile(gl,type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
function program(gl,v,f){let p=gl.createProgram();gl.attachShader(p,compile(gl,gl.VERTEX_SHADER,v));gl.attachShader(p,compile(gl,gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p}
class Renderer{
 constructor(canvas){this.canvas=canvas;this.gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!this.gl)throw Error('Este aparelho não ativou WebGL 2. Tente um navegador atualizado com aceleração gráfica.');let g=this.gl;this.modelProgram=program(g,VS,FS);this.quadProgram=program(g,QVS,QFS);this.vao=g.createVertexArray();g.bindVertexArray(this.vao);this.buffer=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.buffer);for(let [i,n,o]of [[0,3,0],[1,3,3],[2,3,6],[3,4,9]]){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,52,o*4)}this.quad=g.createVertexArray();this.cache=new Map();this.framebuffer=g.createFramebuffer();this.colorTex=this.texture();g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);this.depthTex=this.texture();this.atlas=this.texture();const font=document.createElement('canvas');font.width=15*12;font.height=18;let ctx=font.getContext('2d');ctx.fillStyle='#000';ctx.fillRect(0,0,font.width,font.height);ctx.fillStyle='#fff';ctx.font='14px Consolas, monospace';ctx.textAlign='center';ctx.textBaseline='middle';[...' .:-~=+*xv%&#@W'].forEach((c,i)=>ctx.fillText(c,i*12+6,9));g.bindTexture(g.TEXTURE_2D,this.atlas);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,font);this.lastGrid='';this.scene='tree';this.setScene('tree');}
 texture(){let g=this.gl,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);return t}
 setScene(name){if(!WinterModels.build[name])throw Error('Cena desconhecida');if(!this.cache.has(name))this.cache.set(name,WinterModels.build[name]());this.scene=name;this.model=this.cache.get(name);let g=this.gl;g.bindBuffer(g.ARRAY_BUFFER,this.buffer);g.bufferData(g.ARRAY_BUFFER,this.model.data,g.STATIC_DRAW)}
 resize(quality='auto'){let rect=this.canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);let w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));this.canvas.width=w;this.canvas.height=h;let cell=quality==='ultra'?3.5:quality==='fine'?4.5:(rect.width<600?4:5.5);let c=Math.max(24,Math.floor(rect.width/cell)),r=Math.max(20,Math.floor(rect.height/(cell*1.5)));let limit=Math.max(c/720,r/400,1);c=Math.floor(c/limit);r=Math.floor(r/limit);this.cols=c;this.rows=r;let key=c+'x'+r;if(key!==this.lastGrid){let g=this.gl;g.bindFramebuffer(g.FRAMEBUFFER,this.framebuffer);g.bindTexture(g.TEXTURE_2D,this.colorTex);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,c,r,0,g.RGBA,g.UNSIGNED_BYTE,null);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.colorTex,0);g.bindTexture(g.TEXTURE_2D,this.depthTex);g.texImage2D(g.TEXTURE_2D,0,g.DEPTH_COMPONENT24,c,r,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,this.depthTex,0);if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('Não foi possível criar a superfície gráfica.');this.lastGrid=key}}
 render(time,exposure=1){let g=this.gl,w=this.canvas.width,h=this.canvas.height,aspect=w/h,scene=['tree','jelly','globe','fireworks'].indexOf(this.scene),distance=Math.max(4.8,3.6/aspect);g.bindFramebuffer(g.FRAMEBUFFER,this.framebuffer);g.viewport(0,0,this.cols,this.rows);g.enable(g.DEPTH_TEST);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.useProgram(this.modelProgram);g.bindVertexArray(this.vao);for(let [n,v]of [['time',time],['aspect',aspect],['distanceToCamera',distance]])g.uniform1f(g.getUniformLocation(this.modelProgram,n),v);g.uniform1i(g.getUniformLocation(this.modelProgram,'scene'),scene);g.drawArrays(g.POINTS,0,this.model.count);g.bindFramebuffer(g.FRAMEBUFFER,null);g.disable(g.DEPTH_TEST);g.viewport(0,0,w,h);g.useProgram(this.quadProgram);g.bindVertexArray(this.quad);for(let [i,n,t]of [[0,'image',this.colorTex],[1,'depthImage',this.depthTex],[2,'atlas',this.atlas]]){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(g.getUniformLocation(this.quadProgram,n),i)}g.uniform2f(g.getUniformLocation(this.quadProgram,'grid'),this.cols,this.rows);g.uniform2f(g.getUniformLocation(this.quadProgram,'resolution'),w,h);for(let [n,v]of [['aspect',aspect],['distanceToCamera',distance],['exposure',exposure]])g.uniform1f(g.getUniformLocation(this.quadProgram,n),v);g.uniform1i(g.getUniformLocation(this.quadProgram,'scene'),scene);g.drawArrays(g.TRIANGLES,0,3)}
 stats(){return {scene:this.scene,points:this.model.count,columns:this.cols,rows:this.rows,width:this.canvas.width,height:this.canvas.height,error:this.gl.getError()}}
}
globalThis.WinterRenderer=Renderer;
})();
