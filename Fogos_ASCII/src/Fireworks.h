#pragma once
#include "Scene.h"
namespace ascii_show {
inline void Scene::drawFireworks(float time) {
  float h=rows*CELL_H,horizon=h*0.81f,t=fmodf(time,18.0f),age=t-3.5f;
  auto dot=[&](float x,float y,float depth,char ch,uint16_t color,uint8_t glow=0) {
    if(x>=0 && x<240 && y>=0 && y<h)put(int(x/CELL_W),int(y/CELL_H),depth,ch,color,glow);
  };
  auto line=[&](float x1,float y1,float x2,float y2,char ch,uint16_t color) {
    int steps=int(fmaxf(fabsf(x2-x1)/CELL_W,fabsf(y2-y1)/CELL_H))+1;
    for(int j=0;j<=steps;++j){float u=j/float(steps);dot(x1+(x2-x1)*u,y1+(y2-y1)*u,-2,ch,color);}
  };
  // Water: dense, irregular horizontal marks rather than a solid rectangle.
  for(int i=0;i<850;++i) {
    float x=noise(i*13+10)*239,y=horizon+noise(i*13+11)*(h-horizon-1);
    float tw=0.30f+0.35f*sinf(time*1.4f+i)*sinf(time*1.4f+i);
    dot(x,y,20,i%3==0?'-':'.',shade(rgb(150,171,196),tw));
  }
  // A low city skyline, windows and two cable-stayed bridge towers.
  for(int i=0;i<32;++i) {
    float x=i*7.5f,height=(0.018f+noise(i+88)*0.065f)*h;
    for(int k=0;k<7;++k)dot(x+(k%2)*3,horizon-height+k*height/7,-1,'.',rgb(107,120,142));
  }
  line(0,horizon,239,horizon,'=',rgb(120,152,183));
  for(int side=0;side<2;++side) {
    float x=side?208:32,top=h*0.675f;
    line(x,top,x,horizon,'|',rgb(150,179,209));
    for(int cable=1;cable<=8;++cable) {
      float reach=cable*9.3f;
      line(x,top,x+(side?-reach:reach),horizon,'\\',shade(rgb(104,139,183),0.45f+cable*0.055f));
      line(x,top,x+(side?reach:-reach),horizon,'/',rgb(72,100,141));
    }
    dot(x,top-2,-3,'*',rgb(241,128,76),70);
  }
  float centerY=h*0.34f,radius=h*0.345f;
  // Every bright sky point has a broken, shimmering reflection on the water.
  auto spark=[&](float x,float y,float z,char ch,uint16_t color,uint8_t emit,int seed) {
    if(y>=horizon-2 || y<0)return;
    dot(x,y,z,ch,color,emit);
    if(noise(seed*11+2)>0.38f) {
      float ry=horizon+(horizon-y)*0.25f;
      float rx=x+4*sinf(time*2+seed)+noise(seed)*6-3;
      if(ry<h && rx>=0 && rx<240) {
        uint16_t base=cells[int(ry/CELL_H)*COLS+int(rx/CELL_W)].color;
        dot(rx,ry,-5-0.0001f*(seed%1000),'-',additive(base,shade(color,0.24f+0.12f*sinf(seed+time))),uint8_t(emit/8));
      }
    }
  };
  if(t<3.5f) {
    float u=t/3.5f,y=horizon-(horizon-centerY)*smooth(u);
    for(int j=0;j<15;++j) {
      float py=y+j*1.5f;
      if(py<horizon)spark(120+sinf(t*2+j*.12f)*0.8f,py,-11,j<2?'|':'.',shade(rgb(255,235,176),1-j/16.0f),j<2?230:20,j);
    }
    return;
  }
  // Spherical chrysanthemum: hundreds of directions, luminous tips and trails.
  for(int i=0;i<620;++i) {
    float ny=1-2*(i+0.5f)/620,rr=sqrtf(1-ny*ny),a=i*2.399963f;
    float nx=rr*cosf(a),nz=rr*sinf(a),perspective=1/(1+0.20f*nz);
    float life=6.0f+noise(i+33)*5.4f;if(age>life)continue;
    for(int trail=0;trail<4;++trail) {
      float dt=age-trail*0.075f;if(dt<0)continue;
      float spread=(1-expf(-dt*0.95f))*radius;
      float fall=h*0.0058f*dt*dt;
      float x=120+nx*spread*perspective,y=centerY-ny*spread*perspective+fall;
      float fade=clamp((life-age)/3.8f,0,1)*(0.58f+0.42f*noise(i+5));
      fade*=expf(-age*0.10f)*(1-trail*0.19f);
      bool white=trail==0 && sinf(time*6+i*1.7f)>0.5f;
      char glyph=white?'*':(age>4?'|':(fabsf(nx)>fabsf(ny)?'-':(nx*ny>0?'/':'\\')));
      spark(x,y,-12+nz,glyph,shade(white?rgb(255,250,229):rgb(247,189,93),fade),white?160:20,i*4+trail);
    }
  }
  // Delayed coloured cores develop into small secondary bursts.
  for(int group=0;group<11;++group) {
    float delay=0.45f+noise(group+177)*0.95f,dt=age-delay;
    if(dt<0 || dt>4.2f)continue;
    float a=group*2.399963f,dist=radius*(0.23f+0.23f*noise(group+65));
    float cx=120+cosf(a)*dist,cy=centerY+sinf(a)*dist*0.75f;
    float r=(1-expf(-dt*2))*radius*0.105f;
    for(int j=0;j<22;++j) {
      float phi=j*TAU/22,x=cx+cosf(phi)*r,y=cy+sinf(phi)*r+h*0.004f*dt*dt;
      float fade=clamp((4.2f-dt)/2.3f,0,1);
      spark(x,y,-14,'*',rainbow(group/11.0f,fade),uint8_t(120*fade),2000+group*22+j);
    }
  }
  // Secondary white flowers open around the original golden shell.
  for(int group=0;group<8;++group) {
    float dt=age-1.8f-(group%4)*0.32f;
    if(dt<0 || dt>4.5f)continue;
    float a=group*TAU/8,cx=120+cosf(a)*radius*0.70f;
    float cy=centerY+sinf(a)*radius*0.70f+h*0.0058f*age*age;
    float r=radius*0.155f*(1-expf(-dt*1.6f)),fade=clamp((4.5f-dt)/3.5f,0,1);
    for(int j=0;j<36;++j) {
      float phi=j*TAU/36;
      for(int trail=0;trail<2;++trail) {
        float rr=r*(1-trail*0.13f),power=fade*(1-trail*0.35f);
        spark(cx+cosf(phi)*rr,cy+sinf(phi)*rr+h*0.002f*dt*dt,-15,j%5==0?'*':'+',shade(rgb(255,244,210),power),uint8_t(power*100),4000+group*72+j*2+trail);
      }
    }
  }
  if(age<0.23f)dot(120,centerY,-20,'@',rgb(255,255,240),255);
}
} // namespace ascii_show
