/* The keys of a code for each subject (PBKDF2, slow on purpose), off the page. Same derivation as the subjects' own
   tryCode: keys = PBKDF2(code, subject salt, iter), id = HMAC(keys[32:64], 'id')[:16], family = HMAC(keys[32:64], 'family')[:32].
   pk = HMAC(keys[32:64], 'parent-pin'): the key a subject's parent page hashes the parent's 4 digits with (the grade's parents' page, 2026-12-18). */
/* RL — small, dependency-free crypto used by the bundle, identical in the browser and in Node.
   Written in plain JS (not WebCrypto) because the file must also unlock when opened from WhatsApp or a
   file manager, where the page is not always a "secure context" and crypto.subtle is missing.
   Primitives are standard: SHA-256, HMAC-SHA256, PBKDF2-HMAC-SHA256 and AES. The cipher is AES-256 in counter
   mode (AES-256-CTR), authenticated with a separate HMAC-SHA256 tag (encrypt-then-MAC).
   tools/selftest.mjs checks SHA-256, HMAC, PBKDF2 and AES against Node's own crypto. */
const RL=(()=>{
  const K=new Int32Array(64),H0=new Int32Array(8),W=new Int32Array(64);
  {let n=0;for(let p=2;n<64;p++){let prime=true;for(let d=2;d*d<=p;d++)if(p%d===0){prime=false;break}
    if(prime){if(n<8)H0[n]=(Math.pow(p,1/2)%1)*4294967296|0;K[n++]=(Math.pow(p,1/3)%1)*4294967296|0}}}
  function comp(h,b,o){
    for(let i=0;i<16;i++,o+=4)W[i]=b[o]<<24|b[o+1]<<16|b[o+2]<<8|b[o+3];
    for(let i=16;i<64;i++){const x=W[i-15],y=W[i-2];
      W[i]=(W[i-16]+((x>>>7|x<<25)^(x>>>18|x<<14)^(x>>>3))+W[i-7]+((y>>>17|y<<15)^(y>>>19|y<<13)^(y>>>10)))|0}
    let a=h[0],bb=h[1],c=h[2],d=h[3],e=h[4],f=h[5],g=h[6],hh=h[7];
    for(let i=0;i<64;i++){
      const t1=(hh+((e>>>6|e<<26)^(e>>>11|e<<21)^(e>>>25|e<<7))+((e&f)^(~e&g))+K[i]+W[i])|0;
      const t2=(((a>>>2|a<<30)^(a>>>13|a<<19)^(a>>>22|a<<10))+((a&bb)^(a&c)^(bb&c)))|0;
      hh=g;g=f;f=e;e=(d+t1)|0;d=c;c=bb;bb=a;a=(t1+t2)|0}
    h[0]=(h[0]+a)|0;h[1]=(h[1]+bb)|0;h[2]=(h[2]+c)|0;h[3]=(h[3]+d)|0;h[4]=(h[4]+e)|0;h[5]=(h[5]+f)|0;h[6]=(h[6]+g)|0;h[7]=(h[7]+hh)|0}
  const out=(h,o,at=0)=>{for(let i=0;i<8;i++){const v=h[i];o[at++]=v>>>24;o[at++]=v>>>16&255;o[at++]=v>>>8&255;o[at++]=v&255}return o};
  /* finish a hash whose state h has already absorbed `pre` bytes */
  function fin(h,data,pre){const n=data.length,p=new Uint8Array(((n+72)>>6)<<6);p.set(data);p[n]=128;
    const bits=(pre+n)*8,L=p.length;p[L-8]=0;p[L-5]=Math.floor(bits/4294967296)&255;p[L-4]=bits>>>24;p[L-3]=bits>>>16&255;p[L-2]=bits>>>8&255;p[L-1]=bits&255;
    for(let o=0;o<L;o+=64)comp(h,p,o);return out(h,new Uint8Array(32))}
  const sha256=d=>fin(H0.slice(),d,0);
  function hkey(key){if(key.length>64)key=sha256(key);const a=new Uint8Array(64),b=new Uint8Array(64);
    for(let i=0;i<64;i++){const k=key[i]||0;a[i]=k^0x36;b[i]=k^0x5c}const I=H0.slice(),O=H0.slice();comp(I,a,0);comp(O,b,0);return{I,O}}
  const hmac=(ks,msg)=>fin(ks.O.slice(),fin(ks.I.slice(),msg,64),64);
  /* fast path: HMAC of a message shorter than 56 bytes, written into `o` without allocating */
  const B1=new Uint8Array(64),B2=new Uint8Array(64),T=new Int32Array(8),D=new Uint8Array(32);
  B2[32]=128;B2[62]=3;B2[63]=0;                                  /* outer block: 32-byte digest, total 96 bytes = 768 bits */
  function small(ks,msg,len,o){B1.fill(0);for(let i=0;i<len;i++)B1[i]=msg[i];B1[len]=128;const bits=(64+len)*8;B1[62]=bits>>>8;B1[63]=bits&255;
    T.set(ks.I);comp(T,B1,0);out(T,D);for(let i=0;i<32;i++)B2[i]=D[i];T.set(ks.O);comp(T,B2,0);return out(T,o)}
  function pbkdf2(pass,salt,iter,blocks){const ks=hkey(pass),res=new Uint8Array(32*blocks),U=new Uint8Array(32);
    for(let b=1;b<=blocks;b++){const first=new Uint8Array(salt.length+4);first.set(salt);first[salt.length+3]=b;
      const u=hmac(ks,first),t=u.slice();U.set(u);
      for(let j=1;j<iter;j++){small(ks,U,32,U);for(let i=0;i<32;i++)t[i]^=U[i]}
      res.set(t,(b-1)*32)}
    return res}
  /* AES (FIPS-197): S-box and the four round tables are computed, not typed in */
  const S=new Uint8Array(256),T0=new Int32Array(256),T1=new Int32Array(256),T2=new Int32Array(256),T3=new Int32Array(256);
  {let p=1,q=1;do{p=(p^(p<<1)^(p&128?0x1b:0))&255;q^=q<<1;q^=q<<2;q^=q<<4;q&=255;if(q&128)q^=9;
      S[p]=(q^((q<<1|q>>>7)&255)^((q<<2|q>>>6)&255)^((q<<3|q>>>5)&255)^((q<<4|q>>>4)&255)^0x63)&255}while(p!==1);S[0]=0x63;
    for(let i=0;i<256;i++){const s=S[i],s2=(s<<1^(s&128?0x1b:0))&255,t=s2<<24|s<<16|s<<8|(s2^s);
      T0[i]=t;T1[i]=t>>>8|t<<24;T2[i]=t>>>16|t<<16;T3[i]=t>>>24|t<<8}}
  const sub=w=>S[w>>>24]<<24|S[w>>>16&255]<<16|S[w>>>8&255]<<8|S[w&255];
  /* round keys for a 16-, 24- or 32-byte key (the bundle uses 32 bytes: AES-256, 14 rounds) */
  function aesKey(key){const nk=key.length>>2,nr=nk+6,w=new Int32Array(4*(nr+1));
    for(let i=0;i<nk;i++)w[i]=key[4*i]<<24|key[4*i+1]<<16|key[4*i+2]<<8|key[4*i+3];
    for(let i=nk,rc=1;i<w.length;i++){let t=w[i-1];
      if(i%nk===0){t=sub(t<<8|t>>>24)^rc<<24;rc=(rc<<1^(rc&128?0x1b:0))&255}else if(nk>6&&i%nk===4)t=sub(t);
      w[i]=w[i-nk]^t}
    return{w,nr}}
  /* encrypt one 16-byte block: b[bo..] -> o[oo..] */
  function aesBlock(rk,b,bo,o,oo){const w=rk.w,nr=rk.nr;
    let a=(b[bo]<<24|b[bo+1]<<16|b[bo+2]<<8|b[bo+3])^w[0],c=(b[bo+4]<<24|b[bo+5]<<16|b[bo+6]<<8|b[bo+7])^w[1],
        d=(b[bo+8]<<24|b[bo+9]<<16|b[bo+10]<<8|b[bo+11])^w[2],e=(b[bo+12]<<24|b[bo+13]<<16|b[bo+14]<<8|b[bo+15])^w[3],k=4;
    for(let r=1;r<nr;r++,k+=4){
      const a2=T0[a>>>24]^T1[c>>>16&255]^T2[d>>>8&255]^T3[e&255]^w[k],c2=T0[c>>>24]^T1[d>>>16&255]^T2[e>>>8&255]^T3[a&255]^w[k+1],
            d2=T0[d>>>24]^T1[e>>>16&255]^T2[a>>>8&255]^T3[c&255]^w[k+2],e2=T0[e>>>24]^T1[a>>>16&255]^T2[c>>>8&255]^T3[d&255]^w[k+3];
      a=a2;c=c2;d=d2;e=e2}
    const f=[(S[a>>>24]<<24|S[c>>>16&255]<<16|S[d>>>8&255]<<8|S[e&255])^w[k],(S[c>>>24]<<24|S[d>>>16&255]<<16|S[e>>>8&255]<<8|S[a&255])^w[k+1],
             (S[d>>>24]<<24|S[e>>>16&255]<<16|S[a>>>8&255]<<8|S[c&255])^w[k+2],(S[e>>>24]<<24|S[a>>>16&255]<<16|S[c>>>8&255]<<8|S[d&255])^w[k+3]];
    for(let i=0;i<4;i++){const v=f[i];o[oo++]=v>>>24;o[oo++]=v>>>16&255;o[oo++]=v>>>8&255;o[oo++]=v&255}return o}
  /* AES-256 in counter mode (NIST SP 800-38A): counter block = 12-byte nonce || 32-bit block number from 0.
     XORs data with the keystream, so the same call encrypts and decrypts. Same output as Node's 'aes-256-ctr'. */
  function stream(encKey,nonce,data){const rk=aesKey(encKey),m=new Uint8Array(16),blk=new Uint8Array(16),o=new Uint8Array(data.length);m.set(nonce);
    for(let c=0,p=0;p<data.length;c++){m[12]=c>>>24;m[13]=c>>>16&255;m[14]=c>>>8&255;m[15]=c&255;aesBlock(rk,m,0,blk,0);
      const n=Math.min(16,data.length-p);for(let i=0;i<n;i++,p++)o[p]=data[p]^blk[i]}
    return o}
  const cat=(...a)=>{const o=new Uint8Array(a.reduce((s,x)=>s+x.length,0));let p=0;for(const x of a){o.set(x,p);p+=x.length}return o};
  const tag=(macKey,nonce,ct)=>hmac(hkey(macKey),cat(nonce,ct)).slice(0,16);
  const seal=(keys,nonce,plain)=>{const ct=stream(keys.subarray(0,32),nonce,plain);return{ct,tag:tag(keys.subarray(32,64),nonce,ct)}};
  /* returns the plaintext, or null when the code is wrong or the data was altered */
  function open(keys,nonce,ct,tg){const t=tag(keys.subarray(32,64),nonce,ct);let d=0;for(let i=0;i<16;i++)d|=t[i]^tg[i];return d?null:stream(keys.subarray(0,32),nonce,ct)}
  const utf8=s=>new TextEncoder().encode(s),text=b=>new TextDecoder().decode(b);
  const b64=b=>{let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));return btoa(s)};
  const unb64=s=>{const r=atob(s),o=new Uint8Array(r.length);for(let i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o};
  /* the code as typed: letters and digits only, upper case, so dashes, spaces and case never matter */
  const norm=c=>String(c).toUpperCase().replace(/[^A-Z0-9]/g,'');
  const keysFor=(code,salt,iter)=>pbkdf2(utf8(norm(code)),salt,iter,2);
  return{sha256,hkey,hmac,pbkdf2,aesKey,aesBlock,stream,seal,open,utf8,text,b64,unb64,norm,keysFor,cat}})();

const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
/* 2026-12-18, speed («سرّعه محليًّا»): the browser's own PBKDF2 (WebCrypto, native and about ten times faster than RL),
   the four subjects at once. Same bytes as RL.keysFor: PBKDF2-HMAC-SHA256(norm(code), salt, iter), 64 bytes.
   Where crypto.subtle is missing or refuses (not a secure context, an old browser), RL does the subjects not done yet. */
const one=(i,k)=>{const hk=RL.hkey(k.subarray(32,64));
  postMessage({i,k:RL.b64(k),id:hex(RL.hmac(hk,RL.utf8('id'))).slice(0,16),fam:hex(RL.hmac(hk,RL.utf8('family'))).slice(0,32),pk:hex(RL.hmac(hk,RL.utf8('parent-pin')))})};
async function fast(code,s){const sub=self.crypto&&self.crypto.subtle;if(!sub)throw new Error('no subtle');
  const base=await sub.importKey('raw',RL.utf8(RL.norm(code)),'PBKDF2',false,['deriveBits']);
  return new Uint8Array(await sub.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:RL.unb64(s.salt),iterations:s.iter},base,512))}
onmessage=async e=>{try{const{code,list}=e.data,done=new Set();
  try{await Promise.all(list.map(async(s,i)=>{const k=await fast(code,s);if(!done.has(i)){done.add(i);one(i,k)}}))}catch(err){}
  list.forEach((s,i)=>{if(!done.has(i)){done.add(i);one(i,RL.keysFor(code,RL.unb64(s.salt),s.iter))}})
}catch(err){postMessage({err:String(err&&err.message||err)})}};
