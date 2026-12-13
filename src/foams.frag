uniform sampler2D jelly;
in vec2 where;
flat in vec4 spriteInfo;
flat in vec4 details;
out vec4 outColor;
void main(){
    int kind=int(spriteInfo.x);
    float size=spriteInfo.y, power=spriteInfo.z, extra=spriteInfo.w;
    float frame=details.x, pulse=details.y, seed=details.z;
    vec2 p=where;
    vec3 c=vec3(0.); float alpha=0.;
    if(kind==1){
        vec2 d=p/extra;
        float v=.4*bell(d/1.16)+.09*bell(d/2.22)+.58*bell(d/vec2(.13,1.52))+.5*bell(d/vec2(1.12,.13));
        c=vec3(.64,.82,1.)*v*power*(.5+.5*pulse);
    }
    if(kind==2){
        vec2 d=p*scale4/size;
        float arms=sm(5.,134.,d.y);
        float squeeze=sin((frame==2.?6.:5.)*T+seed-.015*d.y);
        d.x-=arms*(sin(.034*d.y+3.*T-seed)*7.+cos(.023*d.y+4.*T+seed)*7.5);
        d.x*=extra*(1.+.058*squeeze);
        d.y*=(1.-.045*pulse)+.032*arms*sin(3.*T+seed-.036*d.y);
        vec2 pos=d+vec2(128.,100.);
        if(pos.x<1. || pos.x>255. || pos.y<1. || pos.y>287.)discard;
        vec2 atlas=(pos+vec2(mod(frame,2.)*256.,floor(frame/2.)*288.))/vec2(512.,576.);
        vec4 tex=textureLod(jelly,atlas,0.);
        float r=frame==2.?21.:(frame==3.?38.:53.);
        float halo=.60*bell(d/vec2(1.14*r,.89*r))+.39*bell(d/vec2(1.7*r,1.54*r));
        alpha=clamp(tex.a*power*(.96+.048*pulse),0.,1.);
        c=tex.rgb*alpha*(1.+.059*pulse)+vec3(.041,.114,.178)*halo*(.41+.30*pulse)*power;
    }
    if(kind==3){
        vec2 u=p/size;
        float r=length(u);
        float edge=max(.31/size,.036);
        float ring=exp(-pow(abs((r-.89)/edge),2.));
        float refl=bell((u-vec2(-.35,-.63))/.156)+.54*bell((u-vec2(.5,.54))/.18);
        float thin=bell(vec2((r-.79)/.105,(u.y-.67)/.20));
        float wall=sm(1.,.72,r);
        alpha=power*wall*.095;
        c=power*(mix(vec3(.45,.81,1.),vec3(.88,.68,1.),u.y*.5+.5)*ring*(.42+.3*abs(u.y))
             +vec3(.11,.31,.62)*wall*.17+vec3(.88,.93,1.)*(1.48*refl+.55*thin)+vec3(.08,.14,.23)*bell(u/.85));
    }
    if(kind==4){
        vec2 u=p/size;
        c=mix(vec3(.55,.82,1.),vec3(1.,.70,.32),extra)*power*(.91*bell(u/.77)+.14*bell(u/2.12));
    }
    if(kind==5){
        vec2 d=p/vec2(size,details.w);
        float glint=bell(d)*.75+.19*bell(d/vec2(.62,1.86));
        if(extra<.5)glint+=.62*bell(p/vec2(.32,1.84));
        c=mix(vec3(.48,.91,1.),vec3(1.,.96,.83),.24*extra)*power*glint;
    }
    if(kind==6){
        c=vec3(1.,.69,.29)*power*(.6+.4*pulse)*(.85*bell(p/3.2)+.58*bell(p/6.3));
    }
    outColor=vec4(c,alpha);
}