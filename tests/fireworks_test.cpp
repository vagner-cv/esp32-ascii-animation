#include "../engine/Scene.h"
#include <cassert>
#include <initializer_list>
#include <cstdio>
using namespace ascii_show;
unsigned long energy(Scene &s,float time,bool water=false){
 s.render(time,false);unsigned long e=0;
 for(int y=0;y<s.rows;++y)for(int x=0;x<COLS;++x){
  if(water?y<s.rows*.82f:y>s.rows*.65f)continue;
  auto c=s.cells[y*COLS+x].color;e+=(c>>11)+((c>>5)&63)+(c&31);
 }
 return e;
}
int main(){
 Scene s(false,nullptr);s.fireworks=true;
 auto rocketTop=[&](float t){s.render(t,false);int top=s.rows;for(int y=0;y<s.rows;++y)for(int x=0;x<COLS;++x)if(s.cells[y*COLS+x].depth<-10 && y<top)top=y;return top;};
 assert(rocketTop(2)<rocketTop(1));
 auto night=energy(s,0),peak=energy(s,6),late=energy(s,17.5f);
 assert(peak>night*2 && peak>late*2);
 auto waterNight=energy(s,0,true),waterPeak=energy(s,6,true);assert(waterPeak>waterNight);
 for(bool split:{false,true})for(int i=0;i<360;++i){
  s.render(i*.1f,split);
  for(int j=0;j<COLS*MAX_ROWS;++j){assert(isfinite(s.cells[j].depth));if(j>=s.rows*COLS)assert(s.cells[j].glyph==' ');}
 }
 assert(s.count==0 && !s.overflow);
 printf("PASS 720 fireworks frames, burst/fade and water reflection, without point cache.\n");
}
