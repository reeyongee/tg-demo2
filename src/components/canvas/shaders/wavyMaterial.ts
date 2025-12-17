export const vertexShader = `
precision highp float;
precision highp int;

varying vec2 vUv;
varying vec3 vPos;
varying float vWave;

uniform float uTime;
uniform float uTransition; // Matches 'uTransition' in reference (distortion strength)
uniform float uScroll;     // Added for potential phase shift based on scroll

void main() {
  vec3 transformed = position;
  
  float freq = 0.2;
  // Amplitude calculation from reference:
  // float amp = 1. + uTransition * 10.;
  // We tune the multiplier to ensure it's visible with our velocity values
  float amp = 1.0 + uTransition * 15.0; 
  
  // Wave formula from reference:
  // angle = (uTime * 10. + uv.x * 20. - uv.y * 10.) * freq;
  float angle = (uTime * 10.0 + uv.x * 20.0 - uv.y * 10.0) * freq;
  
  // Apply wave to Z axis
  float wave = sin(angle) * amp;
  transformed.z += wave;

  vUv = uv;
  vPos = transformed;
  vWave = wave;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
}
`

export const fragmentShader = `
precision highp float;

uniform sampler2D uMap;
uniform float uAlpha;

varying vec2 vUv;

void main() {
  vec4 imgTex = texture2D(uMap, vUv);
  float finalAlpha = uAlpha * imgTex.a;
  
  // Discard nearly-invisible fragments to prevent z-fighting and ghost trails
  if (finalAlpha < 0.01) discard;
  
  gl_FragColor = vec4(imgTex.rgb, finalAlpha);
}
`
