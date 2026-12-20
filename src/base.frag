in vec2 vUV;
out vec4 outColor;
uniform sampler2D sea,rig,locks,eye,tail,halo,coast;
vec3 art(vec2 p){return textureLod(sea,p/stage,0.).rgb;}
vec3 sampleSharp(vec2 p){
    // 4 bilinear taps of a cubic reconstruction approximate a continuous pan.
    vec2 z=p*scale4-.5, i=floor(z), f=z-i;
    vec2 a=f*f*(3.-2.*f);
    vec2 q=(i+f+.5)/vec2(3840.,2160.);
    vec2 stepUV=1./vec2(3840.,2160.);
    vec3 center=textureLod(sea,q,0.).rgb;
    vec3 du=textureLod(sea,q-vec2(stepUV.x,0.),0.).rgb+textureLod(sea,q+vec2(stepUV.x,0.),0.).rgb;
    vec3 dv=textureLod(sea,q-vec2(0.,stepUV.y),0.).rgb+textureLod(sea,q+vec2(0.,stepUV.y),0.).rgb;
    return center+(2.*center-du)*(.48*f.x*(1.-f.x))+(2.*center-dv)*(.48*f.y*(1.-f.y));
}
float blink(float t,float at,float len){
    float dt=(t-at)/len;
    return sm(-.42,-.055,dt)*sm(.58,.085,dt);
}
vec3 eyelid(vec3 color,vec2 q){
    vec2 ep=q*scale4-vec2(2320.,488.);
    if(ep.x>4. && ep.y>4. && ep.x<186. && ep.y<146.){
        float b=blink(clockSec,2.2,.226)+blink(clockSec,6.8,.24)+blink(clockSec,10.5,.21)
               +blink(clockSec,16.,.265)+blink(clockSec,20.9,.24);
        if(b>0.){
            float frame=16.*clamp(b,0.,1.);
            vec2 f0=(ep+vec2(190.*floor(frame),0.))/vec2(3230.,150.);
            vec2 f1=(ep+vec2(190.*min(16.,ceil(frame)),0.))/vec2(3230.,150.);
            color=mix(textureLod(eye,f0,0.).rgb,textureLod(eye,f1,0.).rgb,fract(frame));
        }
    }
    return color;
}
vec2 animateCharacter(vec2 p,vec4 weights) {
    float breath=.90*sin(5.*T-.3)+.10*sin(10.*T+.5);
    float x=p.x,y=p.y;
    float body=weights.r;
    float torso=sm(190.,255.,y)*sm(373.,260.,y);
    vec2 offset=body*vec2(.12*breath,-(.52+.60*torso)*breath);
    // No scaling across the eyes or mouth. Hair tips trail the head mass.
    float face=sm(104.,60.,length((p-vec2(732.,167.))*vec2(.97,1.14)));
    float drift=.67*sin(3.*T-y*.018+.3)+.23*sin(5.*T-y*.028-.6)+.10*sin(7.*T-y*.013);
    float w=weights.g*(1.-face)*sm(550.,471.,y);
    float right=sm(731.,807.,x);
    float freeEnd=sm(161.,294.,y)*sm(547.,413.,y);
    float lock=sin(x*.063+y*.016+sin(y*.048+x*.018)*.72);
    float leftFan=sm(670.,555.,x);
    float strength= (.66+freeEnd*(2.5+leftFan*1.8))*(1.-.42*right);
    float swing=drift+.25*sin(2.*T+y*.03+1.8*lock)+.1*sin(6.*T-.016*x);
    offset+=w*strength*vec2(swing, (.17+.12*lock)*sin(3.*T-.016*y+.011*x)+.06*sin(4.*T+y*.02));
    // Forelocks, ribbon tips, shirt bow, two cuffs, and hip bow.
    offset.x+=gauss(p,vec2(728.,119.),vec2(29.,16.))*.45*sin(5.*T+.6);
    offset+=gauss(p,vec2(620.,150.),vec2(26.,15.))*vec2(.99,.39)*sin(4.*T-.9);
    offset+=gauss(p,vec2(804.,104.),vec2(12.,16.))*vec2(.78,.44)*sin(4.*T-1.7);
    offset+=gauss(p,vec2(724.,292.),vec2(22.,18.))*vec2(1.1,.54)*sin(4.*T+.6);
    offset.x+=gauss(p,vec2(747.,260.),vec2(12.,14.))*(.48*sin(5.*T-.9));
    offset+=gauss(p,vec2(673.,365.),vec2(15.,18.))*vec2(.93,.58)*sin(6.*T+.46);
    offset+=gauss(p,vec2(819.,298.),vec2(14.,14.))*vec2(.74,.44)*sin(4.*T+.9);
    offset+=gauss(p,vec2(655.,524.),vec2(23.,13.))*vec2(.7,.3)*sin(5.*T+1.);
    // Skirt follows its curved cloth hem. The apron is pinned at the waist.
    float hem=weights.b*sm(358.,428.,y);
    float ripple=sin(4.*T+.048*x+.016*y);
    offset+=hem*vec2(.70*drift+.55*ripple,.75*ripple+.54*sin(3.*T+.078*x));
    offset+=gauss(p,vec2(911.,344.),vec2(24.,32.))*vec2(1.5,.75)*sin(3.*T-.45);
    offset+=gauss(p,vec2(933.,426.),vec2(29.,30.))*vec2(.92,1.1)*sin(4.*T+1.);
    offset+=gauss(p,vec2(752.,418.),vec2(16.,13.))*vec2(.55,.74)*sin(4.*T-1.);
    offset+=gauss(p,vec2(873.,423.),vec2(17.,20.))*vec2(.75,.62)*sin(4.*T-1.37);
    offset+=gauss(p,vec2(729.,514.),vec2(10.,13.))*vec2(.42,.28)*sin(5.*T+.7);
    offset+=gauss(p,vec2(871.,520.),vec2(10.,12.))*vec2(.47,.25)*sin(5.*T-.84);
    return offset;
}
vec3 tailLayer(vec3 bg,vec2 p){
    vec2 d=p*scale4-vec2(2800.,200.);
    if(d.x<0. ||d.x>800. ||d.y<0. ||d.y>1160.)return bg;
    float k=sm(298.,135.,p.y);
    float flap=sin(2.*T-.68*k)+.18*sin(3.*T+.1-.73*k);
    float twist=.024*flap+.007*sin(3.*T-.42);
    vec2 local=p-vec2(950.,170.);
    vec2 waveMove=vec2(7.28*flap-0.5*sin(3.*T+.5),2.83*sin(2.*T-.95)+.69*sin(4.*T-1.));
    vec2 offset=(waveMove+vec2(-local.y,local.x)*twist)*k;
    offset.y+=.85*sin(3.*T+.033*local.x)*k*sm(178.,95.,p.y);
    vec2 q=(d-offset*scale4)/vec2(800.,1160.);
    if(any(lessThan(q,vec2(0)))||any(greaterThan(q,vec2(1))))return bg;
    vec4 a=textureLod(tail,q,0.);
    vec3 glow=textureLod(halo,q,0.).rgb;

    vec2 h=p-offset;
    float points=gauss(h,vec2(982.,253.),vec2(10.))+gauss(h,vec2(996.,127.),vec2(10.))+gauss(h,vec2(884.,135.),vec2(9.))+gauss(h,vec2(943.,292.),vec2(10.));
    a.rgb+=.105*vec3(1.,.86,.46)*points*sin(5.*T+h.y*.085)+.018*k*vec3(.28,.8,1.)*sin(2.*T+.035*h.y);
    return mix(bg,a.rgb,a.a)+glow*(.95+.05*sin(3.*T));
}
float ocean(vec2 p){
    float x=p.x,y=p.y;
    float w=sm(244.,248.,y)*sm(353.-.043*x,348.-.043*x,y);
    w*=max(sm(531.,491.,x),sm(877.,936.,x));
    w*=1.-slab(x,247.,280.,5.)*slab(y,260.,316.,5.);
    w*=1.-slab(x,225.,303.,5.)*sm(307.,313.,y);
    w*=1.-slab(x,1076.,1105.,5.)*slab(y,251.,308.,5.);
    w*=1.-sm(1053.,1059.,x)*sm(299.,305.,y);
    return clamp(w,0.,1.);
}
vec2 waterFlow(vec2 p){
    float d=sm(241.,335.,p.y);
    vec2 k=vec2(.058*p.x,.34*p.y);
    float a=sin(k.y-k.x+5.*T+.43*sin(.17*p.y+2.*T));
    float b=sin(.37*k.x+.76*k.y-4.*T+.48*sin(.05*p.x-3.*T));
    float c=sin(k.x*.87+1.32*k.y+7.*T);
    return vec2(1.68*a+.87*b+.42*c,.35*b+.29*a+.18*c)*(.43+.82*d);
}
float clouds(vec2 p) {
    float windward=sm(224.,164.,p.x)*sm(208.,173.,p.y)*sm(34.,79.,p.y);
    float stratus=gauss(p,vec2(293.,132.),vec2(155.,14.))*sm(112.,131.,p.y);
    float far=sm(960.,1090.,p.x)*sm(219.,197.,p.y)*sm(50.,125.,p.y);
    float wisps=gauss(p,vec2(1042.,26.),vec2(91.,32.))+gauss(p,vec2(79.,10.),vec2(78.,22.));
    return min(1.,windward+far+stratus+wisps)*sm(44.,72.,distance(p,vec2(250.,66.)));
}
vec3 lighting(vec3 color,vec2 p,float seaMask) {
    float x=p.x,y=p.y;
    if(y<197.){
        float moon=gauss(p,vec2(250.,66.),vec2(76.));
        color+=vec3(.014,.021,.029)*sin(2.*T+.8)*moon;
        color+=.011*vec3(.53,.81,1.)*sin(T+.01*x-.02*y)*clouds(p);
    }
    if(seaMask>0.){
        float depth=sm(244.,355.,y);
        float glit=sin(.492*y+.064*x-7.*T+.92*sin(.14*y+.021*x-4.*T));
        float crossWave=sin(.331*y-.052*x+5.*T);
        float path=exp(-pow(abs((x-231.)/(32.+depth*59.)),2.));
        float teal=sm(.56,.89,color.b)*sm(.04,.4,color.g-color.r);
        float shimmer=(.028*glit+.026*crossWave+.014*sin(.193*y-5.*T));
        color+=seaMask*(vec3(.68,.89,1.)*shimmer*(.37+1.45*path)+vec3(.018,.091,.078)*teal*(glit+.6*crossWave));
    }
    if(y>226.){
        vec3 amber=vec3(1.,.64,.28);
        float l=lamp(.3),m=lamp(2.6),r=lamp(4.4);
        float light=gauss(p,vec2(87.,508.),vec2(28.,39.))*l+gauss(p,vec2(264.,299.),vec2(17.,23.))*m+
              gauss(p,vec2(1090.,282.),vec2(14.,21.))*r;
        color+=.081*amber*light;
        if(y>397.){
            float path=gauss(p,vec2(255.,519.),vec2(30.,104.))*m+gauss(p,vec2(1073.,470.),vec2(28.,82.))*r+
                    gauss(p,vec2(166.,609.),vec2(66.,76.))*l;
            float shine=sm(.52,.94,color.r);
            float floorMask=sm(455.-.05*x,473.-.05*x,y)*max(slab(x,144.,437.,20.),sm(975.,1006.,x));
            float ripple=sin(.041*x+.096*y+3.*T)*sin(.038*x-.108*y+5.*T);
            float cold=sm(.51,.92,color.b)*(.26+.74*shine);
            color+=floorMask*(amber*path*(.035+.048*shine)+vec3(.46,.74,1.)*cold*ripple*.049);
        }
    }
    return color;
}
vec3 meteor(vec3 col,vec2 p){
    float life=(clockSec-13.74)/1.57;
    if(life<=0. || life>=1. || p.x<302. || p.x>571. || p.y>135.)return col;
    vec2 A=vec2(540.,15.), B=vec2(326.,114.);
    vec2 dir=normalize(B-A);
    vec2 head=mix(A,B,life);
    vec2 v=p-head;
    float back=-dot(v,dir);
    float perp=abs(dot(v,vec2(-dir.y,dir.x)));
    float amp=sm(0.,.16,life)*sm(1.,.62,life);
    float line=sm(-.4,1.,back)*sm(67.,2.,back);
    float trail=line*(.51*exp(-10.*perp*perp)+.16*exp(-.8*perp*perp));
    float spark=.7*bell(v/1.03)+.22*bell(v/3.2)+.06*bell(v/7.);
    return col+vec3(.72,.89,1.)*amp*(spark+trail);
}
void main(){
    vec2 p=vUV*stage, q=p;
    float x=p.x,y=p.y;
    vec4 weight=textureLod(rig,vUV,0.);
    // Screen-locked masks: open water, moving foliage / fabric, and water through the balusters.
    ivec2 ij=ivec2(vUV*vec2(3840.,2160.));
    vec3 cover=vec3(0.,1.,0.);
    if(ij.y>=800)cover=texelFetch(coast,ivec2(ij.x,ij.y-800),0).rgb;
    float sw=max(cover.b,cover.r*ocean(p));
    vec2 delta=vec2(0.);
    if(x>444. && x<1002. && y<560.)delta=animateCharacter(p,weight);
    float pet=weight.a;
    if(x<79.&&y>340.) {
        float wave1=sin(3.*T-.019*y+sin(.051*x+.04*y));
        float wave2=sin(4.*T+.035*x-.026*y);
        float tips=sm(558.,598.,y);
        delta+=pet*vec2(.94*wave1+.53*wave2+tips*1.12*wave2,.52*sin(3.*T+x*.037-.01*y));
    }
    delta*=cover.g;
    if(sw>0. && cover.b==0.)delta+=sw*waterFlow(p);
    if(y<221.){
        float c=clouds(p);
        delta+=c*vec2(5.4*sin(T+.008*y)+1.1*sin(2.*T+.01*x),.78*sin(T-.005*x));
    }
    if(x>444. && x<660. && y>175. && y<555.){
        // Bind the hair to a softly tapered flow field inside the pierced curls.
        vec2 uv=(p*scale4-vec2(1526.,566.))/vec2(805.,1378.);
        float anchor=textureLod(locks,uv,0.).r;
        float nearEdge=sm(654.,621.,x)*sm(176.,215.,y)*sm(554.,519.,y);
        if(sw>0.)nearEdge*=sm(444.,469.,x);
        float sill=slab(y+.049*x,346.,371.,16.)+slab(y+.076*x,447.,467.,16.);
        float bulb=gauss(p,vec2(513.,360.),vec2(19.,15.));
        float waveX=(.27+.73*anchor)*mix(1.,.43,sill*sm(596.,526.,p.x))*(1.-.94*bulb);
        float waveY=(.29+.71*anchor)*mix(1.,.12,sill*sm(596.,526.,p.x));
        delta*=mix(vec2(1.),vec2(waveX,waveY),nearEdge);
    }
    // The hair guide must never scale a moving wave behind the balusters.
    if(cover.b>0.)delta=sw*waterFlow(p);
    q-=delta;
    vec3 col=dot(delta,delta)>.0000005?sampleSharp(q):art(p);
    col=eyelid(col,q);
    col=lighting(col,p,sw);
    col=tailLayer(col,p);
    col=meteor(col,p);
    outColor=vec4(col,1.);
}