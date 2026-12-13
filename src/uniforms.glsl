uniform float clockSec;
const float tau=6.28318530718;
const vec2 stage=vec2(1120.,630.);
const float scale4=24.0/7.0;
#define T (clockSec * (tau/24.))
float sm(float a,float b,float x){return smoothstep(0.,1.,(x-a)/(b-a));}
float bell(vec2 q){ return exp(-dot(q,q)); }
float gauss(vec2 p,vec2 c,vec2 s){return bell((p-c)/s);}
float slab(float x,float l,float h,float f){ return sm(l-f,l,x)*sm(h+f,h,x); }
float wave(float v){return .5+.5*sin(v);}
float lamp(float p){return .60*sin(5.*T+p)+.22*sin(8.*T-1.6*p)+.18*sin(13.*T+1.4*p);}
