// All microphone processing remains on the user's device.
let micStream=null,audioContext=null,analyser=null,micLevel=0,buttonDown=false;
const inputPanel=document.createElement('section');inputPanel.innerHTML=`<hr><h2>Interactive inputs</h2><label><input id="audioReactive" type="checkbox"> Mic controls effect brightness</label><button id="mic">Enable microphone</button><label>Simulated mic level<input id="micLevel" type="range" min="0" max="1023" value="512"></label><meter id="micMeter" min="0" max="1023" value="512" aria-label="Microphone level" style="width:100%"></meter><label><input id="buttonReactive" type="checkbox"> Button changes designer color</label><button id="inputButton" style="width:100%" aria-pressed="false">Hold button · pin 2</button><button id="inputExample">Load mic + button sketch</button><p class="hint">Sketch inputs: analogRead(A0) = mic envelope, 0–1023. digitalRead(2) = LOW while pressed (INPUT_PULLUP). Simulated level works without mic access. Live mic is processed locally.</p>`;
document.querySelector('aside').append(inputPanel);
function updateButton(down){buttonDown=down;$('inputButton').setAttribute('aria-pressed',String(down));$('inputButton').classList.toggle('active',down);worker?.postMessage({inputs:{mic:micLevel,button:buttonDown}})}
$('inputButton').onpointerdown=e=>{$('inputButton').setPointerCapture(e.pointerId);updateButton(true)};
$('inputButton').onpointerup=$('inputButton').onpointercancel=()=>updateButton(false);
$('inputButton').onkeydown=e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();updateButton(true)}};
$('inputButton').onkeyup=e=>{if(e.code==='Space'||e.code==='Enter')updateButton(false)};
$('inputButton').onblur=()=>updateButton(false);
async function stopMic(){micStream?.getTracks().forEach(t=>t.stop());micStream=null;analyser=null;if(audioContext)await audioContext.close();audioContext=null;$('mic').textContent='Enable microphone';$('micLevel').disabled=false}
$('mic').onclick=async()=>{if(micStream){await stopMic();return}try{micStream=await navigator.mediaDevices.getUserMedia({audio:true});audioContext=new AudioContext();await audioContext.resume();analyser=audioContext.createAnalyser();analyser.fftSize=1024;audioContext.createMediaStreamSource(micStream).connect(analyser);$('mic').textContent='Stop microphone';$('micLevel').disabled=true;status('Microphone active · local processing only')}catch(e){await stopMic();status('Microphone unavailable: '+e.message+' · use the simulated level.')}};
setInterval(()=>{if(analyser){const data=new Uint8Array(analyser.fftSize);analyser.getByteTimeDomainData(data);const rms=Math.sqrt(data.reduce((s,v)=>s+((v-128)/128)**2,0)/data.length);micLevel=Math.round(Math.min(1,rms*5)*1023)}else micLevel=+$('micLevel').value;$('micMeter').value=micLevel;worker?.postMessage({inputs:{mic:micLevel,button:buttonDown}})},40);
const originalColorAt=colorAt;colorAt=(i,n)=>{let c=originalColorAt(i,n);if($('buttonReactive').checked&&buttonDown)c=[c[2],c[0],c[1]];if($('audioReactive').checked)c=c.map(v=>v*micLevel/1023);return c};
$('inputExample').onclick=()=>{$('code').value=`#include <FastLED.h>
#define NUM_LEDS ${Math.max(1,total())}
#define DATA_PIN 5
CRGB leds[NUM_LEDS];
void setup() {
  FastLED.addLeds<WS2812B, DATA_PIN, GRB>(leds, NUM_LEDS);
  pinMode(2, INPUT_PULLUP);
}
void loop() {
  int level = analogRead(A0);
  if (digitalRead(2) == LOW) {
    fill_solid(leds, NUM_LEDS, CHSV(160, 255, level / 4));
  } else {
    fill_solid(leds, NUM_LEDS, CHSV(20, 255, level / 4));
  }
  FastLED.show();
  delay(20);
}
`;setMode('sketch');run()};
window.addEventListener('pagehide',()=>{micStream?.getTracks().forEach(t=>t.stop());stopWorker()});

const originalProject=project;
project=()=>({...originalProject(),inputs:{level:+$('micLevel').value,audioReactive:$('audioReactive').checked,buttonReactive:$('buttonReactive').checked}});
const previousLoad=$('load').onchange;
$('load').onchange=async ev=>{let p;try{p=JSON.parse(await ev.target.files[0].text())}catch{}await previousLoad(ev);if(p?.inputs){$('micLevel').value=p.inputs.level??512;$('audioReactive').checked=!!p.inputs.audioReactive;$('buttonReactive').checked=!!p.inputs.buttonReactive}};
