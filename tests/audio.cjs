// Exercise the actual Web Audio routing with a synchronous mock decoder.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'../src',file+'.js'),'utf8');
const app=read('app'),bank=read('recordings')+read('sniper');
const code=app.slice(app.indexOf('const recorded='),app.indexOf("$('audio').onclick")).replace('save();','');
const plays=[],pans=[];
let decodes=0;
class AudioContext{
 currentTime=2;sampleRate=44100;
 createBuffer(){return {getChannelData:()=>new Float32Array(8)}}
 decodeAudioData(bytes,done){
  const raw=new Uint8Array(bytes);
  assert(raw.length>6000&&raw[0]===255);
  done({id:decodes++,sampleRate:44100,getChannelData:()=>[0,.7]})
 }
 createBufferSource(){return {connect(){},playbackRate:{},start(t,offset){plays.push([this.buffer.id,t,offset])},stop(){this.onended()}}}
 createGain(){return {connect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){}}}}
 createStereoPanner(){const pan={};pans.push(pan);return {pan,connect(){}}}
}
function test(){
 assert.equal(new Set(shotSamples).size,6);
 audioInit();audioInit();assert.equal(decoded(),7);
 for(let id=0;id<5;id++){
  const start=plays.length;
  sound('fire',.75,id,-.45);
  assert.deepEqual(plays[start],[id,2,0]);
  assert.equal(pans.at(-1).value,-.45);
  if(id===2||id===3){assert.equal(plays[start+1][0],5);assert(plays[start+1][1]>2)}
 }
 sound('fire',1,2,0,true);
 assert.deepEqual(plays.slice(-4).map(p=>p[0]),[6,5,5,5]);
 assert.deepEqual(plays.slice(-4).map(p=>p[1]),[2,2.26,2.57,2.7]);
 const close=recorded[6];recorded[6]=null;
 sound('fire',1,2,0,true);assert.equal(plays.at(-4)[0],2);
 recorded[6]=close;
 const n=plays.length;
 settings.mute=true;sound('fire');settings.mute=false;settings.volume=0;sound('fire');
 assert.equal(plays.length,n);
 settings.volume=55;for(let i=0;i<40;i++)sound('fire',1,1);
 assert.equal(voices.size,24);
 console.log('Passed shot bank, playback, panning, mute and voice limit checks.')
}
new Function('AudioContext','plays','pans','assert','decoded',bank+'\nlet ac,noise;const settings={volume:55};\n'+code+'\n('+test.toString()+')()')(AudioContext,plays,pans,assert,()=>decodes)
