// Optional offline preparation. The site contains only the resulting
// recordings. Supply a local onnx-community/Kokoro-82M-v1.0-ONNX directory
// containing config and tokenizer files and onnx/model.onnx, and FFmpeg.
// Run from vr/unicorn with kokoro-js 1.2.1 available. Positional arguments
// are optional line IDs, useful for rerecording a single caption.
import {env} from '@huggingface/transformers';
import {KokoroTTS} from 'kokoro-js';
import {mkdirSync,mkdtempSync,unlinkSync,rmdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {resolve,basename,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';

const local=resolve(process.env.KOKORO_DIR||'kokoro');
env.allowRemoteModels=false;
env.allowLocalModels=true;
env.localModelPath=dirname(local)+'/';
const {lines}=await import(pathToFileURL(resolve('dialogue.js')));
const selected=process.argv.slice(2);
const model=await KokoroTTS.from_pretrained(basename(local),{device:'cpu',dtype:'fp32'});
mkdirSync('assets/voice',{recursive:true});
const tmp=mkdtempSync(tmpdir()+'/vale-voice-'),wav=tmp+'/clip.wav';
for(const [id,text] of Object.entries(lines)){
  if(selected.length&&!selected.includes(id))continue;
  // Punctuation for prosody. The words match the captions.
  const script=text.replaceAll('’',"'").replace('Sprinkles. Will','Sprinkles! Will').replace('…','.');
  const voice=await model.generate(script,{voice:'af_bella',speed:.99});
  const filter='asetrate=24550,aresample=24000,loudnorm=I=-16:LRA=9:TP=-1.5';
  await voice.save(wav);
  execFileSync('ffmpeg',['-nostdin','-loglevel','error','-y','-i',wav,
    '-af',filter,'-ar','24000','-c:a','libmp3lame','-b:a','64k','-map_metadata','-1','assets/voice/'+id+'.mp3'],
    {stdio:'inherit'});
  unlinkSync(wav);
  console.log(id,(voice.audio.length/24550).toFixed(2)+' s');
}
rmdirSync(tmp);
