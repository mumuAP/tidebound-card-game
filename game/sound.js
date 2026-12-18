let ctx;
export let muted = false;
export function toggle() {
  muted = !muted;
  if (ctx) muted ? ctx.suspend() : ctx.resume();
  if (!muted) sound('tick');
}

export function sound(cue) {
  if (muted || !window.AudioContext) return;
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') ctx.resume();
  const now = ctx.currentTime;
  function envelope(source, delay, duration, gain) {
    const volume = ctx.createGain();
    const t = now + delay;
    volume.gain.setValueAtTime(0, t);
    volume.gain.linearRampToValueAtTime(gain, t + Math.min(.035, duration * .12));
    volume.gain.exponentialRampToValueAtTime(.0001, t + duration);
    source.connect(volume).connect(ctx.destination);
    source.start(t);
    source.stop(t + duration);
  }
  function note(hz, delay, duration, gain, wave='sine') {
    const osc = ctx.createOscillator();
    osc.type = wave;
    osc.frequency.value = hz;
    envelope(osc, delay, duration, gain);
  }
  if (cue === 'paper') {
    const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .19), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i=0; i<data.length; i++) data[i] = (Math.random()*2-1)*Math.sin(i*.002);
    const rustle = ctx.createBufferSource();
    rustle.buffer = noise;
    envelope(rustle, 0, .19, .19);
    note(120,.11,.13,.15);
  } else if (cue === 'tick') {
    note(1270,0,.07,.1,'triangle');
    note(1700,.085,.08,.08,'triangle');
  } else {
    const tones = cue === 'victory' ? [196,294,392,494,587] : [294,247,220,196,147];
    tones.forEach((hz,i)=>{
      note(hz,i*.19,i===4?1.6:.72,.16,'triangle');
      note(hz*1.5,i*.19,.66,.052);
      note(hz*2.01,i*.19,.53,.038);
    });
  }
}
