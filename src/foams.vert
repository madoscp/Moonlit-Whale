layout(location=0) in vec4 spec;
layout(location=1) in vec4 traits;
layout(location=2) in float extra;
out vec2 where;
flat out vec4 spriteInfo;
flat out vec4 details;
void main(){
    int kind=int(spec.x);
    vec2 center=spec.yz;
    float r=spec.w, a=traits.x, phase=traits.y, rate=traits.z, opacity=traits.w;
    vec2 corner=vec2(float(gl_VertexID & 1),float((gl_VertexID >> 1) & 1))*2.-1.;
    vec2 extent=vec2(r,a);
    float theta=rate*T+phase;
    float pulse=sin(theta);
    float stage1=0.;
    if(kind==2){
        float amp=(extra>0.?1.:.84)*min(r+.25,1.);
        center+=vec2((6.*sin(theta)+2.55*sin(T+1.3*phase))*amp,
                    (7.9*cos(theta)+2.15*sin(3.*T+phase))*amp);
        center+=vec2(1.6*cos(3.*T+phase),1.35*sin(4.*T-phase))*amp;
        extent=vec2(44.,60.)*r;
        pulse=sin((rate+3.)*T+phase)+.24*sin(2.*T+phase+.7);
        stage1=a;
    }
    if(kind==3 || kind==4){
        float life=fract(phase+rate*clockSec/24.);
        center.y-=life*a;
        float drift=sin(6.2831853*life+phase*11.);
        center.x+=(kind==3?9.:5.)*drift+(kind==3?15.:6.)*life;
        float env=sm(0.,.18,life)*sm(1.,.75,life);
        if(kind==3){
            r*=.95+.055*sin(3.*T+phase*6.28);
            extent=vec2(1.65*r);
            opacity*=env*sm(545.,490.,center.x)+env*sm(1032.,1055.,center.x);
        }else{
            extent=vec2(4.7*r);
            opacity*=env*(.66+.34*sin(5.*T+phase*12.));
        }
    }
    if(kind==5){
        float crest=.5+.5*sin(theta);
        opacity*=crest*crest*crest*.87;
        center+=vec2(2.56*sin(theta-.75)+1.7*sin(3.*T+phase),.58*cos(theta+.4));
        extent=vec2(1.9*r,3.16);
    }
    vec2 local=corner*extent;
    where=local;
    spriteInfo=vec4(float(kind),r,opacity,extra);
    details=vec4(stage1,pulse,phase,a);
    vec2 uv=(center+local)/stage;
#ifdef DESKTOP
    gl_Position=vec4(uv*2.-1.,0.,1.);
#else
    gl_Position=vec4(uv.x*2.-1.,1.-uv.y*2.,0.,1.);
#endif
}