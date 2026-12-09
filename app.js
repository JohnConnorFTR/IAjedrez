/* ============================================================
   CONFIGURACIÓN DEL EXPERIMENTO
   Cada participante tiene su propia arquitectura, encoder y optimizador.
   Los presupuestos globales (rondas, reloj y MiB por red) son compartidos.
   ============================================================ */
let NET_A_NAME = "Model A";
let NET_A_LAYERS = [128, 64];
let NET_B_NAME = "Model B";
let NET_B_LAYERS = [128, 64];
function defaultNetworkSettings(){
  return {
    optimizer:'SGD', activation:'ReLU', initializer:'He', learningRate:0.002,
    momentum:0.9, beta1:0.9, beta2:0.999, adamEpsilon:1e-8,
    gamma:0.995, lambda:0.70, epsilon:0.12, materialPrior:0.28,
    replayCapacity:1200, trainSteps:8,
    inputs:{mobility:false, ruleState:false, lastMove:false}
  };
}
function cloneNetworkSettings(settings){
  return {...settings,inputs:{...settings.inputs}};
}
let NET_A_SETTINGS=defaultNetworkSettings();
let NET_B_SETTINGS=defaultNetworkSettings();
let SCORE_CHESS_WEIGHT=0.85;
let SCORE_EFFICIENCY_WEIGHT=0.15;
let TRAINING_REFERENCE_SECONDS_PER_ROUND=60;
let VALIDATION_POSITIONS=8;

const PIECES = { P:'♙',N:'♘',B:'♗',R:'♖',Q:'♕',K:'♔',p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚' };
let board=[], turn='w', castling={K:true,Q:true,k:true,q:true}, epTarget=null, halfMove=0, fullMove=1;
let gameOver=false, gameOverMsg='', lastMove=null, posHistory=[];
const sleep = ms => new Promise(resolve=>setTimeout(resolve,ms));

/* ===================== MOTOR DE AJEDREZ ===================== */
function initBoard(){
  board=[
    ['R','N','B','Q','K','B','N','R'],
    ['P','P','P','P','P','P','P','P'],
    [null,null,null,null,null,null,null,null],
    [null,null,null,null,null,null,null,null],
    [null,null,null,null,null,null,null,null],
    [null,null,null,null,null,null,null,null],
    ['p','p','p','p','p','p','p','p'],
    ['r','n','b','q','k','b','n','r']
  ];
  turn='w'; castling={K:true,Q:true,k:true,q:true}; epTarget=null; halfMove=0; fullMove=1;
  gameOver=false; gameOverMsg=''; lastMove=null;
}
function colorOf(p){ if(!p)return null; return p===p.toUpperCase()?'w':'b'; }
function typeOf(p){ return p?p.toUpperCase():null; }
function inBounds(r,c){ return r>=0&&r<8&&c>=0&&c<8; }
function isAttacked(r,c,byColor){
  for(const dc of [-1,1]){
    const pr=r-(byColor==='w'?1:-1), pc=c-dc;
    if(inBounds(pr,pc)){const p=board[pr][pc];if(p&&colorOf(p)===byColor&&typeOf(p)==='P')return true;}
  }
  const kn=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  for(const [dr,dc] of kn){const rr=r+dr,cc=c+dc;if(inBounds(rr,cc)){const p=board[rr][cc];if(p&&colorOf(p)===byColor&&typeOf(p)==='N')return true;}}
  for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
    if(!dr&&!dc)continue;const rr=r+dr,cc=c+dc;
    if(inBounds(rr,cc)){const p=board[rr][cc];if(p&&colorOf(p)===byColor&&typeOf(p)==='K')return true;}
  }
  const lines=[[[-1,0],[1,0],[0,-1],[0,1]],[[-1,-1],[-1,1],[1,-1],[1,1]]];
  for(let li=0;li<2;li++)for(const [dr,dc] of lines[li]){
    let rr=r+dr,cc=c+dc;
    while(inBounds(rr,cc)){
      const p=board[rr][cc];
      if(p){if(colorOf(p)===byColor){const t=typeOf(p);if((li===0&&(t==='R'||t==='Q'))||(li===1&&(t==='B'||t==='Q')))return true;}break;}
      rr+=dr;cc+=dc;
    }
  }
  return false;
}
function findKing(color){const k=color==='w'?'K':'k';for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(board[r][c]===k)return {r,c};return null;}
function inCheck(color){const k=findKing(color);return k?isAttacked(k.r,k.c,color==='w'?'b':'w'):false;}
function pseudoMoves(r,c){
  const p=board[r][c];if(!p)return[];
  const color=colorOf(p),t=typeOf(p),moves=[],enemy=color==='w'?'b':'w';
  const add=(tr,tc,extra={})=>{
    if(!inBounds(tr,tc))return false;const target=board[tr][tc];
    if(target&&typeOf(target)==='K')return false;
    if(target&&colorOf(target)===color)return false;
    if(t==='P'&&(tr===0||tr===7)){for(const promo of ['Q','R','B','N'])moves.push({from:{r,c},to:{r:tr,c:tc},...extra,promo});}
    else moves.push({from:{r,c},to:{r:tr,c:tc},...extra});
    return !target;
  };
  if(t==='P'){
    const dir=color==='w'?1:-1,start=color==='w'?1:6;
    if(inBounds(r+dir,c)&&!board[r+dir][c]){add(r+dir,c);if(r===start&&!board[r+2*dir][c])add(r+2*dir,c,{double:true});}
    for(const dc of [-1,1]){const tr=r+dir,tc=c+dc;if(!inBounds(tr,tc))continue;const target=board[tr][tc];if(target&&colorOf(target)===enemy)add(tr,tc);else if(epTarget&&epTarget.r===tr&&epTarget.c===tc&&board[r][tc]===(color==='w'?'p':'P'))add(tr,tc,{ep:true});}
  } else if(t==='N'){
    for(const [dr,dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]])add(r+dr,c+dc);
  } else if(t==='K'){
    for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;add(r+dr,c+dc);}
    if(color==='w'){
      if(castling.K&&r===0&&c===4&&board[0][7]==='R'&&!board[0][5]&&!board[0][6]&&!isAttacked(0,4,'b')&&!isAttacked(0,5,'b')&&!isAttacked(0,6,'b'))moves.push({from:{r,c},to:{r:0,c:6},castle:'K'});
      if(castling.Q&&r===0&&c===4&&board[0][0]==='R'&&!board[0][3]&&!board[0][2]&&!board[0][1]&&!isAttacked(0,4,'b')&&!isAttacked(0,3,'b')&&!isAttacked(0,2,'b'))moves.push({from:{r,c},to:{r:0,c:2},castle:'Q'});
    }else{
      if(castling.k&&r===7&&c===4&&board[7][7]==='r'&&!board[7][5]&&!board[7][6]&&!isAttacked(7,4,'w')&&!isAttacked(7,5,'w')&&!isAttacked(7,6,'w'))moves.push({from:{r,c},to:{r:7,c:6},castle:'k'});
      if(castling.q&&r===7&&c===4&&board[7][0]==='r'&&!board[7][3]&&!board[7][2]&&!board[7][1]&&!isAttacked(7,4,'w')&&!isAttacked(7,3,'w')&&!isAttacked(7,2,'w'))moves.push({from:{r,c},to:{r:7,c:2},castle:'q'});
    }
  }else{
    const dirs=t==='B'?[[-1,-1],[-1,1],[1,-1],[1,1]]:t==='R'?[[-1,0],[1,0],[0,-1],[0,1]]:[[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]];
    for(const [dr,dc] of dirs){let rr=r+dr,cc=c+dc;while(inBounds(rr,cc)){const target=board[rr][cc];if(target){if(colorOf(target)!==color&&typeOf(target)!=='K')add(rr,cc);break;}add(rr,cc);rr+=dr;cc+=dc;}}
  }
  return moves;
}
function applyMove(m){
  const {from,to}=m,piece=board[from.r][from.c],captured=board[to.r][to.c];
  const snap={from:{...from},to:{...to},piece,captured,prevCastling:{...castling},prevEp:epTarget?{...epTarget}:null,prevHalf:halfMove,prevTurn:turn,prevFull:fullMove,prevLastMove:lastMove?{from:{...lastMove.from},to:{...lastMove.to}}:null,m};
  if(m.ep){const capR=to.r-(colorOf(piece)==='w'?1:-1);board[capR][to.c]=null;}
  if(m.castle){if(m.castle==='K'){board[0][5]=board[0][7];board[0][7]=null;}if(m.castle==='Q'){board[0][3]=board[0][0];board[0][0]=null;}if(m.castle==='k'){board[7][5]=board[7][7];board[7][7]=null;}if(m.castle==='q'){board[7][3]=board[7][0];board[7][0]=null;}}
  board[to.r][to.c]=m.promo?(colorOf(piece)==='w'?m.promo:m.promo.toLowerCase()):piece;board[from.r][from.c]=null;
  if(piece==='K'){castling.K=false;castling.Q=false;}if(piece==='k'){castling.k=false;castling.q=false;}
  if(from.r===0&&from.c===7)castling.K=false;if(from.r===0&&from.c===0)castling.Q=false;if(from.r===7&&from.c===7)castling.k=false;if(from.r===7&&from.c===0)castling.q=false;
  if(to.r===0&&to.c===7)castling.K=false;if(to.r===0&&to.c===0)castling.Q=false;if(to.r===7&&to.c===7)castling.k=false;if(to.r===7&&to.c===0)castling.q=false;
  if(m.double)epTarget={r:from.r+(colorOf(piece)==='w'?1:-1),c:from.c};else epTarget=null;
  if(typeOf(piece)==='P'||captured||m.ep)halfMove=0;else halfMove++;
  if(turn==='b')fullMove++;turn=turn==='w'?'b':'w';lastMove={from:{...from},to:{...to}};
  return snap;
}
function undoMove(snap){
  if(!snap)return;const {from,to,piece,captured}=snap;
  board[from.r][from.c]=piece;board[to.r][to.c]=captured;
  if(snap.m.ep){const capR=to.r-(colorOf(piece)==='w'?1:-1);board[capR][to.c]=colorOf(piece)==='w'?'p':'P';}
  if(snap.m.castle){if(snap.m.castle==='K'){board[0][7]=board[0][5];board[0][5]=null;}if(snap.m.castle==='Q'){board[0][0]=board[0][3];board[0][3]=null;}if(snap.m.castle==='k'){board[7][7]=board[7][5];board[7][5]=null;}if(snap.m.castle==='q'){board[7][0]=board[7][3];board[7][3]=null;}}
  castling=snap.prevCastling;epTarget=snap.prevEp;halfMove=snap.prevHalf;fullMove=snap.prevFull;turn=snap.prevTurn;lastMove=snap.prevLastMove;
}
function legalMoves(r,c){const moves=pseudoMoves(r,c),mover=colorOf(board[r][c]),legal=[];for(const m of moves){const s=applyMove(m);if(!inCheck(mover))legal.push(m);undoMove(s);}return legal;}
function allLegalMoves(color){const res=[];for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=board[r][c];if(p&&colorOf(p)===color)res.push(...legalMoves(r,c));}return res;}
function legalEnPassantExists(){
  if(!epTarget)return false;
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=board[r][c];if(!p||colorOf(p)!==turn||typeOf(p)!=='P')continue;for(const m of pseudoMoves(r,c))if(m.ep){const mover=turn,s=applyMove(m),ok=!inCheck(mover);undoMove(s);if(ok)return true;}}
  return false;
}
function positionKey(){
  let s='';for(let r=0;r<8;r++)for(let c=0;c<8;c++)s+=board[r][c]||'.';s+=turn;
  s+=(castling.K?'K':'')+(castling.Q?'Q':'')+(castling.k?'k':'')+(castling.q?'q':'');
  if(epTarget&&legalEnPassantExists())s+='ep'+epTarget.r+','+epTarget.c;return s;
}
function repetitionCount(key=positionKey()){let n=0;for(const x of posHistory)if(x===key)n++;return n;}

/* ===================== POSICIÓN Y ENTRADAS NEURONALES ===================== */
const PLANE=64,FLAGBASE=1024;
const _mobBuf=[new Uint8Array(64),new Uint8Array(64)];
function mobilityMap(color,buf){
  buf.fill(0);
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const p=board[r][c];if(!p||colorOf(p)!==color)continue;const t=typeOf(p);
    if(t==='P'){const dir=color==='w'?1:-1;if(r+dir>=0&&r+dir<8&&!board[r+dir][c])buf[(r+dir)*8+c]=1;for(const dc of [-1,1]){const rr=r+dir,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8){const tp=board[rr][cc];if(!tp||colorOf(tp)!==color)buf[rr*8+cc]=1;}}}
    else if(t==='N'){for(const [dr,dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8){const tp=board[rr][cc];if(!tp||colorOf(tp)!==color)buf[rr*8+cc]=1;}}}
    else if(t==='K'){for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const rr=r+dr,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8){const tp=board[rr][cc];if(!tp||colorOf(tp)!==color)buf[rr*8+cc]=1;}}}
    else{const dirs=t==='B'?[[-1,-1],[-1,1],[1,-1],[1,1]]:t==='R'?[[-1,0],[1,0],[0,-1],[0,1]]:[[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]];for(const [dr,dc] of dirs){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const tp=board[rr][cc];if(tp){if(colorOf(tp)!==color)buf[rr*8+cc]=1;break;}buf[rr*8+cc]=1;rr+=dr;cc+=dc;}}}
  }
  return buf;
}
function inputDimension(settings){
  const input=settings?.inputs||{};
  return 768+(input.mobility?256:0)+(input.ruleState?14:0)+(input.lastMove?128:0);
}
function encodeSparse(settings){
  const input=settings?.inputs||{mobility:true,ruleState:true,lastMove:false};
  const perspective=turn,active=[];
  // Grupo obligatorio: 12 planos de piezas x 64 casillas.
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const p=board[r][c];if(!p)continue;
    const ti='PNBRQK'.indexOf(typeOf(p)),own=colorOf(p)===perspective,plane=own?ti:6+ti;
    const rr=perspective==='b'?7-r:r,cc=perspective==='b'?7-c:c;
    active.push(plane*64+rr*8+cc);
  }
  let offset=768;
  if(input.mobility){
    const ownMob=mobilityMap(perspective,_mobBuf[0]),oppMob=mobilityMap(perspective==='w'?'b':'w',_mobBuf[1]);
    for(let rr=0;rr<8;rr++)for(let cc=0;cc<8;cc++){
      const r=perspective==='b'?7-rr:rr,c=perspective==='b'?7-cc:cc,k=r*8+c,idx=rr*8+cc,p=board[r][c];
      if(ownMob[k])active.push(offset+idx);
      if(oppMob[k])active.push(offset+64+idx);
      if(p&&colorOf(p)===perspective&&ownMob[k])active.push(offset+128+idx);
      if(p&&colorOf(p)!==perspective&&oppMob[k])active.push(offset+192+idx);
    }
    offset+=256;
  }
  if(input.ruleState){
    if(inCheck(perspective))active.push(offset);
    const ownK=perspective==='w'?castling.K:castling.k,ownQ=perspective==='w'?castling.Q:castling.q;
    const oppK=perspective==='w'?castling.k:castling.K,oppQ=perspective==='w'?castling.q:castling.Q;
    if(ownK)active.push(offset+1);if(ownQ)active.push(offset+2);if(oppK)active.push(offset+3);if(oppQ)active.push(offset+4);
    if(epTarget){active.push(offset+5);active.push(offset+6+epTarget.c);}
    offset+=14;
  }
  if(input.lastMove){
    if(lastMove){
      const fr=perspective==='b'?7-lastMove.from.r:lastMove.from.r,fc=perspective==='b'?7-lastMove.from.c:lastMove.from.c;
      const tr=perspective==='b'?7-lastMove.to.r:lastMove.to.r,tc=perspective==='b'?7-lastMove.to.c:lastMove.to.c;
      active.push(offset+fr*8+fc);active.push(offset+64+tr*8+tc);
    }
  }
  return active;
}

/* ===================== RED NEURONAL ===================== */
function netParams(dims){let n=0;for(let l=1;l<dims.length;l++){const w=dims[l]*dims[l-1];if(!Number.isSafeInteger(w))throw new Error('Una matriz excede el rango seguro.');n+=w+dims[l];if(!Number.isSafeInteger(n))throw new Error('La cantidad de parámetros excede el rango seguro.');}return n;}
function formatParams(n){if(n>=1e6)return(n/1e6).toFixed(2)+' M';if(n>=1e3)return(n/1e3).toFixed(1)+' k';return String(n);}
function optimizerMultiplier(settings){return settings.optimizer==='Adam'?3:settings.optimizer==='Momentum'?2:1;}
function estimateNetMemoryMiB(dims,settings){
  const params=netParams(dims),multiplier=optimizerMultiplier(settings);
  const parameterAndOptimizerBytes=params*Float32Array.BYTES_PER_ELEMENT*multiplier;
  const activationBytes=dims.reduce((sum,n)=>sum+n,0)*Float32Array.BYTES_PER_ELEMENT*3;
  // Estimación conservadora del replay: índices dispersos + objeto/objetivo por muestra.
  const activeEstimate=Math.min(dims[0],600);
  const replayBytes=settings.replayCapacity*(activeEstimate*8+160);
  const layerStructureBytes=Math.max(0,dims.length-1)*4096;
  return (parameterAndOptimizerBytes+activationBytes+replayBytes+layerStructureBytes)/(1024*1024)*1.20+12;
}
function currentSettings(key){return key==='A'?NET_A_SETTINGS:NET_B_SETTINGS;}
function currentLayers(key){return key==='A'?NET_A_LAYERS:NET_B_LAYERS;}
function currentName(key){return key==='A'?NET_A_NAME:NET_B_NAME;}
function setNetworkConfig(key,name,layers,settings){
  if(key==='A'){NET_A_NAME=name;NET_A_LAYERS=layers;NET_A_SETTINGS=cloneNetworkSettings(settings);}
  else{NET_B_NAME=name;NET_B_LAYERS=layers;NET_B_SETTINGS=cloneNetworkSettings(settings);}
}
function buildDims(layers,settings){
  if(!Array.isArray(layers)||layers.length===0)throw new Error('Agregá al menos una capa oculta.');
  if(layers.some(n=>!Number.isSafeInteger(n)||n<1))throw new Error('Cada capa debe ser un entero positivo. No hay un máximo fijo de neuronas: el presupuesto de memoria determina qué arquitectura entra.');
  return[inputDimension(settings),...layers,1];
}
function networkMemoryDescription(key,layers=currentLayers(key),settings=currentSettings(key)){
  try{const dims=buildDims(layers,settings),params=netParams(dims),mib=estimateNetMemoryMiB(dims,settings);return{dims,params,mib,ok:mib<=currentMemoryBudgetMiB()};}
  catch(err){return{error:err.message,ok:false};}
}
function createOptimizerState(net){
  const mode=net.config.optimizer;
  if(mode==='Momentum')return{vW:net.W.map(w=>new Float32Array(w.length)),vB:net.B.map(b=>new Float32Array(b.length))};
  if(mode==='Adam')return{
    mW:net.W.map(w=>new Float32Array(w.length)),vW:net.W.map(w=>new Float32Array(w.length)),
    mB:net.B.map(b=>new Float32Array(b.length)),vB:net.B.map(b=>new Float32Array(b.length))
  };
  return null;
}
function makeNet(dims,settings){
  const config=cloneNetworkSettings(settings),W=[],B=[];
  for(let l=1;l<dims.length;l++){
    const rows=dims[l],cols=dims[l-1],count=rows*cols;
    if(!Number.isSafeInteger(count)||count<1)throw new Error('La matriz '+l+' es demasiado grande.');
    const weights=new Float32Array(count),scale=config.initializer==='Xavier'?Math.sqrt(1/cols):Math.sqrt(2/cols);
    for(let i=0;i<count;i++)weights[i]=(Math.random()*2-1)*scale;
    W.push(weights);B.push(new Float32Array(rows));
  }
  const net={dims,W,B,config,optimizerStep:0,optimizerState:null};
  net.optimizerState=createOptimizerState(net);
  return net;
}
function activateHidden(z,name){
  if(name==='Tanh')return Math.tanh(z);
  if(name==='LeakyReLU')return z>0?z:0.01*z;
  return z>0?z:0;
}
function activationDerivative(z,a,name){
  if(name==='Tanh')return 1-a*a;
  if(name==='LeakyReLU')return z>0?1:0.01;
  return z>0?1:0;
}
function forward(net,active){
  const acts=[active],zs=[];let a=null;
  for(let l=0;l<net.W.length;l++){
    const rows=net.dims[l+1],cols=net.dims[l],weights=net.W[l],z=new Float32Array(rows);z.set(net.B[l]);
    if(l===0){for(const idx of active){if(idx<0||idx>=cols)continue;for(let i=0;i<rows;i++)z[i]+=weights[i*cols+idx];}}
    else{for(let i=0;i<rows;i++){const off=i*cols,end=off+cols;let sum=z[i];for(let j=off;j<end;j++)sum+=weights[j]*a[j-off];z[i]=sum;}}
    zs[l]=z;const out=new Float32Array(rows),last=l===net.W.length-1;
    if(last){for(let i=0;i<rows;i++)out[i]=Math.tanh(z[i]);}
    else{for(let i=0;i<rows;i++)out[i]=activateHidden(z[i],net.config.activation);}
    a=out;acts[l+1]=a;
  }
  return{acts,zs,out:a[0]};
}
function optimizerAdjustment(net,layer,index,gradient,isBias,step,lr){
  const mode=net.config.optimizer,state=net.optimizerState;
  if(mode==='SGD')return lr*gradient;
  if(mode==='Momentum'){
    const velocity=(isBias?state.vB:state.vW)[layer];
    velocity[index]=net.config.momentum*velocity[index]+gradient;
    return lr*velocity[index];
  }
  const m=(isBias?state.mB:state.mW)[layer],v=(isBias?state.vB:state.vW)[layer];
  const beta1=net.config.beta1,beta2=net.config.beta2;
  m[index]=beta1*m[index]+(1-beta1)*gradient;
  v[index]=beta2*v[index]+(1-beta2)*gradient*gradient;
  const mHat=m[index]/(1-Math.pow(beta1,step)),vHat=v[index]/(1-Math.pow(beta2,step));
  return lr*mHat/(Math.sqrt(vHat)+net.config.adamEpsilon);
}
function train(net,active,target){
  const cache=forward(net,active),L=net.W.length,lr=net.config.learningRate,step=++net.optimizerStep;
  let delta=Float32Array.of((cache.out-target)*(1-cache.out*cache.out));
  for(let l=L-1;l>=0;l--){
    const prev=cache.acts[l],rows=net.dims[l+1],cols=net.dims[l];let dPrev=null;
    if(l>0){const weights=net.W[l],zPrev=cache.zs[l-1],aPrev=cache.acts[l];dPrev=new Float32Array(zPrev.length);for(let j=0;j<zPrev.length;j++){let sum=0;for(let i=0;i<rows;i++)sum+=weights[i*cols+j]*delta[i];dPrev[j]=sum*activationDerivative(zPrev[j],aPrev[j],net.config.activation);}}
    const weights=net.W[l],bias=net.B[l];
    if(l===0){
      for(let i=0;i<rows;i++){const gradient=delta[i];if(gradient){const off=i*cols;for(const idx of prev){const wi=off+idx;weights[wi]-=optimizerAdjustment(net,l,wi,gradient,false,step,lr);}bias[i]-=optimizerAdjustment(net,l,i,gradient,true,step,lr);}}
    }else{
      for(let i=0;i<rows;i++){const off=i*cols;for(let j=0;j<cols;j++){const wi=off+j,gradient=delta[i]*prev[j];if(gradient)weights[wi]-=optimizerAdjustment(net,l,wi,gradient,false,step,lr);}bias[i]-=optimizerAdjustment(net,l,i,delta[i],true,step,lr);}
    }
    if(l>0)delta=dPrev;
  }
  return cache.out;
}

/* ===================== EVALUACIÓN Y REGLAS ===================== */
const VAL={P:1,N:3,B:3,R:5,Q:9,K:0};
function materialEval(color){let s=0;for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=board[r][c];if(!p)continue;const v=VAL[typeOf(p)];s+=colorOf(p)===color?v:-v;}return s/10;}
function piecesOf(color){const pieces=[];for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=board[r][c];if(p&&colorOf(p)===color&&typeOf(p)!=='K')pieces.push({type:typeOf(p),squareColor:(r+c)%2});}return pieces;}
function isDeadPosition(){const all=[...piecesOf('w'),...piecesOf('b')];if(all.length===0)return true;if(all.length===1&&['B','N'].includes(all[0].type))return true;if(all.every(p=>p.type==='B')&&new Set(all.map(p=>p.squareColor)).size===1)return true;return false;}
function canMateByAnySeries(matingColor,defenderColor){const own=piecesOf(matingColor),defender=piecesOf(defenderColor);if(own.length===0)return false;if(own.some(p=>['P','R','Q'].includes(p.type)))return true;if(defender.length>0)return true;const bishops=own.filter(p=>p.type==='B'),knights=own.filter(p=>p.type==='N');if(own.length===1)return false;if(knights.length>=2)return true;if(bishops.length>=1&&knights.length>=1)return true;if(bishops.length>=2&&new Set(bishops.map(p=>p.squareColor)).size>=2)return true;return false;}
function evaluateStatus(){
  const moves=allLegalMoves(turn);
  if(moves.length===0){if(inCheck(turn))return{result:turn==='w'?'b':'w',msg:'¡Jaque mate! Ganan '+(turn==='w'?'Negras':'Blancas')+'.'};return{result:'draw',msg:'Tablas por ahogado.'};}
  if(isDeadPosition())return{result:'draw',msg:'Tablas por posición muerta (FIDE 5.2.2).'};
  if(halfMove>=150)return{result:'draw',msg:'Tablas automáticas por la regla de 75 movimientos (FIDE 9.6.2).'};
  if(repetitionCount()>=5)return{result:'draw',msg:'Tablas automáticas por quintuple repetición (FIDE 9.6.1).'};
  // Política uniforme: si un jugador puede reclamar correctamente 50 movimientos o triple repetición,
  // el motor reclama tablas en su turno. No se altera la regla: se automatiza la decisión de reclamar.
  if(halfMove>=100)return{result:'draw',msg:'Tablas reclamadas por la regla de 50 movimientos (FIDE 9.3).'};
  if(repetitionCount()>=3)return{result:'draw',msg:'Tablas reclamadas por triple repetición (FIDE 9.2).'};
  return null;
}
function timeoutResult(flaggedColor){const winner=flaggedColor==='w'?'b':'w';if(isDeadPosition()||!canMateByAnySeries(winner,flaggedColor))return{result:'draw',msg:'Tablas por caída de bandera: el rival no puede dar mate mediante ninguna serie legal de jugadas (FIDE 6.9).'};return{result:winner,msg:'¡Bandera caída! Ganan '+(winner==='w'?'Blancas':'Negras')+' por tiempo.'};}

/* ===================== RELOJ OFICIAL ===================== */
let clock={w:3600000,b:3600000},activeClock=null,clockStart=0,clockTimer=null,flagged=null;
function baseMs(){return Math.round(Math.max(0.05,Number(savedGlobalSettings.minutes)||60)*60000);}
function currentClock(side){if(activeClock===side)return Math.max(0,clock[side]-(performance.now()-clockStart));return clock[side];}
function resetClocks(){clock.w=baseMs();clock.b=baseMs();flagged=null;updateClockUI();}
function startClock(side){activeClock=side;clockStart=performance.now();if(clockTimer)clearInterval(clockTimer);clockTimer=setInterval(()=>{if(activeClock&&currentClock(activeClock)<=0&&!flagged)flagged=activeClock;updateClockUI();},60);updateClockUI();}
function stopClock(){if(activeClock)clock[activeClock]=currentClock(activeClock);if(clockTimer)clearInterval(clockTimer);clockTimer=null;activeClock=null;updateClockUI();}
function fmtTime(ms){const total=Math.ceil(Math.max(0,ms)/1000),m=Math.floor(total/60),s=total%60;return m+':'+String(s).padStart(2,'0');}
function updateClockUI(){const w=document.getElementById('clockW'),b=document.getElementById('clockB'),lowThreshold=baseMs()*0.1;w.querySelector('.time').textContent=fmtTime(currentClock('w'));b.querySelector('.time').textContent=fmtTime(currentClock('b'));w.classList.toggle('active',activeClock==='w');b.classList.toggle('active',activeClock==='b');w.classList.toggle('low',currentClock('w')<=lowThreshold);b.classList.toggle('low',currentClock('b')<=lowThreshold);}

/* ===================== TABLERO Y PRESENTACIÓN ===================== */
const boardCanvas=document.getElementById('board');
function drawBoard(){const ctx=boardCanvas.getContext('2d'),W=boardCanvas.width,sq=W/8;for(let r=7;r>=0;r--)for(let c=0;c<8;c++){const x=c*sq,y=(7-r)*sq;ctx.fillStyle=((r+c)%2===1)?'#f0d9b5':'#b58863';ctx.fillRect(x,y,sq,sq);if(lastMove&&((lastMove.from.r===r&&lastMove.from.c===c)||(lastMove.to.r===r&&lastMove.to.c===c))){ctx.fillStyle='rgba(255,235,59,.35)';ctx.fillRect(x,y,sq,sq);}const p=board[r][c];if(p){ctx.font='bold '+(sq*.82)+'px "Segoe UI Symbol",serif';ctx.textAlign='center';ctx.textBaseline='middle';const glyph=PIECES[p];ctx.lineWidth=3;ctx.strokeStyle=colorOf(p)==='w'?'#000':'#fff';ctx.strokeText(glyph,x+sq/2,y+sq/2+2);ctx.fillStyle=colorOf(p)==='w'?'#fff':'#000';ctx.fillText(glyph,x+sq/2,y+sq/2+2);}}}
function fitBoard(){const wrap=document.getElementById('boardWrap'),size=Math.max(200,Math.min(wrap.clientWidth,wrap.clientHeight,560));if(size!==boardCanvas.width){boardCanvas.width=size;boardCanvas.height=size;}boardCanvas.style.width=size+'px';boardCanvas.style.height=size+'px';drawBoard();}

/* ===================== ESTADO DEL TORNEO ===================== */
let netA=null,netB=null,running=false,currentAIsWhite=true;
let stats={A:{g:0,e:0,p:0,pts:0,trainingSec:0},B:{g:0,e:0,p:0,pts:0,trainingSec:0}};
let replay={A:[],B:[]};
let history=[];
// Archivo de partidas de este torneo: conserva movimientos y métricas para el informe final.
let completedGames=[];
let capByW=[],capByB=[];
let latestLoss={A:0,B:0},latestValidation={A:0,B:0};
let tournamentTimerInterval=null,tournamentTimerStart=0,tournamentElapsedMs=0;
function formatTournamentElapsed(ms){const total=Math.floor(Math.max(0,ms)/1000),h=Math.floor(total/3600),m=Math.floor((total%3600)/60),sec=total%60;return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':'+String(sec).padStart(2,'0');}
function updateTournamentTimer(){const elapsed=tournamentTimerStart?performance.now()-tournamentTimerStart+tournamentElapsedMs:tournamentElapsedMs;const el=document.getElementById('tournamentElapsed');if(el)el.textContent=formatTournamentElapsed(elapsed);}
function resetTournamentTimer(){if(tournamentTimerInterval)clearInterval(tournamentTimerInterval);tournamentTimerInterval=null;tournamentTimerStart=0;tournamentElapsedMs=0;updateTournamentTimer();}
function startTournamentTimer(){resetTournamentTimer();tournamentTimerStart=performance.now();updateTournamentTimer();tournamentTimerInterval=setInterval(updateTournamentTimer,200);}
function stopTournamentTimer(){if(tournamentTimerStart){tournamentElapsedMs+=performance.now()-tournamentTimerStart;tournamentTimerStart=0;}if(tournamentTimerInterval)clearInterval(tournamentTimerInterval);tournamentTimerInterval=null;updateTournamentTimer();}
function playerName(isA){const name=isA?NET_A_NAME:NET_B_NAME;return String(name??'').trim()||(isA?'Model A':'Model B');}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function updateCompetitorNames(){
  document.getElementById('nameA').textContent=playerName(true);document.getElementById('nameB').textContent=playerName(false);
  document.getElementById('legendNameA').textContent=playerName(true);document.getElementById('legendNameB').textContent=playerName(false);
  updateNetworkDescriptions();
}
function setArchitectureCellText(key,text,title=''){
  const cell=document.getElementById(key==='A'?'netA_desc':'netB_desc');
  if(!cell)return;
  const span=document.createElement('span');
  span.className='archText';
  span.textContent=String(text);
  cell.replaceChildren(span);
  cell.title=title;
  // Mide después de que el navegador haya aplicado el ancho real de la tabla.
  requestAnimationFrame(fitArchitectureCellFonts);
}
function updateNetworkDescriptions(){
  for(const key of ['A','B']){
    const info=networkMemoryDescription(key);
    const inputsWord=window.NNT_I18N?window.NNT_I18N.t('js_inputs'):'entradas';
    const text=info.error?'Configuración inválida':info.dims[0]+' '+inputsWord+' → '+info.dims.slice(1).join('→')+' · '+formatParams(info.params)+' · '+currentSettings(key).optimizer+' · ~'+info.mib.toFixed(1)+' MiB';
    const title=info.ok?'Dentro del presupuesto compartido por red.':'Supera el presupuesto de '+currentMemoryBudgetMiB()+' MiB.';
    setArchitectureCellText(key,text,title);
  }
  fitArchitectureCellFonts();
}
function fitArchitectureCellFonts(){
  document.querySelectorAll('.archCell').forEach(cell=>{
    const text=cell.querySelector('.archText');
    if(!text)return;
    // El tamaño de la celda y de todas las demás columnas nunca cambia.
    let size=12.5;
    text.style.fontSize=size+'px';
    const style=getComputedStyle(cell);
    const available=cell.clientWidth-
      (parseFloat(style.paddingLeft)||0)-
      (parseFloat(style.paddingRight)||0);
    if(available<=0)return;
    const minSize=5.5;
    while(text.getBoundingClientRect().width>available+0.5 && size>minSize){
      size=Math.max(minSize,size-0.25);
      text.style.fontSize=size+'px';
    }
  });
}

let activeNetworkEditor=null;
const networkDrafts={A:null,B:null};
let savedGlobalSettings={rounds:10,minutes:60,memoryMiB:250};
function showModal(id){const el=document.getElementById(id);if(el){el.hidden=false;const first=el.querySelector('input:not([type=checkbox]),select');if(first)setTimeout(()=>first.focus(),0);}}
function closeModal(id){
  const el=document.getElementById(id);if(el)el.hidden=true;
  if(id==='globalSettingsModal'){
    document.getElementById('rounds').value=savedGlobalSettings.rounds;
    document.getElementById('base').value=savedGlobalSettings.minutes;
    document.getElementById('memoryBudget').value=savedGlobalSettings.memoryMiB;
    renderGlobalMemorySummary();updateNetworkDescriptions();
  }
}
function currentMemoryBudgetMiB(){return Math.max(32,Number(document.getElementById('memoryBudget')?.value)||savedGlobalSettings.memoryMiB||250);}
function updateGlobalConfigSummary(){
  const el=document.getElementById('globalConfigSummary');
  if(!el)return;
  const rounds=savedGlobalSettings.rounds;
  const minutes=savedGlobalSettings.minutes;
  const memory=savedGlobalSettings.memoryMiB;
  const t=window.NNT_I18N?window.NNT_I18N.t:(k=>k);
  el.textContent=rounds+' '+t('js_rounds_word')+' · '+minutes+' '+t('js_min_player')+' · '+memory+' MiB '+t('js_per_net');
  el.title=el.textContent;
}
function renderGlobalMemorySummary(){
  const budget=currentMemoryBudgetMiB(),parts=[];let allOk=true;
  for(const key of ['A','B']){
    const info=networkMemoryDescription(key);
    if(info.error){parts.push(`${key} · ${escapeHtml(currentName(key))}: ${escapeHtml(info.error)}`);allOk=false;}
    else{parts.push(`${key} · ${escapeHtml(currentName(key))}: ${info.mib.toFixed(1)} / ${budget} MiB ${info.ok?'✓':'— supera el límite'}`);if(!info.ok)allOk=false;}
  }
  const box=document.getElementById('globalMemorySummary');
  const estTitle=window.NNT_I18N?window.NNT_I18N.t('t_ram_est_title'):'Estimación por participante';
  box.innerHTML='<strong>'+estTitle+'</strong><br>'+parts.join('<br>');
  box.classList.toggle('warning',!allOk);box.classList.toggle('good',allOk);
}
function openGlobalSettings(){
  if(running)return;
  document.getElementById('rounds').value=savedGlobalSettings.rounds;
  document.getElementById('base').value=savedGlobalSettings.minutes;
  document.getElementById('memoryBudget').value=savedGlobalSettings.memoryMiB;
  document.getElementById('advChessWeight').value=SCORE_CHESS_WEIGHT;
  document.getElementById('advEffWeight').value=SCORE_EFFICIENCY_WEIGHT;
  document.getElementById('advTrainRef').value=TRAINING_REFERENCE_SECONDS_PER_ROUND;
  document.getElementById('advValPos').value=VALIDATION_POSITIONS;
  renderGlobalMemorySummary();showModal('globalSettingsModal');
}
function saveGlobalSettings(){
  const rounds=Number(document.getElementById('rounds').value),minutes=Number(document.getElementById('base').value),memory=Number(document.getElementById('memoryBudget').value);
  if(!Number.isSafeInteger(rounds)||rounds<1){document.getElementById('globalMemorySummary').textContent='La cantidad de rondas debe ser un entero positivo.';document.getElementById('globalMemorySummary').classList.add('warning');return;}
  if(!Number.isFinite(minutes)||minutes<=0||minutes>600){document.getElementById('globalMemorySummary').textContent='Corregí el reloj: debe ser mayor a 0 y hasta 600 minutos.';document.getElementById('globalMemorySummary').classList.add('warning');return;}
  if(!Number.isFinite(memory)||memory<32||memory>4096){document.getElementById('globalMemorySummary').textContent='Corregí la memoria: debe estar entre 32 y 4096 MiB por red.';document.getElementById('globalMemorySummary').classList.add('warning');return;}
  const candidates=['A','B'].map(key=>({key,info:networkMemoryDescription(key,currentLayers(key),currentSettings(key))}));
  const over=candidates.find(({info})=>info.error||info.mib>memory);
  if(over){const msg=over.info.error||`${currentName(over.key)} necesita aproximadamente ${over.info.mib.toFixed(1)} MiB`;
    document.getElementById('globalMemorySummary').textContent=msg+`. El límite propuesto es ${memory} MiB por red. Aumentalo o reducí la configuración de ese participante antes de guardar.`;
    document.getElementById('globalMemorySummary').classList.add('warning');return;}
  const chessW=Number(document.getElementById('advChessWeight').value),effW=Number(document.getElementById('advEffWeight').value),trainRef=Number(document.getElementById('advTrainRef').value),valPos=Number(document.getElementById('advValPos').value);
  if(!Number.isFinite(chessW)||chessW<0||chessW>1||!Number.isFinite(effW)||effW<0||effW>1||Math.abs((chessW+effW)-1)>0.001){document.getElementById('globalMemorySummary').textContent='Los pesos de ajedrez y eficiencia deben estar entre 0 y 1 y sumar 1 (100%).';document.getElementById('globalMemorySummary').classList.add('warning');return;}
  if(!Number.isFinite(trainRef)||trainRef<1||trainRef>3600){document.getElementById('globalMemorySummary').textContent='La referencia de entrenamiento debe estar entre 1 y 3600 segundos.';document.getElementById('globalMemorySummary').classList.add('warning');return;}
  if(!Number.isSafeInteger(valPos)||valPos<1||valPos>128){document.getElementById('globalMemorySummary').textContent='Las posiciones de validación deben ser un entero entre 1 y 128.';document.getElementById('globalMemorySummary').classList.add('warning');return;}
  SCORE_CHESS_WEIGHT=chessW;SCORE_EFFICIENCY_WEIGHT=effW;TRAINING_REFERENCE_SECONDS_PER_ROUND=trainRef;VALIDATION_POSITIONS=valPos;
  savedGlobalSettings={rounds,minutes,memoryMiB:memory};
  if(!running)resetClocks();
  closeModal('globalSettingsModal');updateNetworkDescriptions();updateGlobalConfigSummary();
}
function networkModal(key){return document.getElementById(key==='A'?'networkAModal':'networkBModal');}
function collectDraftLayers(key){
  const wrap=document.getElementById(key==='A'?'networkALayers':'networkBLayers');
  return Array.from(wrap.querySelectorAll('input[data-layer-value]')).map(input=>input.value.trim()===''?NaN:Number(input.value));
}
function readNetworkDraft(key){
  const modal=networkModal(key),get=name=>modal.querySelector(`[data-setting="${name}"]`),num=name=>get(name).value.trim()===''?NaN:Number(get(name).value);
  return{
    name:get('name').value.trim(),layers:collectDraftLayers(key),settings:{
      optimizer:get('optimizer').value,activation:get('activation').value,initializer:get('initializer').value,
      learningRate:num('learningRate'),momentum:num('momentum'),beta1:num('beta1'),beta2:num('beta2'),adamEpsilon:num('adamEpsilon'),
      gamma:num('gamma'),lambda:num('lambda'),epsilon:num('epsilon'),materialPrior:num('materialPrior'),
      trainSteps:num('trainSteps'),replayCapacity:num('replayCapacity'),
      inputs:{
        mobility:modal.querySelector('[data-input-group="mobility"]').checked,
        ruleState:modal.querySelector('[data-input-group="ruleState"]').checked,
        lastMove:modal.querySelector('[data-input-group="lastMove"]').checked
      }
    }
  };
}
function populateNetworkModal(key,draft){
  const modal=networkModal(key),settings=draft.settings,get=name=>modal.querySelector(`[data-setting="${name}"]`);
  get('name').value=draft.name;
  for(const prop of ['optimizer','activation','initializer','learningRate','momentum','beta1','beta2','adamEpsilon','gamma','lambda','epsilon','materialPrior','trainSteps','replayCapacity'])get(prop).value=settings[prop];
  modal.querySelector('[data-input-group="mobility"]').checked=settings.inputs.mobility;
  modal.querySelector('[data-input-group="ruleState"]').checked=settings.inputs.ruleState;
  modal.querySelector('[data-input-group="lastMove"]').checked=settings.inputs.lastMove;
  renderNetworkLayerEditor(key);updateOptimizerFields(key);updateNetworkEditorPreview(key);
}
function validateNetworkDraft(draft){
  if(!draft.name)return'Ingresá un nombre para el participante.';
  if(draft.name.length>10)return'El nombre del participante no puede superar los 10 caracteres.';
  if(!draft.layers.length)return'Agregá al menos una capa oculta.';
  const invalidLayer=draft.layers.findIndex(n=>!Number.isSafeInteger(n)||n<1);
  if(invalidLayer!==-1)return`Capa oculta ${invalidLayer+1}: ingresá un entero positivo. No existe un máximo fijo de neuronas; el límite real es la memoria disponible.`;
  const c=draft.settings;
  if(!['SGD','Momentum','Adam'].includes(c.optimizer))return'Optimizador no reconocido. Elegí SGD, Momentum o Adam.';
  if(!['ReLU','LeakyReLU','Tanh'].includes(c.activation))return'Función de activación no reconocida.';
  if(!['He','Xavier'].includes(c.initializer))return'Inicialización de pesos no reconocida.';
  const ranges=[['learningRate',c.learningRate,0.000001,1],['gamma',c.gamma,0,1],['lambda',c.lambda,0,1],['epsilon',c.epsilon,0,1],['materialPrior',c.materialPrior,0,2],['trainSteps',c.trainSteps,1,1000],['replayCapacity',c.replayCapacity,1,20000]];
  for(const [name,value,min,max] of ranges){if(!Number.isFinite(value)||value<min||value>max)return`Revisá el parámetro ${name}: debe estar entre ${min} y ${max}.`;if(['trainSteps','replayCapacity'].includes(name)&&!Number.isInteger(value))return`${name} debe ser un número entero.`;}
  if(c.optimizer==='Momentum'&&(!Number.isFinite(c.momentum)||c.momentum<0||c.momentum>=1))return'Momentum debe estar entre 0 y menos de 1.';
  if(c.optimizer==='Adam'){
    if(!(c.beta1>0&&c.beta1<1))return'Adam β1 debe estar entre 0 y 1.';
    if(!(c.beta2>0&&c.beta2<1))return'Adam β2 debe estar entre 0 y 1.';
    if(!(c.adamEpsilon>0&&c.adamEpsilon<=0.1))return'Adam epsilon debe ser mayor que 0 y no superar 0,1.';
  }
  return'';
}
function updateOptimizerFields(key){
  const modal=networkModal(key),optimizer=modal.querySelector('[data-setting="optimizer"]').value;
  modal.querySelectorAll('[data-optimizer-only]').forEach(el=>{el.style.display=el.dataset.optimizerOnly===optimizer?'flex':'none';});
}
function updateNetworkEditorPreview(key){
  const modal=networkModal(key),draft=readNetworkDraft(key),summary=document.getElementById(key==='A'?'networkASummary':'networkBSummary'),validation=document.getElementById(key==='A'?'networkAValidation':'networkBValidation'),save=document.getElementById(key==='A'?'saveNetworkA':'saveNetworkB');
  const t=window.NNT_I18N?window.NNT_I18N.t:(k=>k);
  const inputDim=inputDimension(draft.settings);
  modal.querySelector('[data-input-summary]').textContent=`${t('t_total_inputs')}: ${inputDim} (768 ${t('t_req_word')} + ${inputDim-768} ${t('t_opt_word')}).`;
  const error=validateNetworkDraft(draft);
  if(error){summary.textContent='Configuración pendiente de corregir.';summary.classList.add('warning');summary.classList.remove('good');validation.textContent=error;save.disabled=true;return false;}
  try{
    const dims=buildDims(draft.layers,draft.settings),params=netParams(dims),mib=estimateNetMemoryMiB(dims,draft.settings),budget=currentMemoryBudgetMiB();
    const optimizerInfo=draft.settings.optimizer==='Adam'?t('t_opt_adam_info'):draft.settings.optimizer==='Momentum'?t('t_opt_mom_info'):t('t_opt_sgd_info');
    summary.textContent=`${t('t_net_arch')}: ${dims.join(' → ')} · ${formatParams(params)} · ${mib.toFixed(1)} / ${budget} MiB · ${optimizerInfo}. `+(mib>budget?t('t_over_budget'):t('t_within_budget'));
    summary.classList.toggle('warning',mib>budget);summary.classList.toggle('good',mib<=budget);
    validation.textContent=mib>budget?'Reducí las capas, el replay o elegí un optimizador menos costoso; o aumentá el presupuesto global.':'';
    save.disabled=mib>budget;return mib<=budget;
  }catch(err){summary.textContent='No se puede calcular esta configuración.';summary.classList.add('warning');summary.classList.remove('good');validation.textContent=err.message;save.disabled=true;return false;}
}
function renderNetworkLayerEditor(key){
  const t=window.NNT_I18N?window.NNT_I18N.t:(k=>k);
  const wrap=document.getElementById(key==='A'?'networkALayers':'networkBLayers'),draft=networkDrafts[key];
  wrap.innerHTML=draft.layers.map((size,index)=>`<div class="layerRow"><label for="${key.toLowerCase()}_layer_${index}">${t('t_layer_n')} ${index+1}</label><input id="${key.toLowerCase()}_layer_${index}" data-layer-value type="number" min="1" step="1" required value="${Number.isFinite(size)?size:''}" aria-label="${t('t_layer_n')} ${index+1}"><button type="button" class="removeLayer" data-remove-layer="${index}" ${draft.layers.length<=1?'disabled':''}>${t('t_remove')}</button></div>`).join('')+`<button type="button" class="addLayer" data-add-layer="1">${t('t_add_layer')}</button>`;
  wrap.querySelectorAll('[data-layer-value]').forEach(input=>{input.title='Neuronas de esta capa oculta. Aumentar el valor aumenta capacidad y el tamaño de las matrices conectadas; reducirlo ahorra memoria y tiempo, pero puede limitar lo que aprende.';input.setAttribute('aria-description',input.title);});
  wrap.querySelectorAll('[data-remove-layer]').forEach(button=>button.title='Quita esta capa: reduce profundidad, parámetros y coste de cálculo; también puede reducir la capacidad de representación.');
  const addLayerButton=wrap.querySelector('[data-add-layer]');if(addLayerButton)addLayerButton.title='Agrega una nueva capa oculta: aumenta profundidad y capacidad potencial, junto con memoria y coste de cálculo.';
  wrap.oninput=()=>updateNetworkEditorPreview(key);
  wrap.onclick=event=>{
    const remove=event.target.closest('[data-remove-layer]');
    if(remove){
      const index=Number(remove.dataset.removeLayer);
      // Antes de quitar una capa, sincroniza TODOS los campos editados del modal.
      // Así no se pierden cambios todavía no guardados en otras capas ni ajustes.
      const current=readNetworkDraft(key);
      if(current.layers.length>1&&Number.isInteger(index)&&index>=0&&index<current.layers.length){
        networkDrafts[key]=current;
        current.layers.splice(index,1);
        renderNetworkLayerEditor(key);
        updateNetworkEditorPreview(key);
      }
      return;
    }
    if(event.target.closest('[data-add-layer]')){const current=readNetworkDraft(key);networkDrafts[key]=current;current.layers.push(128);renderNetworkLayerEditor(key);updateNetworkEditorPreview(key);}
  };
}
function openNetworkModal(key){
  if(running)return;
  activeNetworkEditor=key;
  networkDrafts[key]={name:currentName(key),layers:currentLayers(key).slice(),settings:cloneNetworkSettings(currentSettings(key))};
  populateNetworkModal(key,networkDrafts[key]);
  showModal(key==='A'?'networkAModal':'networkBModal');
}
function saveNetworkConfig(key){
  const draft=readNetworkDraft(key),validation=document.getElementById(key==='A'?'networkAValidation':'networkBValidation');
  const error=validateNetworkDraft(draft);if(error){validation.textContent=error;updateNetworkEditorPreview(key);return;}
  try{
    const dims=buildDims(draft.layers,draft.settings),mib=estimateNetMemoryMiB(dims,draft.settings),budget=currentMemoryBudgetMiB();
    if(!Number.isFinite(mib)||mib>budget){validation.textContent=`Esta configuración necesita ${Number.isFinite(mib)?mib.toFixed(1):'más memoria de la estimable'} MiB y el presupuesto común es ${budget} MiB por red.`;updateNetworkEditorPreview(key);return;}
    setNetworkConfig(key,draft.name,draft.layers,draft.settings);
    updateCompetitorNames();updateNetworkDescriptions();renderGlobalMemorySummary();
    closeModal(key==='A'?'networkAModal':'networkBModal');
  }catch(err){validation.textContent='No se pudo guardar: '+err.message;updateNetworkEditorPreview(key);}
}
function networkDraftJSON(draft){
  const s=draft.settings;
  const inputs={
    piecePlanes:true,
    mobility:!!s.inputs.mobility,
    ruleState:!!s.inputs.ruleState,
    lastMove:!!s.inputs.lastMove
  };
  return {
    schemaVersion:2,
    participant:{
      name:draft.name,
      architecture:{
        type:'MLP',
        inputUnits:inputDimension(s),
        hiddenLayers:draft.layers.slice(),
        hiddenActivation:s.activation,
        outputUnits:1,
        outputActivation:'tanh',
        weightInitializer:s.initializer
      },
      inputs,
      optimizer:{
        type:s.optimizer,
        learningRate:s.learningRate,
        momentum:s.momentum,
        beta1:s.beta1,
        beta2:s.beta2,
        epsilon:s.adamEpsilon
      },
      learning:{
        updatesPerGame:s.trainSteps,
        replayCapacity:s.replayCapacity,
        gamma:s.gamma,
        lambda:s.lambda,
        explorationEpsilon:s.epsilon,
        materialPrior:s.materialPrior
      }
    }
  };
}
function normalizeImportedNetworkJSON(parsed,currentDraft){
  if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw new Error('El JSON debe contener un objeto.');

  // Esquema completo v2: exige que estén presentes todas las opciones controlables de la red.
  if(parsed.schemaVersion===2){
    const p=parsed.participant;
    if(!p||typeof p!=='object'||Array.isArray(p))throw new Error('Falta el objeto "participant".');
    const a=p.architecture, i=p.inputs, o=p.optimizer, l=p.learning;
    if(!a||typeof a!=='object'||!i||typeof i!=='object'||!o||typeof o!=='object'||!l||typeof l!=='object')
      throw new Error('El JSON completo necesita "architecture", "inputs", "optimizer" y "learning".');
    if(a.type!=='MLP')throw new Error('Esta versión del laboratorio admite architecture.type = "MLP".');
    if(!Array.isArray(a.hiddenLayers)||a.hiddenLayers.length===0)throw new Error('architecture.hiddenLayers debe contener al menos una capa.');
    if(a.outputUnits!==1||a.outputActivation!=='tanh')throw new Error('La salida actual del motor es fija: una neurona con activación tanh.');
    if(i.piecePlanes!==true)throw new Error('inputs.piecePlanes debe ser true: los planos de piezas son obligatorios.');
    for(const field of ['mobility','ruleState','lastMove'])if(typeof i[field]!=='boolean')throw new Error(`Falta inputs.${field} o no es booleano.`);
    const requiredOptimizer=['type','learningRate','momentum','beta1','beta2','epsilon'];
    for(const field of requiredOptimizer)if(!Object.prototype.hasOwnProperty.call(o,field))throw new Error(`Falta optimizer.${field}.`);
    const requiredLearning=['updatesPerGame','replayCapacity','gamma','lambda','explorationEpsilon','materialPrior'];
    for(const field of requiredLearning)if(!Object.prototype.hasOwnProperty.call(l,field))throw new Error(`Falta learning.${field}.`);
    const draft={
      name:String(p.name??'').trim(),
      layers:a.hiddenLayers.map(value=>typeof value==='number'?value:NaN),
      settings:{
        optimizer:o.type,
        activation:a.hiddenActivation,
        initializer:a.weightInitializer,
        learningRate:Number(o.learningRate),
        momentum:Number(o.momentum),
        beta1:Number(o.beta1),
        beta2:Number(o.beta2),
        adamEpsilon:Number(o.epsilon),
        trainSteps:Number(l.updatesPerGame),
        replayCapacity:Number(l.replayCapacity),
        gamma:Number(l.gamma),
        lambda:Number(l.lambda),
        epsilon:Number(l.explorationEpsilon),
        materialPrior:Number(l.materialPrior),
        inputs:{mobility:i.mobility,ruleState:i.ruleState,lastMove:i.lastMove}
      }
    };
    const expectedInputs=inputDimension(draft.settings);
    if(!Number.isSafeInteger(a.inputUnits)||a.inputUnits!==expectedInputs)
      throw new Error(`architecture.inputUnits debe ser ${expectedInputs}, según los grupos de entradas seleccionados.`);
    const error=validateNetworkDraft(draft);
    if(error)throw new Error(error);
    return draft;
  }

  // Compatibilidad con JSON v1 utilizado en versiones anteriores del laboratorio.
  const root=parsed.network||parsed.participant||parsed;
  const architecture=root.architecture&&typeof root.architecture==='object'?root.architecture:{};
  const layers=root.layers??architecture.hiddenLayers??architecture.layers;
  if(!Array.isArray(layers)||layers.length===0)throw new Error('Falta "layers": agregá un array con al menos una capa oculta.');
  const rawSettings=root.settings||root.training||{};
  if(typeof rawSettings!=='object'||Array.isArray(rawSettings))throw new Error('"settings" debe ser un objeto.');
  const rawInputs=root.inputs??rawSettings.inputs??{};
  if(typeof rawInputs!=='object'||Array.isArray(rawInputs))throw new Error('"inputs" debe ser un objeto.');
  const settings={...currentDraft.settings,...rawSettings,inputs:{...currentDraft.settings.inputs,...rawInputs}};
  delete settings.inputs;
  const mergedInputs={...currentDraft.settings.inputs,...rawInputs};
  for(const name of ['mobility','ruleState','lastMove'])if(typeof mergedInputs[name]!=='boolean')throw new Error(`"inputs.${name}" debe ser true o false.`);
  if(architecture.hiddenActivation)settings.activation=architecture.hiddenActivation;
  if(architecture.weightInitializer)settings.initializer=architecture.weightInitializer;
  const draft={name:String(root.name??root.participantName??currentDraft.name).trim(),layers:layers.map(value=>typeof value==='number'?value:NaN),settings:{...settings,inputs:mergedInputs}};
  const error=validateNetworkDraft(draft);
  if(error)throw new Error(error);
  return draft;
}
function applyNetworkJSON(key){
  const modal=networkModal(key),area=modal.querySelector('[data-json-text]'),status=modal.querySelector('[data-json-status]');
  try{
    const parsed=JSON.parse(area.value);
    const liveDraft=readNetworkDraft(key);
    const draft=normalizeImportedNetworkJSON(parsed,liveDraft);
    networkDrafts[key]=draft;
    populateNetworkModal(key,draft);
    status.textContent='JSON aplicado al borrador. Revisá el presupuesto y guardá el participante para confirmar.';
    status.style.color='#86efac';
    area.value=JSON.stringify(networkDraftJSON(draft),null,2);
    updateNetworkEditorPreview(key);
  }catch(error){status.textContent='No se pudo aplicar el JSON: '+error.message;status.style.color='#fbbf24';}
}
function exportNetworkJSON(key){
  const modal=networkModal(key),area=modal.querySelector('[data-json-text]'),status=modal.querySelector('[data-json-status]');
  const draft=readNetworkDraft(key);
  const error=validateNetworkDraft(draft);
  if(error){status.textContent='No se puede exportar una configuración incompleta: '+error;status.style.color='#fbbf24';return;}
  area.value=JSON.stringify(networkDraftJSON(draft),null,2);
  status.textContent='JSON generado con la configuración visible del participante.';
  status.style.color='#93c5fd';
  area.focus();area.select();
}
async function copyNetworkJSON(key){
  const modal=networkModal(key),area=modal.querySelector('[data-json-text]'),status=modal.querySelector('[data-json-status]');
  exportNetworkJSON(key);
  if(!area.value.trim()||status.textContent.startsWith('No se puede exportar'))return;
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(area.value);status.textContent='JSON copiado al portapapeles.';status.style.color='#86efac';}
    else{area.focus();area.select();status.textContent='JSON seleccionado. Presioná Ctrl+C para copiarlo.';status.style.color='#93c5fd';}
  }catch(_){area.focus();area.select();status.textContent='El navegador no permitió copiar automáticamente. El JSON quedó seleccionado; presioná Ctrl+C.';status.style.color='#93c5fd';}
}

function buildAIDesignPrompt(key){
  const draft=readNetworkDraft(key);
  const budget=Number(savedGlobalSettings.memoryMiB)||250;
  const rounds=Math.max(1,Number(savedGlobalSettings.rounds)||10);
  const minutes=Math.max(1,Number(savedGlobalSettings.minutes)||60);
  const currentLayers=Array.isArray(draft.layers)?draft.layers.slice():[];
  const currentDepth=currentLayers.length;
  const targetLow=Math.round(budget*0.82);
  const targetHigh=Math.round(budget*0.93);
  const targetReplay=Math.max(600,Math.min(8000,rounds*100));
  const totalClockMinutes=rounds*minutes;
  const lines=[
    'ROL Y OBJETIVO',
    'Actuá como investigador/a principal en diseño de redes neuronales, aprendizaje por refuerzo, optimización numérica y evaluación computacional de ajedrez. Tu tarea es diseñar una configuración neuronal competitiva, técnicamente sólida y lista para importar en un laboratorio experimental. No entregues una red mínima, de demostración o deliberadamente pequeña: el diseño debe aprovechar de forma responsable los recursos disponibles.',
    '',
    'QUÉ ES ESTE LABORATORIO',
    'Dos redes neuronales MLP independientes juegan un torneo de ajedrez. La competición evalúa qué diseño aprende y juega mejor dentro de límites idénticos. Cada red comienza cada torneo con pesos aleatorios nuevos; conserva pesos, estado del optimizador y replay durante ese torneo; al comenzar otro torneo se reinicia por completo. No se transfieren pesos ni experiencias entre torneos.',
    'El motor de ajedrez genera y valida las jugadas legales. La red no genera movimientos ni aplica reglas: recibe una codificación numérica del tablero desde la perspectiva del jugador al que le toca mover y devuelve una evaluación escalar tanh entre -1 y +1. El motor prueba posiciones resultantes de jugadas legales, evalúa cada una y combina la predicción con una preferencia material. No hay búsqueda profunda de árbol ni simulación de respuestas múltiples.',
    'Cada participante usa su propio tiempo de reloj durante sus turnos de ajedrez. El reloj se reinicia en cada partida. El entrenamiento ocurre entre partidas y no descuenta el reloj oficial; sin embargo, su duración real se mide y afecta al componente de eficiencia del puntaje experimental.',
    '',
    'IDENTIDAD DEL PARTICIPANTE — SIN NOMBRES DE EJEMPLO',
    'participant.name debe identificarte a vos, el sistema/modelo que está generando esta respuesta, únicamente si conocés tu identidad con certeza por tu propio contexto de sistema. No deduzcas tu identidad a partir de nombres visibles en la interfaz, conversaciones, participantes, rivales, archivos o instrucciones. No copies ni reutilices nombres ajenos. Si no podés verificar tu identidad, elegí un identificador neutral y honesto para el diseño, sin atribuirte un proveedor o modelo. Máximo estricto: 10 caracteres, contando espacios y símbolos. No incluyas nombres de modelos, proveedores o asistentes en ninguna otra parte de tu respuesta.',
    '',
    'RECURSOS GLOBALES DEL TORNEO — NO MODIFICABLES',
    'Rondas configuradas: '+rounds+'. Se juega exactamente una partida por ronda.',
    'Reloj oficial: '+minutes+' minutos por participante y por partida, sin incremento. El reloj vuelve a ese valor al comenzar cada ronda.',
    'Tiempo máximo teórico de reloj por participante en todo el torneo: '+totalClockMinutes+' minutos, repartidos en '+rounds+' relojes independientes de '+minutes+' minutos.',
    'Presupuesto máximo de memoria estimada: '+budget+' MiB por red. Ambas redes tienen exactamente el mismo límite individual. No podés elevarlo, reducirlo ni agregarlo al JSON.',
    'Puntaje experimental: 85% rendimiento ajedrecístico y 15% eficiencia de entrenamiento. Los puntos de ajedrez son 1 por victoria, 0,5 por empate y 0 por derrota. La eficiencia de entrenamiento se calcula como 100 / (1 + segundos medios de entrenamiento por ronda / 60). El entrenamiento más largo reduce la eficiencia, aunque no consume el reloj oficial.',
    'No agregues al JSON rondas, reloj, presupuesto global, pesos ya entrenados, estado de optimizador, historial del torneo ni datos persistentes. Son recursos o estados gestionados por el laboratorio.',
    '',
    'EXIGENCIA DE DISEÑO: APROVECHÁ LOS RECURSOS',
    'La configuración predeterminada suele ser demasiado pequeña para este experimento. No devuelvas una arquitectura básica ni uses una fracción pequeña de la RAM por comodidad. Diseñá una red de capacidad sustancial, con profundidad y anchura suficientes para aprender representaciones útiles de posiciones de ajedrez.',
    'Objetivo de ocupación: la estimación de memoria del diseño debe quedar preferentemente entre '+targetLow+' y '+targetHigh+' MiB, equivalente al 82–93% del presupuesto de '+budget+' MiB. No superes '+budget+' MiB. No dejes más del 18% del presupuesto sin utilizar salvo que exista una razón técnica concreta relacionada con el coste de evaluación por jugada o el tiempo de entrenamiento; en ese caso acercate todo lo posible al límite sin poner en riesgo la ejecución.',
    'No infles artificialmente el consumo reservando replay vacío: el grueso del presupuesto debe respaldar capacidad neuronal real (pesos y estados del optimizador). Elegí un replay suficiente para el número de rondas y las experiencias esperadas, no un valor arbitrario para aparentar uso de memoria.',
    'Profundidad esperada: proponé normalmente entre 3 y 6 capas ocultas. Podés salir de ese rango solo si tu cálculo demuestra una ventaja clara. La cantidad de capas debe ser DIFERENTE de la configuración que ya tiene este participante, que actualmente contiene '+currentDepth+' capas ocultas. Debés agregar o quitar al menos una capa. No copies tamaños de capas preexistentes.',
    'Ancho: elegí tamaños de neuronas acordes con el presupuesto. No te limites a unas pocas decenas o centenas si el presupuesto permite una red mucho mayor. Evaluá arquitecturas progresivas, anchas al inicio y más compactas hacia la salida, u otras distribuciones justificadas. Calculá el coste de cada matriz densa antes de decidir.',
    'No maximices ciegamente el número de parámetros: la red evalúa muchas jugadas legales por turno. Una arquitectura que ocupa toda la RAM pero tarda demasiado en evaluar movimientos puede perder por reloj. Buscá el mejor equilibrio entre capacidad, coste de inferencia, coste de entrenamiento y margen de memoria.',
    'Debés mostrar ambición de diseño: si tu estimación inicial queda por debajo del 82% del límite, revisá la arquitectura y aumentá de forma razonada el ancho o la profundidad. No entregues la primera solución pequeña que simplemente funciona.',
    '',
    'CÓMO CALCULAR LA MEMORIA — USÁ ESTA ESTIMACIÓN DEL MOTOR',
    'Sea dims = [inputUnits, ...hiddenLayers, 1]. Parámetros = suma, para cada capa consecutiva, de (dimAnterior × dimActual + dimActual). Cada parámetro usa 4 bytes Float32.',
    'Multiplicador total de parámetros y estados: SGD = 1 bloque; Momentum = 2 bloques; Adam = 3 bloques. Esto incluye pesos/sesgos y los estados que necesita el optimizador.',
    'Memoria de parámetros y optimizador = parámetros × 4 × multiplicador.',
    'Memoria temporal estimada de activaciones = suma(dims) × 4 × 3 bytes.',
    'Memoria estimada de replay = replayCapacity × (min(inputUnits, 600) × 8 + 160) bytes.',
    'Estructura de capas = (cantidad de capas densas) × 4096 bytes.',
    'Estimación final del motor en MiB = ((memoriaParámetros + activaciones + replay + estructura) / 1.048.576) × 1,20 + 12.',
    'Calculá esta estimación antes de decidir. Comprobá que sea inferior o igual a '+budget+' MiB. Para el objetivo recomendado, apuntá a '+targetLow+'–'+targetHigh+' MiB. Si Adam consume demasiado, no cambies a SGD automáticamente para liberar memoria: compará el coste de Adam con la posibilidad de ajustar ancho/profundidad y elegí la configuración de mayor capacidad útil.',
    '',
    'ENTRADAS DISPONIBLES — NO INVENTES OTRAS',
    'La dimensión base obligatoria es piecePlanes = true: 768 entradas (12 planos de piezas × 64 casillas), vistas desde el lado al que le toca mover.',
    'Grupo opcional mobility: booleano; si true agrega 256 entradas de mapas de movilidad propia/rival y su relación con las piezas ocupantes.',
    'Grupo opcional ruleState: booleano; si true agrega 14 entradas sobre jaque, derechos de enroque y captura al paso.',
    'Grupo opcional lastMove: booleano; si true agrega 128 entradas que codifican origen y destino de la última jugada.',
    'inputUnits debe ser exactamente 768 + (mobility ? 256 : 0) + (ruleState ? 14 : 0) + (lastMove ? 128 : 0). Máximo disponible: 1166 entradas.',
    'Usá las tres entradas opcionales salvo que tengas un motivo técnico concreto para excluir alguna. No dejes grupos desactivados por copiar los valores predeterminados. Considerá que recibir información más rica puede ayudar a la evaluación, pero también aumenta el coste de entrada y la primera matriz.',
    '',
    'ARQUITECTURA Y FUNCIONES ADMITIDAS',
    'Familia única implementada: MLP totalmente conectada (feed-forward densa). No declares CNN, Transformer, ResNet, atención, convoluciones, conexiones residuales, normalización por lotes, dropout, recurrencia, redes de grafos ni operaciones que el motor no implemente.',
    'architecture.hiddenLayers: array no vacío de enteros positivos. No hay límite fijo de 10.000 neuronas ni máximo fijo de capas; los límites reales son el presupuesto, la seguridad numérica y el tiempo de ejecución del navegador.',
    'architecture.hiddenActivation: ReLU, LeakyReLU o Tanh.',
    'architecture.outputUnits: siempre 1. architecture.outputActivation: siempre tanh.',
    'architecture.weightInitializer: He o Xavier.',
    '',
    'OPTIMIZADORES ADMITIDOS Y PARÁMETROS',
    'optimizer.type: SGD, Momentum o Adam. No elijas SGD por defecto sin evaluar las alternativas. Adam puede acelerar la adaptación pero requiere tres bloques de parámetros en la estimación de memoria; Momentum requiere dos; SGD requiere uno.',
    'optimizer.learningRate: número entre 0.000001 y 1.',
    'optimizer.momentum: número desde 0 inclusive hasta menos de 1.',
    'optimizer.beta1 y optimizer.beta2: números estrictamente entre 0 y 1.',
    'optimizer.epsilon: número mayor que 0 y hasta 0.1. Incluí todos los campos del optimizador incluso cuando no se utilicen en el algoritmo seleccionado.',
    '',
    'ENTRENAMIENTO: NO USES LOS VALORES MÍNIMOS POR DEFECTO',
    'learning.updatesPerGame: entero entre 1 y 1000. La configuración básica actual usa pocas actualizaciones. Para un diseño serio, evaluá normalmente 64–192 actualizaciones por partida, ajustándolas al tamaño de la red, las rondas y el coste real de cada paso. No pongas 8 ni el mínimo por inercia. Más actualizaciones mejoran la oportunidad de aprender, pero elevan el tiempo de entrenamiento y reducen el componente de eficiencia: elegí una cantidad sustancial y razonada.',
    'learning.replayCapacity: entero entre 1 y 20000. Dimensioná el buffer según las experiencias que razonablemente se producirán en '+rounds+' rondas. Como referencia de planificación, evaluá aproximadamente '+targetReplay+' posiciones, y ajustá la capacidad si la duración esperada de las partidas o el horizonte lo justifican. No lo reduzcas al valor mínimo ni lo infles sin necesidad.',
    'learning.gamma: número entre 0 y 1. learning.lambda: número entre 0 y 1. learning.explorationEpsilon: número entre 0 y 1. learning.materialPrior: número entre 0 y 2.',
    'Elegí gamma y lambda pensando en la propagación de resultados hacia posiciones anteriores; epsilon debe conservar exploración útil sin convertir el juego en azar; materialPrior debe ayudar sin dominar la evaluación neuronal. No copies valores predeterminados sin analizarlos.',
    '',
    'COMPROMISO ENTRE MEMORIA, PENSAMIENTO Y APRENDIZAJE',
    'El reloj de '+minutes+' minutos por jugador y por partida limita el coste de inferencia durante los turnos. El entrenamiento entre partidas no consume ese reloj, pero su duración cuenta en la puntuación de eficiencia. Las rondas disponibles son '+rounds+'.',
    'Con pocas rondas, priorizá aprendizaje rápido y una arquitectura que pueda extraer valor de pocos ejemplos. Con muchas rondas, podés aprovechar más capacidad y replay sostenido. No diseñes una red gigantesca que requiera un horizonte de cientos de partidas cuando el torneo es corto.',
    'Pensá en el coste aproximado por posición: la red evalúa cada jugada legal disponible. Evitá que la complejidad densa haga probable agotar el reloj. Aun así, no sacrifiques toda la capacidad por una velocidad innecesaria: el usuario quiere una propuesta exigente que use de forma efectiva el hardware disponible.',
    'No fuerces valores artificialmente pequeños para mejorar el tiempo de entrenamiento ni valores desmesurados para consumir RAM. El objetivo es rendimiento ajedrecístico y aprendizaje real, dentro de los límites medidos.',
    '',
    'RESTRICCIONES DE SALIDA Y JSON',
    'Entregá exclusivamente un objeto JSON válido, sin Markdown, sin bloques de código, sin comentarios y sin texto antes o después.',
    'La raíz debe contener schemaVersion = 2 y participant. Dentro de participant deben existir name, architecture, inputs, optimizer y learning.',
    'architecture debe contener exactamente los campos type, inputUnits, hiddenLayers, hiddenActivation, outputUnits, outputActivation y weightInitializer.',
    'inputs debe contener piecePlanes, mobility, ruleState y lastMove.',
    'optimizer debe contener type, learningRate, momentum, beta1, beta2 y epsilon.',
    'learning debe contener updatesPerGame, replayCapacity, gamma, lambda, explorationEpsilon y materialPrior.',
    'No agregues propiedades no soportadas. Usá números JSON reales, booleanos y strings donde corresponda. No uses null, placeholders ni strings para valores numéricos.',
    'La propiedad participant.name debe ser una cadena de 1 a 10 caracteres y no debe contener una identidad que no puedas verificar. Este prompt no proporciona nombres de ejemplo deliberadamente.',
    '',
    'ESQUELETO DE CAMPOS — COMPLETÁ TODOS LOS VALORES; NO DEVUELVAS LOS PLACEHOLDERS',
    '{',
    '  "schemaVersion": 2,',
    '  "participant": {',
    '    "name": "",',
    '    "architecture": {',
    '      "type": "",',
    '      "inputUnits": 0,',
    '      "hiddenLayers": [],',
    '      "hiddenActivation": "",',
    '      "outputUnits": 1,',
    '      "outputActivation": "tanh",',
    '      "weightInitializer": ""',
    '    },',
    '    "inputs": {',
    '      "piecePlanes": true,',
    '      "mobility": false,',
    '      "ruleState": false,',
    '      "lastMove": false',
    '    },',
    '    "optimizer": {',
    '      "type": "",',
    '      "learningRate": 0,',
    '      "momentum": 0,',
    '      "beta1": 0,',
    '      "beta2": 0,',
    '      "epsilon": 0',
    '    },',
    '    "learning": {',
    '      "updatesPerGame": 0,',
    '      "replayCapacity": 0,',
    '      "gamma": 0,',
    '      "lambda": 0,',
    '      "explorationEpsilon": 0,',
    '      "materialPrior": 0',
    '    }',
    '  }',
    '}',
    '',
    'VALIDACIÓN FINAL ANTES DE RESPONDER',
    '1. La identidad no se infirió ni copió de nombres externos; participant.name tiene entre 1 y 10 caracteres.',
    '2. La cantidad de capas ocultas es distinta de la profundidad actual ('+currentDepth+').',
    '3. La red tiene una arquitectura sustancial, normalmente 3–6 capas ocultas, y no es una configuración mínima.',
    '4. La estimación de memoria usa la fórmula proporcionada y apunta a '+targetLow+'–'+targetHigh+' MiB, sin superar '+budget+' MiB.',
    '5. Se aprovecharon las entradas opcionales salvo motivo técnico concreto.',
    '6. updatesPerGame es una cantidad sustancial y replayCapacity corresponde al horizonte de '+rounds+' rondas.',
    '7. La inferencia por jugada es razonable para un reloj de '+minutes+' minutos por partida.',
    '8. Todos los campos son compatibles con el esquema v2 y no quedan placeholders.',
    'Respondé únicamente con el JSON definitivo.'
  ];
  return lines.join('\n');
}
async function copyAIDesignPrompt(key){
  const modal=networkModal(key),status=modal.querySelector('[data-json-status]');
  const prompt=buildAIDesignPrompt(key);
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText){
      await navigator.clipboard.writeText(prompt);
    }else{
      // Fallback compatible con páginas abiertas localmente (file://): textarea temporal fuera de pantalla.
      const temp=document.createElement('textarea');
      temp.value=prompt;temp.setAttribute('readonly','');
      temp.style.position='fixed';temp.style.left='-10000px';temp.style.top='0';temp.style.opacity='0';
      temp.setAttribute('aria-hidden','true');document.body.appendChild(temp);
      temp.focus();temp.select();
      const copied=document.execCommand&&document.execCommand('copy');
      temp.remove();
      if(!copied)throw new Error('clipboard_unavailable');
    }
    status.textContent='Prompt completo generado y copiado al portapapeles. Pegalo directamente en la IA.';
    status.style.color='#86efac';
  }catch(_){
    status.textContent='El navegador bloqueó el acceso al portapapeles. Permití copiar desde el navegador y volvé a pulsar «Generar prompt para IA».';
    status.style.color='#fbbf24';
  }
}

function setupModalEvents(){
  const globalTitles={rounds:'Cantidad de partidas del torneo. Más rondas dan una muestra más amplia del rendimiento, pero hacen que el experimento dure más.',base:'Tiempo disponible para cada jugador en cada partida. Más minutos permiten evaluar más jugadas y reducen las derrotas por tiempo; menos minutos hacen que la velocidad de inferencia pese más.',memoryBudget:'Presupuesto estimado individual para cada red. Aumentarlo permite arquitecturas o replay mayores, pero exige más memoria del equipo. Es una estimación, no un límite físico impuesto por el navegador.'};
  for(const [id,title] of Object.entries(globalTitles)){const el=document.getElementById(id);if(el){el.title=title;const label=el.closest('label');if(label)label.title=title;}}
  document.getElementById('openHelpModal').addEventListener('click',()=>showModal('helpModal'));
  document.getElementById('openGlobalSettings').addEventListener('click',openGlobalSettings);
  document.getElementById('saveGlobalSettings').addEventListener('click',saveGlobalSettings);
  document.getElementById('editA').addEventListener('click',()=>openNetworkModal('A'));
  document.getElementById('editB').addEventListener('click',()=>openNetworkModal('B'));
  document.getElementById('saveNetworkA').addEventListener('click',()=>saveNetworkConfig('A'));
  document.getElementById('saveNetworkB').addEventListener('click',()=>saveNetworkConfig('B'));
  document.getElementById('memoryBudget').addEventListener('input',renderGlobalMemorySummary);
  document.getElementById('advChessWeight').addEventListener('input',e=>{const v=Number(e.target.value);if(Number.isFinite(v)&&v>=0&&v<=1)document.getElementById('advEffWeight').value=Number((1-v).toFixed(2));});
  document.getElementById('advEffWeight').addEventListener('input',e=>{const v=Number(e.target.value);if(Number.isFinite(v)&&v>=0&&v<=1)document.getElementById('advChessWeight').value=Number((1-v).toFixed(2));});
  for(const key of ['A','B']){
    const modal=networkModal(key);
    modal.addEventListener('input',event=>{if(event.target.matches('[data-setting="optimizer"]'))updateOptimizerFields(key);if(!event.target.matches('[data-json-text]'))updateNetworkEditorPreview(key);});
    modal.addEventListener('change',()=>updateNetworkEditorPreview(key));
    modal.querySelector('[data-json-apply]').addEventListener('click',()=>applyNetworkJSON(key));
    modal.querySelector('[data-json-export]').addEventListener('click',()=>exportNetworkJSON(key));
    modal.querySelector('[data-json-copy]').addEventListener('click',()=>copyNetworkJSON(key));
    modal.querySelector('[data-ai-prompt-generate]').addEventListener('click',()=>copyAIDesignPrompt(key));
  }
  document.querySelectorAll('[data-close-modal]').forEach(btn=>btn.addEventListener('click',()=>closeModal(btn.dataset.closeModal)));
  // El clic sobre el fondo no cierra los modales; solo los controles explícitos y Escape.
  document.addEventListener('keydown',event=>{if(event.key==='Escape')document.querySelectorAll('.modalBackdrop:not([hidden])').forEach(modal=>closeModal(modal.id));});
}
function setConfigurationControlsDisabled(disabled){
  for(const id of ['openGlobalSettings','editA','editB'])document.getElementById(id).disabled=disabled;
  for(const id of ['rounds','base','memoryBudget'])document.getElementById(id).disabled=disabled;
}

function updateRoundLabels(){const t=window.NNT_I18N?window.NNT_I18N.t:(k=>k);document.querySelector('#clockW .name').textContent=playerName(currentAIsWhite)+' · '+t('js_white');document.querySelector('#clockB .name').textContent=playerName(!currentAIsWhite)+' · '+t('js_black');document.querySelector('#capW .capName').textContent=t('t_cap_w');document.querySelector('#capB .capName').textContent=t('t_cap_b');updateCaptured();}
function updateCaptured(){document.querySelector('#capW .capGlyphs').textContent=capByW.map(p=>PIECES[p]).join('');document.querySelector('#capB .capGlyphs').textContent=capByB.map(p=>PIECES[p]).join('');}
function updateStatusText(){if(gameOver){document.getElementById('status').textContent=gameOverMsg;return;}const t=window.NNT_I18N?window.NNT_I18N.t:(k=>k);const name=turn==='w'?playerName(currentAIsWhite):playerName(!currentAIsWhite),cn=turn==='w'?t('js_white'):t('js_black');document.getElementById('status').textContent=t('js_turn_of')+' '+name+' ('+cn+')'+(inCheck(turn)?' · ¡JAQUE!':'');}
function addLog(html){const log=document.getElementById('log'),d=document.createElement('div');d.innerHTML=html;log.appendChild(d);log.scrollTop=log.scrollHeight;}
function paramScore(pts,rounds,trainingSec){if(rounds<=0)return{chess:0,efficiency:0,total:0};const chess=100*(pts/rounds);const avgTraining=trainingSec/rounds;const efficiency=100/(1+(avgTraining/TRAINING_REFERENCE_SECONDS_PER_ROUND));const total=SCORE_CHESS_WEIGHT*chess+SCORE_EFFICIENCY_WEIGHT*efficiency;return{chess,efficiency,total};}
function updateStatsUI(roundsCompleted=history.length){
  for(const [key,prefix] of [['A','a'],['B','b']]){
    const s=stats[key],score=paramScore(s.pts,roundsCompleted,s.trainingSec);
    document.getElementById(prefix+'G').textContent=s.g;document.getElementById(prefix+'E').textContent=s.e;document.getElementById(prefix+'P').textContent=s.p;document.getElementById(prefix+'Pts').textContent=s.pts.toFixed(1);
    document.getElementById(prefix+'Train').textContent=formatDuration(s.trainingSec);document.getElementById(prefix+'Eff').textContent=roundsCompleted?score.efficiency.toFixed(2):'—';document.getElementById(prefix+'Score').textContent=roundsCompleted?score.total.toFixed(2):'—';
  }
}
function formatDuration(sec){if(!Number.isFinite(sec)||sec<0)return'0 s';if(sec<60)return sec.toFixed(2)+' s';return Math.floor(sec/60)+' min '+(sec%60).toFixed(1)+' s';}
function addLogText(text){
  const log=document.getElementById('log'),line=document.createElement('div');
  line.textContent=String(text);log.appendChild(line);log.scrollTop=log.scrollHeight;
}
function renderTournamentFinalReport(rounds,stopped){
  const completed=history.length;
  const a=paramScore(stats.A.pts,completed,stats.A.trainingSec),b=paramScore(stats.B.pts,completed,stats.B.trainingSec);
  addLog('<hr><b>INFORME COMPLETO DEL TORNEO</b>');
  addLogText('Estado: '+(stopped?'detenido por el usuario':'finalizado')+' · Rondas completadas: '+completed+' / '+rounds+' · Tiempo total: '+document.getElementById('tournamentElapsed').textContent);
  addLogText('Configuración global: '+savedGlobalSettings.rounds+' rondas · '+savedGlobalSettings.minutes+' min por jugador · '+savedGlobalSettings.memoryMiB+' MiB por red · sin incremento.');
  addLogText('Participantes: A '+playerName(true)+' ['+NET_A_LAYERS.join('–')+'] · B '+playerName(false)+' ['+NET_B_LAYERS.join('–')+'].');
  for(const game of completedGames){
    const white=game.aWhite?playerName(true):playerName(false),black=game.aWhite?playerName(false):playerName(true);
    const resultText=game.aborted?'SIN RESULTADO (interrumpida)':game.result==='draw'?'TABLAS':game.result==='w'?'1–0':'0–1';
    addLog('<hr><b>PARTIDA '+game.round+' · '+escapeHtml(resultText)+'</b>');
    addLogText('Blancas: '+white+' · Negras: '+black+' · Jugadas: '+(game.moves?.length||0)+' · Final: '+(game.reason||game.msg||'sin detalle'));
    addLogText('Tiempo de pensamiento: '+playerName(true)+' '+formatDuration(game.timeA||0)+' · '+playerName(false)+' '+formatDuration(game.timeB||0));
    if(game.moves?.length){
      addLogText('Secuencia SAN: '+formatSanSequence(game.moves));
      addLogText('Detalle de movimientos (SAN | UCI | competidor | tiempo de cálculo | eventos):');
      for(const move of game.moves){
        const number=move.color==='w'?move.moveNumber+'.':'   '+move.moveNumber+'...';
        const events=move.events?.length?move.events.join(', '):'sin evento especial';
        addLogText('  '+number+' '+move.san+' | '+move.uci+' | '+move.player+' | '+(move.seconds||0).toFixed(4)+' s | '+events);
      }
    }else addLogText('No hubo movimientos registrados.');
    if(game.training){
      addLogText('Aprendizaje posterior: A '+formatDuration(game.training.A.seconds)+' · '+game.training.A.examples+' posiciones · error '+game.training.A.loss.toFixed(5)+'; B '+formatDuration(game.training.B.seconds)+' · '+game.training.B.examples+' posiciones · error '+game.training.B.loss.toFixed(5)+'.');
      addLogText('Validación material: A '+game.validationA.toFixed(5)+' · B '+game.validationB.toFixed(5)+'.');
    }
  }
  addLog('<hr><b>ESTADÍSTICAS ACUMULADAS</b>');
  for(const [key,name,score] of [['A',playerName(true),a],['B',playerName(false),b]]){
    const s=stats[key],m=aggregateGameMetrics(completedGames,key);
    addLogText(name+' · G '+s.g+' · E '+s.e+' · P '+s.p+' · Puntos ajedrez '+s.pts.toFixed(1)+' · Eficiencia '+score.efficiency.toFixed(2)+'/100 · Puntaje experimental '+score.total.toFixed(2)+'/100');
    addLogText('  Pensamiento total '+formatDuration(m.thinkingSec)+' · promedio '+m.meanThinking.toFixed(4)+' s/jugada · jugadas '+m.moves+' · capturas '+m.captures+' · capturas al paso '+m.enPassant+' · enroques '+m.castles+' · coronaciones '+m.promotions+' · jaques '+m.checks+' · mates '+m.mates+'.');
    addLogText('  Entrenamiento total '+formatDuration(s.trainingSec)+' · error última ronda '+(latestLoss[key]||0).toFixed(5)+' · error validación '+(latestValidation[key]||0).toFixed(5)+'.');
  }
  addLog('<b>Resultado ajedrecístico:</b> '+escapeHtml(stats.A.pts>stats.B.pts?playerName(true):stats.B.pts>stats.A.pts?playerName(false):'Empate')+' · '+stats.A.pts.toFixed(1)+' – '+stats.B.pts.toFixed(1)+'.');
  addLog('<b>Resultado experimental:</b> '+escapeHtml(Number(a.total.toFixed(2))>Number(b.total.toFixed(2))?playerName(true):Number(b.total.toFixed(2))>Number(a.total.toFixed(2))?playerName(false):'Empate')+' · '+a.total.toFixed(2)+' – '+b.total.toFixed(2)+'.');
}


/* ===================== SELECCIÓN DE JUGADAS ===================== */
async function chooseMove(net,color,moves,eps,prior){
  if(!moves.length)return null;
  // Epsilon-greedy auténtico: algunas veces elige una jugada legal al azar,
  // no solo reordena la lista antes de evaluar todas.
  if(!running)return null;
  if(eps>0&&Math.random()<eps)return moves[Math.floor(Math.random()*moves.length)];
  let best=null,bestScore=-Infinity;
  for(const m of moves){
    if(!running||currentClock(color)<=0)break;
    const captured=board[m.to.r][m.to.c],snap=applyMove(m);
    const opponentValue=forward(net,encodeSparse(net.config)).out;
    const material=materialEval(color),givesCheck=inCheck(turn);
    let score=-opponentValue+prior*material;
    if(givesCheck){score+=0.08;if(allLegalMoves(turn).length===0)score+=2;}
    const visits=repetitionCount(positionKey());if(visits>0)score-=0.22*visits;
    if(captured)score+=0.015*VAL[typeOf(captured)];
    undoMove(snap);
    if(score>bestScore){bestScore=score;best=m;}
    await sleep(0);
    if(currentClock(color)<=0)break;
  }
  return best;
}

/* ===================== REGISTRO DE JUGADAS ===================== */
const FILE_NAMES='abcdefgh';
function squareName(square){return FILE_NAMES[square.c]+String(square.r+1);}
function moveToUci(move){return squareName(move.from)+squareName(move.to)+(move.promo?move.promo.toLowerCase():'');}
function moveToSan(move){
  const piece=board[move.from.r][move.from.c],type=typeOf(piece);
  const target=board[move.to.r][move.to.c],isCapture=!!target||!!move.ep;
  let san='';
  if(move.castle){san=move.to.c>move.from.c?'O-O':'O-O-O';}
  else{
    if(type==='P'){
      if(isCapture)san+=FILE_NAMES[move.from.c];
    }else{
      san+=type;
      const alternatives=allLegalMoves(turn).filter(other=>
        other.from.r!==move.from.r||other.from.c!==move.from.c
      ).filter(other=>
        other.to.r===move.to.r&&other.to.c===move.to.c&&
        typeOf(board[other.from.r][other.from.c])===type
      );
      if(alternatives.length){
        const sameFile=alternatives.some(other=>other.from.c===move.from.c);
        const sameRank=alternatives.some(other=>other.from.r===move.from.r);
        if(!sameFile)san+=FILE_NAMES[move.from.c];
        else if(!sameRank)san+=String(move.from.r+1);
        else san+=FILE_NAMES[move.from.c]+String(move.from.r+1);
      }
    }
    if(isCapture)san+='x';
    san+=squareName(move.to);
    if(move.promo)san+='='+move.promo.toUpperCase();
  }
  const snapshot=applyMove(move);
  const check=inCheck(turn);
  const mate=check&&allLegalMoves(turn).length===0;
  undoMove(snapshot);
  return san+(mate?'#':check?'+':'');
}
function pieceName(piece){
  const names={P:'peón',N:'caballo',B:'alfil',R:'torre',Q:'dama',K:'rey'};
  return piece?names[typeOf(piece)]||'pieza':'pieza';
}
function moveEvents(move,captured,check,mate){
  const events=[];
  if(captured)events.push('captura de '+pieceName(captured));
  if(move.ep)events.push('captura al paso');
  if(move.castle)events.push(move.to.c>move.from.c?'enroque corto':'enroque largo');
  if(move.promo)events.push('coronación a '+pieceName(move.promo));
  if(mate)events.push('jaque mate');
  else if(check)events.push('jaque');
  return events;
}
function formatSanSequence(moves){
  const out=[];
  for(const move of moves){
    if(move.color==='w')out.push(move.moveNumber+'. '+move.san);
    else if(out.length&&moves.some(prev=>prev.color==='w'&&prev.moveNumber===move.moveNumber))out[out.length-1]+=' '+move.san;
    else out.push(move.moveNumber+'... '+move.san);
  }
  return out.join(' ');
}
function aggregateGameMetrics(games,key){
  const totals={moves:0,captures:0,enPassant:0,castles:0,promotions:0,checks:0,mates:0,thinkingSec:0};
  for(const game of games)for(const move of (game.moves||[]))if(move.key===key){
    totals.moves++;totals.thinkingSec+=move.seconds||0;
    if(move.captured)totals.captures++;
    if(move.events?.includes('captura al paso'))totals.enPassant++;
    if(move.castle)totals.castles++;
    if(move.promo)totals.promotions++;
    if(move.check)totals.checks++;
    if(move.mate)totals.mates++;
  }
  totals.meanThinking=totals.moves?totals.thinkingSec/totals.moves:0;
  return totals;
}

/* ===================== PARTIDA ===================== */
async function playGame(whiteNet,blackNet,whiteIsA,opts){
  initBoard();resetClocks();drawBoard();posHistory=[positionKey()];capByW=[];capByB=[];updateCaptured();
  const records={A:[],B:[]},moveLog=[];let ply=0,result=null,msg='',timeUsedA=0,timeUsedB=0,movesA=0,movesB=0;
  while(!gameOver&&running){
    const color=turn,isAColor=(color==='w')===whiteIsA,net=color==='w'?whiteNet:blackNet;
    startClock(color);
    const t0=performance.now();
    // Cada red guarda estados de sus propios turnos. La perspectiva de entrada
    // siempre es la del jugador al que le toca mover.
    const active=encodeSparse(net.config);records[isAColor?'A':'B'].push({active});
    const legal=allLegalMoves(color);let move=null;
    if(flagged!==color&&currentClock(color)>0)move=await chooseMove(net,color,legal,net.config.epsilon,net.config.materialPrior);
    const t1=performance.now();stopClock();
    const thinkSeconds=(t1-t0)/1000;
    if(isAColor)timeUsedA+=thinkSeconds;else timeUsedB+=thinkSeconds;
    await sleep(2);
    if(flagged===color||clock[color]<=0){const timeout=timeoutResult(color);gameOver=true;result=timeout.result;msg=timeout.msg;break;}
    if(!running)break;
    if(!move){const status=evaluateStatus();if(status){gameOver=true;result=status.result;msg=status.msg;}else{gameOver=true;result='draw';msg='Partida interrumpida: no se obtuvo una jugada legal.';}break;}
    const mover=color,playerKey=isAColor?'A':'B',piece=board[move.from.r][move.from.c],target=board[move.to.r][move.to.c];
    const captured=move.ep?(mover==='w'?'p':'P'):target;
    const san=moveToSan(move),uci=moveToUci(move),moveNumber=fullMove;
    applyMove(move);
    const check=inCheck(turn),mate=check&&allLegalMoves(turn).length===0;
    const events=moveEvents(move,captured,check,mate);
    moveLog.push({ply:ply+1,moveNumber,color:mover,key:playerKey,player:playerName(isAColor),piece,captured:captured||null,san,uci,seconds:thinkSeconds,castle:!!move.castle,promo:move.promo||'',check,mate,events});
    if(isAColor)movesA++;else movesB++;
    if(captured){if(mover==='w')capByW.push(captured);else capByB.push(captured);updateCaptured();}
    ply++;drawBoard();updateClockUI();updateStatusText();posHistory.push(positionKey());
    const status=evaluateStatus();if(status){gameOver=true;result=status.result;msg=status.msg;break;}
  }
  if(!running&&!gameOver)return{aborted:true,result:null,msg:'Partida detenida por el usuario.',records,plies:ply,timeA:timeUsedA,timeB:timeUsedB,movesA,movesB,moves:moveLog};
  if(!gameOver)return{aborted:true,result:null,msg:'Partida interrumpida sin resultado.',records,plies:ply,timeA:timeUsedA,timeB:timeUsedB,movesA,movesB,moves:moveLog};
  drawBoard();
  return{aborted:false,result,records,plies:ply,msg,timeA:timeUsedA,timeB:timeUsedB,movesA,movesB,moves:moveLog};
}

/* ===================== APRENDIZAJE TD(LAMBDA) + REPLAY ===================== */
function outcomeForA(result,aWhite){if(result==='draw')return 0;return result===(aWhite?'w':'b')?1:-1;}
function addToReplay(buffer,experience,capacity){buffer.push(experience);if(buffer.length>capacity)buffer.splice(0,buffer.length-capacity);}
async function trainAfterGame(net,records,buffer,terminalOutcome,label){
  const start=performance.now(),cfg=net.config;
  if(!records.length)return{seconds:(performance.now()-start)/1000,loss:0,examples:0};
  const values=new Float32Array(records.length);
  for(let i=0;i<records.length;i++){values[i]=forward(net,records[i].active).out;if(i%8===7)await sleep(0);}
  const targets=new Float32Array(records.length);let lambdaReturn=terminalOutcome;
  for(let i=records.length-1;i>=0;i--){
    if(i===records.length-1)targets[i]=terminalOutcome;
    else targets[i]=Math.max(-1,Math.min(1,cfg.gamma*((1-cfg.lambda)*values[i+1]+cfg.lambda*lambdaReturn)));
    lambdaReturn=targets[i];
  }
  for(let i=0;i<records.length;i++)addToReplay(buffer,{active:records[i].active,target:targets[i]},cfg.replayCapacity);
  let totalLoss=0,used=0;
  const steps=Math.min(cfg.trainSteps,Math.max(1,buffer.length));
  for(let step=0;step<steps;step++){
    const recentStart=Math.max(0,buffer.length-Math.max(1,Math.ceil(buffer.length*0.25)));
    const useRecent=Math.random()<0.75,index=useRecent?recentStart+Math.floor(Math.random()*(buffer.length-recentStart)):Math.floor(Math.random()*buffer.length);
    const item=buffer[index],prediction=forward(net,item.active).out;
    totalLoss+=Math.abs(prediction-item.target);used++;
    train(net,item.active,item.target);
    document.getElementById('status').textContent='Entrenando '+label+' · '+cfg.optimizer+' · actualización '+(step+1)+'/'+steps+' · replay '+buffer.length;
    await sleep(0);
  }
  return{seconds:(performance.now()-start)/1000,loss:used?totalLoss/used:0,examples:records.length};
}

/* ===================== VALIDACIÓN FIJA INDEPENDIENTE ===================== */
function createValidationSet(net){
  const saved={board:board.map(row=>row.slice()),turn,castling:{...castling},epTarget:epTarget?{...epTarget}:null,halfMove,fullMove,lastMove};
  const cases=[
    {turn:'w',pieces:[['K',0,4],['k',7,4]]},
    {turn:'w',pieces:[['K',0,4],['k',7,4],['Q',3,3]]},
    {turn:'w',pieces:[['K',0,4],['k',7,4],['r',6,0]]},
    {turn:'b',pieces:[['K',0,4],['k',7,4],['B',2,2],['P',3,4],['n',5,5]]},
    {turn:'w',pieces:[['K',0,4],['k',7,4],['R',1,0],['R',1,7],['q',6,3]]},
    {turn:'w',pieces:[['K',0,4],['k',7,4],['r',6,0],['q',5,5],['P',1,3]]},
    {turn:'b',pieces:[['K',0,4],['k',7,4],['Q',4,4],['p',6,2],['p',6,5]]},
    {turn:'w',pieces:[['K',0,4],['k',7,4],['B',2,2],['N',2,5],['b',5,2],['n',5,5]]}
  ];
  const set=[];
  for(const item of cases){board=Array.from({length:8},()=>Array(8).fill(null));for(const [p,r,c] of item.pieces)board[r][c]=p;turn=item.turn;castling={K:false,Q:false,k:false,q:false};epTarget=null;halfMove=0;fullMove=1;lastMove=null;const active=encodeSparse(net.config),target=Math.max(-1,Math.min(1,materialEval(turn)));set.push({active,target});}
  board=saved.board;turn=saved.turn;castling=saved.castling;epTarget=saved.epTarget;halfMove=saved.halfMove;fullMove=saved.fullMove;lastMove=saved.lastMove;
  return set;
}
function validationError(net,set){let sum=0;for(const item of set)sum+=Math.abs(forward(net,item.active).out-item.target);return set.length?sum/set.length:0;}


/* ===================== GRÁFICOS ===================== */
function chartSeries(metric){
  if(metric==='score')return{title:'Puntaje competitivo acumulado',unit:'puntos',a:history.map(p=>p.scoreA),b:history.map(p=>p.scoreB),kind:'line',info:'Puntaje experimental: 85% rendimiento ajedrecístico + 15% eficiencia de entrenamiento. Se recalcula acumulativamente en cada ronda.'};
  if(metric==='chess')return{title:'Puntos oficiales de ajedrez acumulados',unit:'puntos',a:history.map(p=>p.ptsA),b:history.map(p=>p.ptsB),kind:'line',info:'Puntuación ajedrecística sin bonificaciones: victoria 1, empate 0,5, derrota 0. Este resultado no se modifica por la velocidad de entrenamiento.'};
  if(metric==='training')return{title:'Tiempo de entrenamiento por ronda',unit:'segundos',a:history.map(p=>p.trainA),b:history.map(p=>p.trainB),kind:'bar',info:'Tiempo real para construir objetivos TD(lambda), agregar experiencias y ejecutar las actualizaciones de gradiente. Ocurre después de la partida y no consume el reloj FIDE.'};
  if(metric==='loss')return{title:'Error medio de entrenamiento por ronda',unit:'error absoluto',a:history.map(p=>p.lossA),b:history.map(p=>p.lossB),kind:'line',info:'Error absoluto promedio de las muestras usadas en las actualizaciones de esa ronda. Más bajo significa mejor ajuste a esos objetivos, no necesariamente mejores jugadas.'};
  if(metric==='thinking')return{title:'Tiempo medio de pensamiento por jugada',unit:'segundos por jugada',a:history.map(p=>p.thinkA),b:history.map(p=>p.thinkB),kind:'bar',info:'Tiempo consumido durante los turnos de cada red, dividido por la cantidad de jugadas que realizó. Este tiempo sí se descuenta del reloj oficial de la partida.'};
  return{title:'Error de validación material',unit:'error absoluto',a:history.map(p=>p.validationA),b:history.map(p=>p.validationB),kind:'line',info:'Error sobre posiciones fijas que no se usan para entrenar. El objetivo es una valoración material simple; mide generalización de ese criterio, no fuerza ajedrecística completa.'};
}
function drawCurve(){
  const cv=document.getElementById('curve');
  const ctx=cv.getContext('2d');
  const rect=cv.getBoundingClientRect();
  const W=Math.max(320,Math.round(rect.width||900));
  const H=Math.max(180,Math.round(rect.height||230));
  const dpr=Math.max(1,window.devicePixelRatio||1);
  const pixelW=Math.round(W*dpr),pixelH=Math.round(H*dpr);
  if(cv.width!==pixelW)cv.width=pixelW;
  if(cv.height!==pixelH)cv.height=pixelH;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,W,H);

  const metric=document.getElementById('chartMetric').value;
  const series=chartSeries(metric);
  const historyCount=history.length;
  const pad={left:54,right:26,top:22,bottom:43};
  const plotW=Math.max(1,W-pad.left-pad.right);
  const plotH=Math.max(1,H-pad.top-pad.bottom);
  const x0=pad.left,x1=W-pad.right,y0=pad.top+plotH;
  document.getElementById('chartHeading').textContent=series.title;
  document.getElementById('chartInfo').textContent=series.info;

  // Lienzo limpio: el área de datos tiene márgenes reales en ambos extremos.
  ctx.fillStyle='#0e1014';
  ctx.fillRect(0,0,W,H);
  const values=[...series.a,...series.b].filter(v=>Number.isFinite(v)&&v>=0);
  const observedMax=values.length?Math.max(...values):1;
  const targetMax=Math.max(0.01,observedMax*1.16);
  const rawStep=targetMax/5;
  const power=Math.pow(10,Math.floor(Math.log10(rawStep)));
  const fraction=rawStep/power;
  const niceFraction=fraction<=1?1:fraction<=2?2:fraction<=2.5?2.5:fraction<=5?5:10;
  const yStep=niceFraction*power;
  const yTop=Math.max(yStep,Math.ceil(targetMax/yStep)*yStep);
  const py=value=>pad.top+plotH-(Math.max(0,value)/yTop)*plotH;
  const tickDecimals=yStep<1?2:yStep<10?1:0;
  const fmtTick=value=>value.toFixed(tickDecimals).replace(/\.00$/,'').replace(/(\.\d)0$/,'$1');

  // Rejilla horizontal y etiquetas legibles, separadas del área de datos.
  ctx.font='10px system-ui,sans-serif';
  ctx.textAlign='right';
  ctx.textBaseline='middle';
  for(let k=0;k<=Math.round(yTop/yStep);k++){
    const value=k*yStep,y=py(value);
    ctx.beginPath();
    ctx.strokeStyle=k===0?'#657080':'#292f39';
    ctx.lineWidth=k===0?1.2:1;
    ctx.moveTo(x0,y);
    ctx.lineTo(x1,y);
    ctx.stroke();
    ctx.fillStyle='#aeb7c4';
    ctx.fillText(fmtTick(value),x0-9,y);
  }

  // Las rondas se ubican en el centro de su categoría, nunca sobre los bordes.
  const centerX=i=>x0+((i+0.5)/Math.max(1,historyCount))*plotW;
  const maxLabels=Math.min(8,Math.max(1,historyCount));
  const tickIndexes=[];
  if(historyCount){
    if(historyCount<=maxLabels){for(let i=0;i<historyCount;i++)tickIndexes.push(i);}
    else for(let j=0;j<maxLabels;j++)tickIndexes.push(Math.round(j*(historyCount-1)/(maxLabels-1)));
  }
  ctx.font='10px system-ui,sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline='top';
  for(const i of [...new Set(tickIndexes)]){
    const x=centerX(i);
    ctx.beginPath();
    ctx.strokeStyle='#202630';
    ctx.lineWidth=1;
    ctx.moveTo(x,pad.top);
    ctx.lineTo(x,y0);
    ctx.stroke();
    ctx.fillStyle='#aeb7c4';
    ctx.fillText(String(history[i]?.round??(i+1)),x,y0+8);
  }

  const colors=['#60a5fa','#f472b6'];
  if(series.kind==='bar'&&historyCount){
    const groupW=plotW/historyCount;
    const gap=Math.min(7,Math.max(3,groupW*0.08));
    const barW=Math.max(3,Math.min(26,(groupW-gap-10)/2));
    const drawBar=(x,y,w,h,color)=>{
      if(h<=0)return;
      const radius=Math.min(5,w/2,h);
      ctx.beginPath();
      ctx.moveTo(x,y+h);
      ctx.lineTo(x,y+radius);
      ctx.quadraticCurveTo(x,y,x+radius,y);
      ctx.lineTo(x+w-radius,y);
      ctx.quadraticCurveTo(x+w,y,x+w,y+radius);
      ctx.lineTo(x+w,y+h);
      ctx.closePath();
      const grad=ctx.createLinearGradient(0,y,0,y+h);
      grad.addColorStop(0,color);
      grad.addColorStop(1,color+'b8');
      ctx.fillStyle=grad;
      ctx.fill();
    };
    const showLabels=historyCount<=8;
    for(let i=0;i<historyCount;i++){
      const cx=centerX(i);
      for(let side=0;side<2;side++){
        const data=side===0?series.a:series.b;
        const value=Number(data[i])||0;
        const x=cx+(side===0?-gap/2-barW:gap/2);
        const y=py(value),h=Math.max(0,y0-y);
        drawBar(x,y,barW,h,colors[side]);
        if(showLabels||i===historyCount-1){
          const label=value.toFixed(metric==='thinking'||metric==='training'?2:3);
          ctx.font='9.5px system-ui,sans-serif';
          ctx.textAlign='center';
          ctx.textBaseline='bottom';
          ctx.fillStyle='#dbe2ec';
          ctx.fillText(label,x+barW/2,Math.max(pad.top+11,y-4));
        }
      }
    }
  }else if(historyCount){
    for(let side=0;side<2;side++){
      const data=side===0?series.a:series.b;
      ctx.beginPath();
      ctx.strokeStyle=colors[side];
      ctx.lineWidth=2.5;
      ctx.lineJoin='round';
      ctx.lineCap='round';
      data.forEach((value,i)=>{
        const x=centerX(i),y=py(Number(value)||0);
        if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      });
      ctx.stroke();
      data.forEach((value,i)=>{
        const x=centerX(i),y=py(Number(value)||0);
        ctx.beginPath();
        ctx.arc(x,y,3.7,0,Math.PI*2);
        ctx.fillStyle=colors[side];
        ctx.fill();
        ctx.strokeStyle='#0e1014';
        ctx.lineWidth=1.2;
        ctx.stroke();
      });
    }
    // Etiquetas de los valores más recientes, alineadas y sin salirse del gráfico.
    if(historyCount){
      const i=historyCount-1,x=centerX(i);
      let ya=py(Number(series.a[i])||0),yb=py(Number(series.b[i])||0);
      if(Math.abs(ya-yb)<15){ya-=8;yb+=8;}
      [[series.a[i],ya,colors[0]],[series.b[i],yb,colors[1]]].forEach(([value,y,color])=>{
        ctx.font='600 10.5px system-ui,sans-serif';
        const alignRight=x>W-110;
        ctx.textAlign=alignRight?'right':'left';
        ctx.textBaseline='middle';
        const label=Number(value).toFixed(2);
        const tx=alignRight?x-8:x+8,ty=Math.max(pad.top+8,Math.min(y0-6,y));
        const tw=ctx.measureText(label).width,px=alignRight?tx-tw-4:tx-4;
        ctx.fillStyle='rgba(17,21,29,0.88)';
        ctx.beginPath();ctx.roundRect(px,ty-7,tw+8,14,4);ctx.fill();
        ctx.fillStyle=color;
        ctx.fillText(label,tx,ty);
      });
    }
  }

  // Etiqueta del eje horizontal y estado vacío.
  ctx.fillStyle='#c3cad5';
  ctx.font='11px system-ui,sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline='bottom';
  ctx.fillText(window.NNT_I18N?window.NNT_I18N.t('js_round_completed'):'Ronda completada',x0+plotW/2,H-4);
  if(!historyCount){
    ctx.fillStyle='#788292';
    ctx.font='12px system-ui,sans-serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText(window.NNT_I18N?window.NNT_I18N.t('js_waiting_round'):'Esperando la primera ronda completada',x0+plotW/2,pad.top+plotH/2);
  }
  updateChartMeta(series);
}
function updateChartMeta(series){const box=document.getElementById('chartMeta'),t=window.NNT_I18N?window.NNT_I18N.t:(k=>k);if(!history.length){box.innerHTML='<span>'+t('js_waiting_round')+'.</span>';return;}const p=history[history.length-1],metric=document.getElementById('chartMetric').value;let a,b;if(metric==='score'){a=p.scoreA.toFixed(2);b=p.scoreB.toFixed(2);}else if(metric==='chess'){a=p.ptsA.toFixed(1);b=p.ptsB.toFixed(1);}else if(metric==='training'){a=formatDuration(p.trainA);b=formatDuration(p.trainB);}else if(metric==='loss'){a=p.lossA.toFixed(4);b=p.lossB.toFixed(4);}else if(metric==='thinking'){a=p.thinkA.toFixed(3)+' s';b=p.thinkB.toFixed(3)+' s';}else{a=p.validationA.toFixed(4);b=p.validationB.toFixed(4);}box.innerHTML='<span class="pill">'+t('js_last_round')+': <strong>'+p.round+'</strong></span><span class="tagA">'+escapeHtml(playerName(true))+': <strong>'+a+'</strong></span><span class="tagB">'+escapeHtml(playerName(false))+': <strong>'+b+'</strong></span><span>'+t('js_rounds_done')+': <strong>'+history.length+'</strong></span>';}

/* ===================== ACTUALIZACIÓN DE HISTORIAL ===================== */
function recordCompletedRound(round,lossA,lossB,trainA,trainB,validationA,validationB,thinkA,thinkB){
  const a=paramScore(stats.A.pts,round,stats.A.trainingSec),b=paramScore(stats.B.pts,round,stats.B.trainingSec);
  history.push({round,ptsA:stats.A.pts,ptsB:stats.B.pts,scoreA:a.total,scoreB:b.total,trainA,trainB,lossA,lossB,validationA,validationB,thinkA,thinkB});
  updateStatsUI(round);drawCurve();
}

/* ===================== TORNEO ===================== */
async function startTournament(){
  if(running)return;
  let dimsA,dimsB,pA,pB;
  let memA,memB;
  try{
    dimsA=buildDims(NET_A_LAYERS,NET_A_SETTINGS);dimsB=buildDims(NET_B_LAYERS,NET_B_SETTINGS);pA=netParams(dimsA);pB=netParams(dimsB);
    memA=estimateNetMemoryMiB(dimsA,NET_A_SETTINGS);memB=estimateNetMemoryMiB(dimsB,NET_B_SETTINGS);
    const budget=currentMemoryBudgetMiB();
    if(memA>budget||memB>budget)throw new Error('Presupuesto insuficiente por red ('+budget+' MiB). '+playerName(true)+': '+memA.toFixed(1)+' MiB; '+playerName(false)+': '+memB.toFixed(1)+' MiB. Reducí las capas o aumentá el presupuesto en ⚙.');
    setArchitectureCellText('A',dimsA[0]+' entradas → '+dimsA.slice(1).join('→')+' · '+formatParams(pA)+' · '+NET_A_SETTINGS.optimizer+' · ~'+memA.toFixed(1)+' MiB','Configuración válida dentro del presupuesto compartido.');
    setArchitectureCellText('B',dimsB[0]+' entradas → '+dimsB.slice(1).join('→')+' · '+formatParams(pB)+' · '+NET_B_SETTINGS.optimizer+' · ~'+memB.toFixed(1)+' MiB','Configuración válida dentro del presupuesto compartido.');
  }catch(err){document.getElementById('status').textContent='No se puede iniciar el torneo: '+err.message;document.getElementById('phase').textContent='Revisá la configuración';return;}
  running=true;document.getElementById('start').disabled=true;document.getElementById('stop').disabled=false;setConfigurationControlsDisabled(true);document.getElementById('log').innerHTML='';document.getElementById('status').textContent='';
  stats={A:{g:0,e:0,p:0,pts:0,trainingSec:0},B:{g:0,e:0,p:0,pts:0,trainingSec:0}};replay={A:[],B:[]};history=[];completedGames=[];latestLoss={A:0,B:0};latestValidation={A:0,B:0};updateStatsUI(0);drawCurve();
  const rounds=Math.max(1,Number(savedGlobalSettings.rounds)||10);
  startTournamentTimer();
  try{document.getElementById('phase').textContent='Creando redes desde cero…';netA=makeNet(dimsA,NET_A_SETTINGS);netB=makeNet(dimsB,NET_B_SETTINGS);}
  catch(err){netA=null;netB=null;running=false;resetTournamentTimer();document.getElementById('phase').textContent='No se pudieron crear las redes';document.getElementById('status').textContent='El navegador no pudo reservar la memoria solicitada: '+err.message+'. Probá con menos neuronas por capa.';document.getElementById('start').disabled=false;document.getElementById('stop').disabled=true;setConfigurationControlsDisabled(false);return;}
  const validationSetA=createValidationSet(netA),validationSetB=createValidationSet(netB);
  let initialVA=validationError(netA,validationSetA),initialVB=validationError(netB,validationSetB);
  addLog('<b>Torneo nuevo</b> · '+rounds+' rondas · pesos inicializados aleatoriamente · memoria de experiencias vacía.');
  addLog('Presupuesto estimado compartido: '+currentMemoryBudgetMiB()+' MiB por red · A ~'+memA.toFixed(1)+' MiB · B ~'+memB.toFixed(1)+' MiB.');
  addLog('A = '+escapeHtml(playerName(true))+' · '+dimsA.join('→')+' · '+NET_A_SETTINGS.optimizer+' · '+inputDimension(NET_A_SETTINGS)+' entradas ('+formatParams(pA)+')');
  addLog('B = '+escapeHtml(playerName(false))+' · '+dimsB.join('→')+' · '+NET_B_SETTINGS.optimizer+' · '+inputDimension(NET_B_SETTINGS)+' entradas ('+formatParams(pB)+')');
  addLog('Reloj de ajedrez: '+(baseMs()/60000)+' minutos por jugador y por partida, sin incremento. El entrenamiento sucede entre partidas y no consume este reloj.');
  addLog('Reglas: jugadas legales, enroque, promoción, captura al paso, triple repetición y 50 movimientos reclamados automáticamente; quintuple repetición y 75 movimientos automáticos. La detección de posición muerta conserva el alcance simplificado del motor original.');
  addLog('Puntaje experimental = '+(SCORE_CHESS_WEIGHT*100)+'% ajedrez + '+(SCORE_EFFICIENCY_WEIGHT*100)+'% eficiencia. Referencia de entrenamiento: '+TRAINING_REFERENCE_SECONDS_PER_ROUND+' s por ronda.');
  addLog('Configuración individual: A '+NET_A_SETTINGS.optimizer+' / lr '+NET_A_SETTINGS.learningRate+' / replay '+NET_A_SETTINGS.replayCapacity+' / pasos '+NET_A_SETTINGS.trainSteps+'; B '+NET_B_SETTINGS.optimizer+' / lr '+NET_B_SETTINGS.learningRate+' / replay '+NET_B_SETTINGS.replayCapacity+' / pasos '+NET_B_SETTINGS.trainSteps+'.');
  addLog('Validación material fija inicial · A='+initialVA.toFixed(4)+' · B='+initialVB.toFixed(4)+' (no se usa para entrenar).');

  const firstAWhite=Math.random()<0.5;
  addLog('Color inicial sorteado para equilibrar colores en torneos de cantidad impar: '+(firstAWhite?'A blancas':'B blancas')+'.');
  for(let round=1;round<=rounds&&running;round++){
    const aWhite=(round%2===1)?firstAWhite:!firstAWhite;currentAIsWhite=aWhite;updateRoundLabels();
    document.getElementById('phase').textContent='Ronda '+round+' de '+rounds+' · '+(aWhite?playerName(true)+' tiene blancas':playerName(false)+' tiene blancas');
    if(round>1)addLog('<hr class="logDivider">');
    addLog('<b>Ronda '+round+'</b> — Blancas: '+(aWhite?'<span class="tagA">'+escapeHtml(playerName(true))+'</span>':'<span class="tagB">'+escapeHtml(playerName(false))+'</span>')+' · Negras: '+(aWhite?'<span class="tagB">'+escapeHtml(playerName(false))+'</span>':'<span class="tagA">'+escapeHtml(playerName(true))+'</span>'));
    const res=await playGame(aWhite?netA:netB,aWhite?netB:netA,aWhite,{});
    if(res.aborted||!running){
      completedGames.push({round,aWhite,result:null,aborted:true,msg:res.msg,reason:res.msg,moves:res.moves||[],timeA:res.timeA||0,timeB:res.timeB||0});
      addLog('  <b>Partida sin resultado</b> · '+res.msg+' · '+(res.moves?.length||0)+' movimientos conservados.');
      break;
    }
    const winner=res.result,aWon=(winner==='w'&&aWhite)||(winner==='b'&&!aWhite),bWon=(winner==='w'&&!aWhite)||(winner==='b'&&aWhite);
    if(aWon){stats.A.g++;stats.A.pts+=1;stats.B.p++;}else if(bWon){stats.B.g++;stats.B.pts+=1;stats.A.p++;}else{stats.A.e++;stats.B.e++;stats.A.pts+=.5;stats.B.pts+=.5;}
    const outcomeA=outcomeForA(winner,aWhite),outcomeB=-outcomeA;
    document.getElementById('phase').textContent='Entrenamiento posterior a la ronda '+round;
    document.getElementById('status').textContent='Actualizando '+playerName(true)+' y '+playerName(false)+' con sus experiencias. Los relojes oficiales permanecen detenidos.';
    // Se cronometra todo el proceso de aprendizaje por separado para el puntaje experimental.
    const learnedA=await trainAfterGame(netA,res.records.A,replay.A,outcomeA,playerName(true));
    const learnedB=await trainAfterGame(netB,res.records.B,replay.B,outcomeB,playerName(false));
    stats.A.trainingSec+=learnedA.seconds;stats.B.trainingSec+=learnedB.seconds;latestLoss.A=learnedA.loss;latestLoss.B=learnedB.loss;
    // Validación fija independiente: se ejecuta después de entrenar, sin actualizar pesos.
    const vA=validationError(netA,validationSetA),vB=validationError(netB,validationSetB);latestValidation={A:vA,B:vB};
    const thinkA=res.timeA,thinkB=res.timeB;
    const movesA=res.movesA,movesB=res.movesB;
    const meanThinkA=movesA?thinkA/movesA:0,meanThinkB=movesB?thinkB/movesB:0;
    recordCompletedRound(round,learnedA.loss,learnedB.loss,learnedA.seconds,learnedB.seconds,vA,vB,meanThinkA,meanThinkB);
    completedGames.push({round,aWhite,result:winner,aborted:false,msg:res.msg,reason:res.msg,moves:res.moves||[],plies:res.plies,timeA:res.timeA,timeB:res.timeB,training:{A:learnedA,B:learnedB},validationA:vA,validationB:vB});
    const scoreA=paramScore(stats.A.pts,round,stats.A.trainingSec),scoreB=paramScore(stats.B.pts,round,stats.B.trainingSec);
    updateStatsUI(round);
    addLog('  '+(winner==='w'?'ganan Blancas':winner==='b'?'ganan Negras':'tablas')+' · '+res.plies+' jugadas · pensamiento A='+thinkA.toFixed(2)+' s / B='+thinkB.toFixed(2)+' s');
    addLog('  Entrenamiento A='+learnedA.seconds.toFixed(3)+' s ('+learnedA.examples+' posiciones, '+replay.A.length+' en memoria) · B='+learnedB.seconds.toFixed(3)+' s ('+learnedB.examples+' posiciones, '+replay.B.length+' en memoria)');
    addLog('  Error entrenamiento A='+learnedA.loss.toFixed(4)+' · B='+learnedB.loss.toFixed(4)+' · validación material A='+vA.toFixed(4)+' · B='+vB.toFixed(4));
    addLog('  Marcador ajedrez '+stats.A.pts.toFixed(1)+'–'+stats.B.pts.toFixed(1)+' · puntaje experimental A='+scoreA.total.toFixed(2)+' · B='+scoreB.total.toFixed(2)+' · '+res.msg);
    document.getElementById('status').textContent='Ronda '+round+' completada. A: '+scoreA.total.toFixed(2)+' · B: '+scoreB.total.toFixed(2)+' puntos experimentales.';
    await sleep(250);
  }
  if(running){
    const completed=history.length,a=paramScore(stats.A.pts,completed,stats.A.trainingSec),b=paramScore(stats.B.pts,completed,stats.B.trainingSec);
    document.getElementById('phase').textContent='Torneo finalizado';
    const roundedA=Number(a.total.toFixed(2)),roundedB=Number(b.total.toFixed(2));
    const winner=roundedA>roundedB?playerName(true):roundedB>roundedA?playerName(false):'Empate';
    const chessWinner=stats.A.pts>stats.B.pts?playerName(true):stats.B.pts>stats.A.pts?playerName(false):'Empate';
    addLog('<b>Torneo finalizado</b> · Ganador experimental: '+escapeHtml(winner)+' · '+a.total.toFixed(2)+' – '+b.total.toFixed(2));
    addLog('Resultado exclusivamente ajedrecístico: '+escapeHtml(chessWinner)+' · '+stats.A.pts.toFixed(1)+' – '+stats.B.pts.toFixed(1)+' puntos.');
    document.getElementById('status').textContent='Ganador experimental: '+winner+' · '+a.total.toFixed(2)+' a '+b.total.toFixed(2)+'. Ganador ajedrecístico: '+chessWinner+'.';
  }else{
    document.getElementById('phase').textContent='Torneo detenido';
    document.getElementById('status').textContent='Se conservaron los resultados de las partidas terminadas y el aprendizaje realizado hasta la última ronda completa. La partida interrumpida no se puntuó.';
  }
  running=false;stopClock();stopTournamentTimer();document.getElementById('start').disabled=false;document.getElementById('stop').disabled=true;setConfigurationControlsDisabled(false);
  renderTournamentFinalReport(rounds,history.length<rounds);
}

/* ===================== EVENTOS E INICIALIZACIÓN ===================== */
document.getElementById('start').addEventListener('click',startTournament);
document.getElementById('stop').addEventListener('click',()=>{running=false;stopClock();document.getElementById('phase').textContent='Deteniendo torneo…';document.getElementById('status').textContent='Se detendrá al terminar la operación actual.';});
document.getElementById('chartMetric').addEventListener('change',drawCurve);
setupModalEvents();
initBoard();drawBoard();resetClocks();resetTournamentTimer();updateCompetitorNames();updateRoundLabels();updateStatusText();updateNetworkDescriptions();renderGlobalMemorySummary();updateGlobalConfigSummary();
if(window.ResizeObserver)new ResizeObserver(()=>fitBoard()).observe(document.getElementById('boardWrap'));
window.addEventListener('resize',()=>{fitBoard();drawCurve();fitArchitectureCellFonts();});
requestAnimationFrame(()=>{fitBoard();drawCurve();});


/* ===================== GUÍA DIDÁCTICA DE REDES NEURONALES ===================== */
const NETWORK_LEARNING_GUIDES = {
  name: {
    title: 'Nombre visible del competidor. No cambia la arquitectura, los pesos, el aprendizaje ni la fuerza de juego.',
    paragraphs: [
      'Identifica esta red en la tabla, los relojes, el gráfico y los informes. Es una etiqueta, no un parámetro neuronal.',
      'Cambiarlo solo cambia el texto mostrado. No aumenta ni reduce capacidad, memoria, velocidad o precisión.'
    ]
  },
  optimizer: {
    title: 'Algoritmo que actualiza pesos y sesgos durante el entrenamiento.',
    paragraphs: [
      '<strong>SGD:</strong> aplica el gradiente directamente. Es sencillo y usa menos memoria, pero las actualizaciones pueden ser más ruidosas y necesitar más ajuste.',
      '<strong>SGD + Momentum:</strong> acumula parte de la dirección de gradientes anteriores. Puede acelerar el avance en direcciones consistentes y suavizar oscilaciones; agrega un estado por parámetro y puede pasarse de largo si el impulso es excesivo.',
      '<strong>Adam:</strong> adapta la magnitud de actualización por parámetro usando medias de gradientes y gradientes cuadrados. Suele ser práctico al principio y tolera escalas distintas; requiere dos estados adicionales por parámetro, más memoria y cálculo.',
      'Cambiar el optimizador cambia cómo se actualizan los mismos pesos. No agrega capas ni neuronas. SGD usa 1 bloque de memoria de parámetros; Momentum 2; Adam 3.'
    ]
  },
  activation: {
    title: 'Función no lineal aplicada después de cada capa oculta.',
    paragraphs: [
      '<strong>ReLU:</strong> devuelve cero para entradas negativas y conserva las positivas. Es rápida y suele entrenar bien redes profundas; neuronas que quedan siempre en la zona negativa pueden dejar de aprender.',
      '<strong>Leaky ReLU:</strong> como ReLU, pero deja pasar una pequeña pendiente para valores negativos. Reduce el riesgo de neuronas muertas; introduce una pendiente fija que puede no ser ideal para todos los datos.',
      '<strong>Tanh:</strong> comprime las activaciones entre −1 y +1 y las centra alrededor de cero. Puede producir representaciones acotadas; cuando se satura cerca de −1 o +1, los gradientes se vuelven pequeños y el aprendizaje puede ralentizarse.',
      'Cambiarla no modifica el número de parámetros, pero sí la forma en que la red representa relaciones. En este motor la salida sigue siendo una única neurona tanh.'
    ]
  },
  initializer: {
    title: 'Método que asigna los valores iniciales aleatorios de los pesos al crear la red.',
    paragraphs: [
      '<strong>He:</strong> escala la dispersión según el tamaño de la capa anterior y está pensada especialmente para ReLU y Leaky ReLU. Ayuda a mantener activaciones con una escala razonable en esas redes.',
      '<strong>Xavier:</strong> usa una escala más conservadora y suele ser una opción natural para activaciones como tanh. Puede conservar mejor la escala en redes aproximadamente simétricas.',
      'La inicialización solo actúa al crear los pesos. Cambiarla no cambia capas ni parámetros, pero sí el punto de partida del aprendizaje. No se aplica de nuevo entre rondas: la red conserva sus pesos dentro del torneo.'
    ]
  },
  learningRate: {
    title: 'Tamaño del paso con el que el optimizador modifica cada peso y sesgo.',
    paragraphs: [
      'Subirlo produce cambios mayores y puede acelerar el aprendizaje inicial, pero aumenta el riesgo de saltarse buenas soluciones, oscilar o divergir.',
      'Bajarlo produce cambios más pequeños y estables, pero puede hacer que el aprendizaje sea muy lento o que no avance lo suficiente en las rondas disponibles.',
      'No es la cantidad de actualizaciones: esa se configura por separado en «Actualizaciones por partida». Conviene comparar valores en escalas distintas, no asumir que el mayor es mejor.'
    ]
  },
  momentum: {
    title: 'Factor de impulso para SGD + Momentum; controla cuánto influye la dirección acumulada de gradientes anteriores.',
    paragraphs: [
      'Cerca de cero se parece más a SGD: responde principalmente al gradiente actual y tiene menos inercia.',
      'Más alto suaviza el ruido y puede acelerar el avance sostenido, pero también conserva más impulso y puede sobrepasar una región útil u oscilar.',
      'Solo se usa cuando el optimizador es Momentum. No es lo mismo que la tasa de aprendizaje: el momentum acumula dirección; learning rate escala el tamaño final del paso.'
    ]
  },
  beta1: {
    title: 'Adam β1: cuánto conserva la media móvil del gradiente (primer momento).',
    paragraphs: [
      'Un valor más alto suaviza más las variaciones y da más peso al historial; puede responder más lentamente a cambios recientes.',
      'Un valor más bajo reacciona más al gradiente actual, pero puede ser más ruidoso.',
      'Solo interviene con Adam. No aumenta la capacidad de la red: modifica la adaptación del optimizador.'
    ]
  },
  beta2: {
    title: 'Adam β2: cuánto conserva la media móvil del gradiente al cuadrado (segundo momento).',
    paragraphs: [
      'Un valor alto produce una estimación de escala más suave y persistente, pero tarda más en adaptarse a cambios bruscos.',
      'Un valor más bajo se adapta más rápidamente, aunque la escala estimada puede variar más.',
      'Solo interviene con Adam. Junto con β1 determina cómo Adam adapta los pasos de cada parámetro.'
    ]
  },
  adamEpsilon: {
    title: 'Pequeña constante que se suma al denominador de Adam para evitar divisiones inestables.',
    paragraphs: [
      'Un valor algo mayor aporta protección numérica y reduce el efecto de denominadores muy pequeños, aunque si es demasiado grande puede amortiguar la adaptación de Adam.',
      'Un valor menor conserva mejor la adaptación cuando los gradientes son diminutos, pero ofrece menos protección frente a problemas numéricos.',
      'Solo se utiliza con Adam. No debe confundirse con epsilon de exploración, que controla jugadas aleatorias.'
    ]
  },
  trainSteps: {
    title: 'Cantidad de ejemplos del replay que se usan para actualizar la red después de cada partida.',
    paragraphs: [
      'Aumentar las actualizaciones da más oportunidades de aprender de las experiencias recientes y acumuladas, pero consume más tiempo de entrenamiento y puede sobreajustar el replay disponible.',
      'Reducirlas acelera el torneo y limita el coste computacional, pero la red puede aprovechar poco las partidas que acaba de jugar.',
      'Una actualización es un paso de entrenamiento sobre una experiencia muestreada; no equivale a una jugada ni a una época completa sobre todo el replay.'
    ]
  },
  replayCapacity: {
    title: 'Cantidad máxima de experiencias que conserva el búfer de replay de esta red.',
    paragraphs: [
      'Aumentarla conserva más posiciones de partidas anteriores y mejora la variedad de ejemplos disponibles, pero consume más memoria y puede mantener experiencias antiguas que ya no representen la política actual.',
      'Reducirla usa menos memoria y prioriza experiencias recientes, pero olvida antes el pasado y puede hacer que el aprendizaje oscile entre partidas.',
      'Cuando se supera la capacidad, se descartan las experiencias más antiguas. Cada participante tiene su propio replay.'
    ]
  },
  gamma: {
    title: 'Factor de descuento γ: cuánto pesa la recompensa futura al construir los objetivos de aprendizaje.',
    paragraphs: [
      'Cerca de 1 conserva más influencia de resultados lejanos, algo relevante cuando una decisión se refleja muchas jugadas después; también puede propagar objetivos más inciertos.',
      'Más bajo prioriza consecuencias cercanas y reduce la influencia de resultados distantes, pero puede perder información sobre planes de largo plazo.',
      'No es la tasa de aprendizaje. γ modifica el objetivo que la red intenta predecir; learning rate modifica cuánto cambian los pesos para acercarse a ese objetivo.'
    ]
  },
  lambda: {
    title: 'TD λ: mezcla objetivos de aprendizaje de horizonte corto y retornos que propagan información del resultado final.',
    paragraphs: [
      'Un λ más bajo da más peso a objetivos de tipo TD de un paso: suele ser más local y menos dependiente de retornos largos, pero atribuye peor los resultados lejanos.',
      'Un λ más alto propaga más información de la secuencia hacia posiciones anteriores y puede mejorar la asignación de crédito, aunque también transmite más variabilidad del resultado.',
      'En esta implementación se usa una mezcla recursiva simplificada de valores siguientes y retorno acumulado; no es un motor de búsqueda ni una garantía de aprendizaje estable.'
    ]
  },
  epsilon: {
    title: 'Probabilidad de elegir una jugada legal aleatoria en vez de evaluar todas las alternativas con la red.',
    paragraphs: [
      'Aumentarla explora más jugadas diferentes y reduce la dependencia de una evaluación neuronal todavía inmadura, pero provoca más movimientos débiles.',
      'Reducirla hace que la red siga más a menudo su evaluación actual; si esa evaluación todavía es mala, puede repetir errores y explorar poco.',
      'Con valor 0 no hay selección aleatoria por este mecanismo. Con valor 1 todas las decisiones se eligen al azar. La jugada aleatoria evita la evaluación costosa de candidatos en ese turno.'
    ]
  },
  materialPrior: {
    title: 'Peso de la valoración material clásica que se combina con la evaluación neuronal al puntuar cada jugada.',
    paragraphs: [
      'Aumentarlo hace que la red valore más la diferencia de peones y piezas. Puede evitar sacrificios materiales absurdos al principio, pero también volverla codiciosa y hacer que ignore compensaciones posicionales.',
      'Reducirlo deja más influencia a la evaluación aprendida por la red. Puede permitir planes menos materiales, pero si la red aún no aprendió bien, sus evaluaciones pueden ser poco fiables.',
      'No cambia los valores de las piezas ni entrena una función separada: cambia la mezcla usada por el selector de movimientos.'
    ]
  }
};

function appendLearningDetails(host, paragraphs, summaryKey='t_guide_how') {
  if (!host) return;
  let details=host.querySelector(':scope > .learnDetails');
  if (!details) {
    details=document.createElement('details');
    details.className='learnDetails';
    const heading=document.createElement('summary');
    heading.setAttribute('data-i18n',summaryKey);
    details.appendChild(heading);
    const body=document.createElement('div');
    body.className='learnBody';
    details.appendChild(body);
    host.appendChild(details);
  }
  const heading=details.querySelector('summary');
  heading.textContent=window.NNT_I18N?window.NNT_I18N.t(summaryKey):summaryKey;
  const body=details.querySelector('.learnBody');
  body.innerHTML='';
  for(const paragraph of paragraphs){
    const p=document.createElement('p');
    p.innerHTML=paragraph;
    body.appendChild(p);
  }
}

function installNetworkLearningGuides(){
  const lang=window.NNT_I18N?window.NNT_I18N.getLang():'es';
  const tr=(lang!=='es'&&window.NNT_GUIDES&&window.NNT_GUIDES[lang])?window.NNT_GUIDES[lang]:null;
  document.querySelectorAll('.networkModal').forEach(modal=>{
    // Nombre, optimizador, activación, inicialización e hiperparámetros.
    modal.querySelectorAll('[data-setting]').forEach(control=>{
      const key=control.dataset.setting;
      const guide=(tr&&tr[key])||NETWORK_LEARNING_GUIDES[key];
      if(!guide)return;
      control.title=guide.title;
      control.querySelectorAll('option').forEach(opt=>{opt.title=guide.title;});
      const field=control.closest('label.field');
      if(field){field.title=guide.title;appendLearningDetails(field,guide.paragraphs);}
    });

    // Grupos opcionales de entrada.
    const inputGuides={
      mobility:{title:'Añade 256 señales de movilidad: mapas de casillas alcanzables por las piezas de cada bando y su relación con ocupantes.',paragraphs:[
        '<strong>Al activarlo</strong> se agregan 256 entradas y la primera matriz densa se hace más grande. La red recibe señales explícitas de actividad y control de casillas que no tiene que inferir solo desde la ubicación.',
        '<strong>Ventaja:</strong> puede facilitar la evaluación de espacio, actividad y piezas restringidas. <strong>Desventaja:</strong> aumenta parámetros, memoria y tiempo de evaluación; además, estos mapas son una representación auxiliar y no sustituyen la lista exacta de jugadas legales.',
        'Al desactivarlo se ahorra ese coste, pero la red debe aprender patrones de movilidad a partir de los planos de piezas.'
      ]},
      ruleState:{title:'Añade 14 señales del contexto reglamentario: jaque, derechos de enroque y captura al paso.',paragraphs:[
        '<strong>Al activarlo</strong> la red recibe directamente información de reglas que no siempre puede deducirse de la posición visible, especialmente los derechos de enroque y la casilla de captura al paso.',
        '<strong>Ventaja:</strong> reduce ambigüedades y puede ayudar a evaluar posiciones tácticas o derechos que desaparecen. <strong>Desventaja:</strong> agrega 14 entradas y un pequeño coste a la primera capa.',
        'Al desactivarlo se ahorran esas entradas, pero la red pierde señales explícitas de parte del estado histórico de la partida.'
      ]},
      lastMove:{title:'Añade 128 señales que marcan la casilla de origen y destino de la última jugada.',paragraphs:[
        '<strong>Al activarlo</strong> se agregan dos planos de 64 casillas: origen y destino del último movimiento.',
        '<strong>Ventaja:</strong> da contexto reciente, útil para reconocer respuestas, amenazas recién creadas o patrones de recaptura. <strong>Desventaja:</strong> aumenta la primera capa y puede ser redundante porque parte de esa información ya está reflejada en el tablero.',
        'Al desactivarlo la red evalúa la posición actual sin una marca explícita del movimiento anterior.'
      ]}
    };
    modal.querySelectorAll('[data-input-group]').forEach(control=>{
      const key=control.dataset.inputGroup;
      const guide=(tr&&tr[key])||inputGuides[key];if(!guide)return;
      const card=control.closest('.featureOption');if(card){card.title=guide.title;control.title=guide.title;appendLearningDetails(card.querySelector('span'),guide.paragraphs,'t_guide_enable');}
    });

    // Los planos de piezas son el bloque fijo obligatorio.
    const fixedPieces=Array.from(modal.querySelectorAll('.featureOption')).find(card=>card.querySelector('input[disabled]'));
    if(fixedPieces){
      const fg=tr&&tr.fixedPieces;
      const guide=fg?fg.title:'Las 768 entradas obligatorias representan 12 tipos/lados de piezas por 64 casillas, desde la perspectiva del jugador al que le toca mover. No se pueden quitar porque constituyen la descripción básica del tablero.';
      const fgPara=fg?fg.paragraphs:[
        '<strong>Es la base de la observación:</strong> indica qué pieza ocupa cada casilla y de qué bando es. Sin este bloque el MLP no tendría una codificación del tablero para evaluar.',
        'No se puede reducir ni desactivar en este experimento. Las opciones de movilidad, estado de partida y última jugada se suman a estas 768 entradas.'
      ];
      fixedPieces.title=guide;
      const dis=fixedPieces.querySelector('input[disabled]');if(dis)dis.title=guide;
      appendLearningDetails(fixedPieces.querySelector('span'),fgPara,'t_guide_req');
    }

    // Capas ocultas: explicación permanente; las filas se recrean al agregar/quitar.
    const architectureSection=Array.from(modal.querySelectorAll('.configSection')).find(section=>section.querySelector('.layerEditor'));
    if(architectureSection){
      const editor=architectureSection.querySelector('.layerEditor');
      if(editor){
        const ag=tr&&tr.architecture;
        if(ag)editor.title=ag.title;
        appendLearningDetails(editor.parentElement,ag?ag.paragraphs:[
          '<strong>Profundidad:</strong> agregar una fila incorpora otra transformación entre capas; quitarla hace la red más superficial. Más profundidad puede representar relaciones jerárquicas más complejas, pero hace más difícil optimizar y aumenta el recorrido de cálculo.',
          '<strong>Anchura:</strong> aumentar neuronas en una fila amplía la representación de esa capa. Puede capturar más patrones, pero las capas densas conectan cada neurona con todas las de la capa vecina: el coste crece aproximadamente como neuronas anteriores × neuronas nuevas.',
          '<strong>Reducir:</strong> quitar neuronas o capas ahorra memoria y acelera cada evaluación, pero una red demasiado pequeña puede quedarse corta (subajuste). Una red demasiado grande puede ser lenta, gastar el presupuesto y ajustar demasiado las pocas experiencias disponibles.',
          'La salida de este laboratorio es fija: una neurona con tanh que produce una evaluación entre −1 y +1. Las capas ocultas son las que se diseñan aquí.'
        ],'t_guide_depth');
      }
    }

    // Cada campo de capa aparece y se reconstruye dinámicamente.
    const layerWrap=modal.querySelector('.layerEditor');
    if(layerWrap){
      layerWrap.querySelectorAll('[data-layer-value]').forEach((input,index)=>{
        input.title='Neuronas de esta capa oculta. Aumentar el valor aumenta capacidad y el tamaño de las matrices conectadas; reducirlo ahorra memoria y tiempo, pero puede limitar lo que aprende.';
        input.setAttribute('aria-description',input.title);
      });
      layerWrap.querySelectorAll('[data-remove-layer]').forEach(button=>button.title='Quita esta capa: reduce profundidad, parámetros y coste de cálculo; también puede reducir la capacidad de representación.');
      const add=layerWrap.querySelector('[data-add-layer]');
      if(add)add.title='Agrega una nueva capa oculta. Aumenta profundidad y capacidad potencial, pero también memoria, coste de entrenamiento y tiempo para evaluar jugadas.';
    }

    // JSON: formato completo de importación/exportación de esta red.
    const jsonArea=modal.querySelector('[data-json-text]');
    if(jsonArea){
      const jg=tr&&tr.json;
      jsonArea.title=jg?jg.title:'Configuración completa en JSON: nombre, entradas, capas, activación, inicializador, optimizador e hiperparámetros de aprendizaje. Aplicar modifica el borrador; guardar participante confirma el cambio.';
      appendLearningDetails(jsonArea.parentElement,jg?jg.paragraphs:[
        'El JSON permite importar o compartir toda la configuración editable de esta red. No contiene pesos entrenados, historial de partidas ni estado del optimizador.',
        '<strong>Aplicar JSON</strong> carga los valores en el borrador del modal. <strong>Generar JSON</strong> vuelca la configuración visible. <strong>Copiar JSON</strong> la copia al portapapeles. Después de aplicar, todavía hay que pulsar «Guardar participante» para confirmar.'
      ],'t_guide_json');
    }
    const jsonTitles={
      '[data-json-apply]':'Valida el JSON y aplica sus valores al borrador del participante actual. No guarda hasta pulsar Guardar participante.',
      '[data-json-export]':'Genera un JSON con los valores que están visibles actualmente en este modal.',
      '[data-json-copy]':'Genera y copia la configuración JSON actual al portapapeles.',
      '[data-ai-prompt-generate]':'Crea un prompt con la configuración y los límites actuales para pedir a una IA una propuesta compatible.'
    };
    for(const [selector,title] of Object.entries(jsonTitles)){const el=modal.querySelector(selector);if(el)el.title=tr?(el.textContent):title;}
  });
}

installNetworkLearningGuides();
window.addEventListener('nnt:langchange',()=>{updateGlobalConfigSummary();updateRoundLabels();updateStatusText();updateNetworkDescriptions();renderGlobalMemorySummary();installNetworkLearningGuides();drawCurve();if(typeof networkDrafts!=='undefined'&&networkDrafts.A){renderNetworkLayerEditor('A');updateNetworkEditorPreview('A');}if(typeof networkDrafts!=='undefined'&&networkDrafts.B){renderNetworkLayerEditor('B');updateNetworkEditorPreview('B');}});
