import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const metadata=[];
for(let n=1;n<=5;n++){
 const file=`assets/audio/memo-${n}.wav`;
 const wav=await readFile(`public/${file}`);
 if(wav.toString('ascii',0,4)!=='RIFF'||wav.toString('ascii',8,12)!=='WAVE')throw new Error('Invalid WAV');
 let fmt,data;
 for(let at=12;at+8<=wav.length;){const id=wav.toString('ascii',at,at+4),size=wav.readUInt32LE(at+4);if(at+8+size>wav.length)throw new Error('Truncated WAV');if(id==='fmt ')fmt=wav.subarray(at+8,at+8+size);if(id==='data')data=wav.subarray(at+8,at+8+size);at+=8+size+(size%2);}
 if(!fmt||!data||fmt.readUInt16LE(0)!==1||fmt.readUInt16LE(14)!==16)throw new Error('Expected PCM16 WAV');
 const channels=fmt.readUInt16LE(2),sampleRate=fmt.readUInt32LE(4),sampleCount=data.length/(channels*2);
 const rms=[];
 for(let bin=0;bin<32;bin++){const start=Math.floor(bin*sampleCount/32),end=Math.floor((bin+1)*sampleCount/32);let square=0;for(let i=start;i<end;i++){let mono=0;for(let ch=0;ch<channels;ch++)mono+=data.readInt16LE((i*channels+ch)*2)/32768;mono/=channels;square+=mono*mono;}rms.push(Math.sqrt(square/Math.max(1,end-start)));}
 const peak=Math.max(...rms);
 metadata.push({id:`memo-${n}`,file,sampleRate,channels,sampleCount,durationSeconds:sampleCount/sampleRate,bins:32,method:'Root mean square of decoded signed PCM16 channel-average samples per equal sample window; normalize by maximum RMS bin. No invented bars.',waveform:rms.map(v=>Number((peak?v/peak:0).toFixed(5))),sha256:createHash('sha256').update(wav).digest('hex')});
}
await writeFile('artifacts/phase-1-5/assets/baseline-waveforms.json',JSON.stringify(metadata,null,2));
await writeFile('public/assets/phase-1-5/baseline-waveforms.json',JSON.stringify(metadata,null,2));
console.log(JSON.stringify(metadata.map(m=>({id:m.id,durationSeconds:m.durationSeconds,sampleCount:m.sampleCount})),null,2));
