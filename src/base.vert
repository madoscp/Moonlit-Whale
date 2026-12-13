out vec2 vUV;
void main(){
    vec2 f=vec2(float((gl_VertexID << 1) & 2),float(gl_VertexID & 2));
    gl_Position=vec4(f*2.0-1.0,0.,1.);
#ifdef DESKTOP
    vUV=f;
#else
    vUV=vec2(f.x,1.-f.y);
#endif
}