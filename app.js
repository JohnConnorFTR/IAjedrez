/* ============================================================
   CONFIGURACIÓN DEL EXPERIMENTO
   Cada participante tiene su propia arquitectura, encoder y optimizador.
   Los presupuestos globales (rondas, reloj y MiB por red) son compartidos.
   ============================================================ */
let NET_A_NAME = "Model A";
let NET_A_LAYERS = [128, 64];
let NET_B_NAME = "Model B";
let NET_B_LAYERS = [128, 64];
const DEFAULT_CLOCK_SECONDS=5;
const DEFAULT_CLOCK_MINUTES=DEFAULT_CLOCK_SECONDS/60;
const DEFAULT_MEMORY_BUDGET_MIB=50;
function defaultNetworkSettings(){
  return {
    optimizer:'SGD', activation:'ReLU', outputActivation:'tanh', initializer:'He', learningRate:0.002,
    momentum:0.9, beta1:0.9, beta2:0.999, adamEpsilon:1e-8,
    gamma:0.995, lambda:0.70, epsilon:0.12, materialPrior:0.28,
    replayCapacity:1200, trainSteps:8,
    residualConnections:false,
    quantizationEnabled:false, quantizationMode:'manual',
    inputs:{mobility:false, ruleState:false, lastMove:false}
  };
}
function cloneNetworkSettings(settings){
  return {
    ...settings,
    outputActivation:settings.outputActivation??'tanh',
    quantizationEnabled:settings.quantizationEnabled===true,
    quantizationMode:settings.quantizationMode==='automatic'?'automatic':'manual',
    inputs:{...settings.inputs}
  };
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
  const quantizationBytes=settings.quantizationEnabled
    ?dims.slice(1).reduce((sum,rows,layer)=>sum+rows*dims[layer]+rows*Float32Array.BYTES_PER_ELEMENT,0)
      +dims.slice(1,-1).reduce((sum,n)=>sum+n*(Int8Array.BYTES_PER_ELEMENT+Float32Array.BYTES_PER_ELEMENT),0)
      +Math.max(0,dims.length-2)*Float32Array.BYTES_PER_ELEMENT
    :0;
  // Estimación conservadora del replay: índices dispersos + objeto/objetivo por muestra.
  const activeEstimate=Math.min(dims[0],600);
  const replayBytes=settings.replayCapacity*(activeEstimate*8+160);
  const layerStructureBytes=Math.max(0,dims.length-1)*4096;
  return (parameterAndOptimizerBytes+activationBytes+quantizationBytes+replayBytes+layerStructureBytes)/(1024*1024)*1.20+12;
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
    const weights=new Float32Array(count),scale=config.initializer==='Xavier'?Math.sqrt(6/(cols+rows)):Math.sqrt(2/cols);
    for(let i=0;i<count;i++)weights[i]=(Math.random()*2-1)*scale;
    W.push(weights);B.push(new Float32Array(rows));
  }
  const net={
    dims,W,B,config,optimizerStep:0,optimizerState:null,
    quantizedWeights:null,quantizedWeightScales:null,
    quantizedActivations:null,quantizedActivationValues:null,quantizedActivationScales:null,
    quantizedReady:false,requestedQuantizedInference:config.quantizationMode==='automatic',
    activeQuantizedInference:false
  };
  net.optimizerState=createOptimizerState(net);
  return net;
}
function sigmoid(z){
  if(z>=0){const exp=Math.exp(-z);return 1/(1+exp);}
  const exp=Math.exp(z);return exp/(1+exp);
}
const GELU_SQRT_2_OVER_PI=Math.sqrt(2/Math.PI);
const GELU_CUBIC_COEFFICIENT=0.044715;
function geluTanhArgument(z){
  return GELU_SQRT_2_OVER_PI*(z+GELU_CUBIC_COEFFICIENT*z*z*z);
}
function activateHidden(z,name){
  if(name==='SiLU')return z*sigmoid(z);
  if(name==='GELU')return 0.5*z*(1+Math.tanh(geluTanhArgument(z)));
  if(name==='Sigmoid')return sigmoid(z);
  if(name==='Tanh')return Math.tanh(z);
  if(name==='LeakyReLU')return z>0?z:0.01*z;
  return z>0?z:0;
}
function activationDerivative(z,a,name){
  if(name==='SiLU'){
    const s=sigmoid(z);
    return s+z*s*(1-s);
  }
  if(name==='GELU'){
    const t=Math.tanh(geluTanhArgument(z));
    const innerDerivative=GELU_SQRT_2_OVER_PI*(1+3*GELU_CUBIC_COEFFICIENT*z*z);
    return 0.5*(1+t)+0.5*z*(1-t*t)*innerDerivative;
  }
  if(name==='Sigmoid')return a*(1-a);
  if(name==='Tanh')return 1-a*a;
  if(name==='LeakyReLU')return z>0?1:0.01;
  return z>0?1:0;
}
function activateOutput(z,name){return name==='sigmoid'?sigmoid(z):Math.tanh(z);}
function signedOutputValue(raw,name){return name==='sigmoid'?2*raw-1:raw;}
function outputDerivative(raw,name){return name==='sigmoid'?2*raw*(1-raw):1-raw*raw;}
async function updateQuantizedLayer(net,layer){
  const rows=net.dims[layer+1],cols=net.dims[layer],weights=net.W[layer];
  const quantized=net.quantizedWeights[layer],scales=net.quantizedWeightScales[layer];
  for(let row=0;row<rows;row++){
    const offset=row*cols;
    let maxAbs=0;
    for(let col=0;col<cols;col++){
      const weight=weights[offset+col];
      if(!Number.isFinite(weight))throw new Error('Hay pesos no finitos en la capa '+(layer+1)+'.');
      maxAbs=Math.max(maxAbs,Math.abs(weight));
    }
    const scale=maxAbs>0?maxAbs/127:1;
    scales[row]=scale;
    for(let col=0;col<cols;col++)quantized[offset+col]=Math.max(-127,Math.min(127,Math.round(weights[offset+col]/scale)));
    if((row&31)===31)await sleep(0);
  }
}
async function prepareQuantizedInference(net){
  const hiddenDims=net.dims.slice(1,-1);
  net.quantizedWeights=net.W.map(weights=>new Int8Array(weights.length));
  net.quantizedWeightScales=net.B.map(bias=>new Float32Array(bias.length));
  net.quantizedActivations=hiddenDims.map(size=>new Int8Array(size));
  net.quantizedActivationValues=hiddenDims.map(size=>new Float32Array(size));
  net.quantizedActivationScales=new Float32Array(hiddenDims.length);
  for(let layer=0;layer<net.W.length;layer++)await updateQuantizedLayer(net,layer);
  net.quantizedReady=true;
}
async function refreshQuantizedInference(net){
  if(!net.config.quantizationEnabled)return;
  if(!net.quantizedReady)throw new Error('La caché INT8 no está preparada para '+net.config.quantizationMode+'.');
  for(let layer=0;layer<net.W.length;layer++)await updateQuantizedLayer(net,layer);
}
function forwardQuantized(net,active){
  if(!net.quantizedReady)throw new Error('La inferencia INT8 se solicitó antes de preparar su caché.');
  for(let layer=0;layer<net.W.length;layer++){
    const rows=net.dims[layer+1],cols=net.dims[layer],quantized=net.quantizedWeights[layer];
    const weightScales=net.quantizedWeightScales[layer],bias=net.B[layer],last=layer===net.W.length-1;
    const out=new Float32Array(rows);
    for(let row=0;row<rows;row++){
      const offset=row*cols;
      let sum=0;
      if(layer===0){
        for(const index of active)if(index>=0&&index<cols)sum+=quantized[offset+index];
        out[row]=bias[row]+sum*weightScales[row];
      }else{
        const input=net.quantizedActivations[layer-1],inputScale=net.quantizedActivationScales[layer-1];
        for(let col=0;col<cols;col++)sum+=quantized[offset+col]*input[col];
        out[row]=bias[row]+sum*weightScales[row]*inputScale;
      }
    }
    if(net.config.residualConnections&&layer>0&&!last&&rows===cols){
      const residual=net.quantizedActivationValues[layer-1];
      for(let row=0;row<rows;row++)out[row]+=residual[row];
    }
    if(last){
      const raw=activateOutput(out[0],net.config.outputActivation),value=signedOutputValue(raw,net.config.outputActivation);
      if(!Number.isFinite(value))throw new Error('La salida INT8 produjo un valor no finito.');
      return value;
    }
    let maxAbs=0;
    for(let row=0;row<rows;row++){
      if(!Number.isFinite(out[row]))throw new Error('La activación INT8 produjo un valor no finito en la capa '+(layer+1)+'.');
      out[row]=activateHidden(out[row],net.config.activation);
      maxAbs=Math.max(maxAbs,Math.abs(out[row]));
    }
    const activationScale=maxAbs>0?maxAbs/127:1;
    net.quantizedActivationScales[layer]=activationScale;
    const quantizedActivation=net.quantizedActivations[layer],activationValues=net.quantizedActivationValues[layer];
    for(let row=0;row<rows;row++){
      const value=Math.max(-127,Math.min(127,Math.round(out[row]/activationScale)));
      quantizedActivation[row]=value;
      activationValues[row]=value*activationScale;
    }
  }
  return 0;
}
function forward(net,active,useQuantized=false){
  if(useQuantized)return{acts:null,zs:null,out:forwardQuantized(net,active)};
  const acts=[active],zs=[];let a=null;
  for(let l=0;l<net.W.length;l++){
    const rows=net.dims[l+1],cols=net.dims[l],weights=net.W[l],z=new Float32Array(rows);z.set(net.B[l]);
    if(l===0){for(const idx of active){if(idx<0||idx>=cols)continue;for(let i=0;i<rows;i++)z[i]+=weights[i*cols+idx];}}
    else{for(let i=0;i<rows;i++){const off=i*cols,end=off+cols;let sum=z[i];for(let j=off;j<end;j++)sum+=weights[j]*a[j-off];z[i]=sum;}}
    const last=l===net.W.length-1;
    if(net.config.residualConnections&&l>0&&!last&&rows===cols)for(let i=0;i<rows;i++)z[i]+=a[i];
    zs[l]=z;const out=new Float32Array(rows);
    if(last){for(let i=0;i<rows;i++)out[i]=activateOutput(z[i],net.config.outputActivation);}
    else{for(let i=0;i<rows;i++)out[i]=activateHidden(z[i],net.config.activation);}
    a=out;acts[l+1]=a;
  }
  return{acts,zs,rawOut:a[0],out:signedOutputValue(a[0],net.config.outputActivation)};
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
  let delta=Float32Array.of((cache.out-target)*outputDerivative(cache.rawOut,net.config.outputActivation));
  for(let l=L-1;l>=0;l--){
    const prev=cache.acts[l],rows=net.dims[l+1],cols=net.dims[l];let dPrev=null;
    if(l>0){const weights=net.W[l],zPrev=cache.zs[l-1],aPrev=cache.acts[l];dPrev=new Float32Array(zPrev.length);for(let j=0;j<zPrev.length;j++){let sum=0;for(let i=0;i<rows;i++)sum+=weights[i*cols+j]*delta[i];if(net.config.residualConnections&&l<L-1&&rows===cols)sum+=delta[j];dPrev[j]=sum*activationDerivative(zPrev[j],aPrev[j],net.config.activation);}}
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
let clock={w:DEFAULT_CLOCK_SECONDS*1000,b:DEFAULT_CLOCK_SECONDS*1000},activeClock=null,clockStart=0,clockTimer=null,flagged=null;
function baseMs(){return Math.round(Math.max(0.05,Number(savedGlobalSettings.minutes)||DEFAULT_CLOCK_MINUTES)*60000);}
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
let tournamentReportContext=null;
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
function networkConfigurationTitle(key){
  return JSON.stringify(networkDraftJSON({name:currentName(key),layers:currentLayers(key),settings:currentSettings(key)}),null,2);
}
function setArchitectureCellText(key,text,title=''){
  const cell=document.getElementById(key==='A'?'netA_desc':'netB_desc');
  if(!cell)return;
  const span=document.createElement('span');
  span.className='archText';
  span.textContent=String(text);
  const button=document.createElement('button');
  button.id='quantizationToggle'+key;
  button.className='quantizationToggle';
  button.type='button';
  button.textContent='⚛';
  button.hidden=true;
  button.addEventListener('click',()=>toggleLiveQuantization(key));
  const automaticIndicator=document.createElement('span');
  automaticIndicator.id='quantizationAutomatic'+key;
  automaticIndicator.className='quantizationAutoIndicator';
  automaticIndicator.textContent='⚛';
  automaticIndicator.setAttribute('role','img');
  automaticIndicator.hidden=true;
  cell.replaceChildren(span,button,automaticIndicator);
  cell.title=[title,networkConfigurationTitle(key)].filter(Boolean).join('\n\n');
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
  renderLiveQuantizationControls();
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
      (parseFloat(style.paddingRight)||0)-
      (cell.querySelector('.quantizationToggle:not([hidden]), .quantizationAutoIndicator:not([hidden])')?.offsetWidth||0)-4;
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
let savedGlobalSettings={rounds:14,minutes:DEFAULT_CLOCK_MINUTES,memoryMiB:DEFAULT_MEMORY_BUDGET_MIB};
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
function currentMemoryBudgetMiB(){return Math.max(32,Number(document.getElementById('memoryBudget')?.value)||savedGlobalSettings.memoryMiB||DEFAULT_MEMORY_BUDGET_MIB);}
function formatClockSetting(minutes){
  const t=window.NNT_I18N?window.NNT_I18N.t:(key=>key);
  if(minutes<1)return Number((minutes*60).toFixed(2))+' '+t('js_sec_player');
  return minutes+' '+t('js_min_player');
}
function updateGlobalConfigSummary(){
  const el=document.getElementById('globalConfigSummary');
  if(!el)return;
  const rounds=savedGlobalSettings.rounds;
  const minutes=savedGlobalSettings.minutes;
  const memory=savedGlobalSettings.memoryMiB;
  const t=window.NNT_I18N?window.NNT_I18N.t:(k=>k);
  el.textContent=rounds+' '+t('js_rounds_word')+' · '+formatClockSetting(minutes)+' · '+memory+' MiB '+t('js_per_net');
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
      optimizer:get('optimizer').value,activation:get('activation').value,outputActivation:get('outputActivation').value,initializer:get('initializer').value,
      learningRate:num('learningRate'),momentum:num('momentum'),beta1:num('beta1'),beta2:num('beta2'),adamEpsilon:num('adamEpsilon'),
      gamma:num('gamma'),lambda:num('lambda'),epsilon:num('epsilon'),materialPrior:num('materialPrior'),
      trainSteps:num('trainSteps'),replayCapacity:num('replayCapacity'),
      residualConnections:get('residualConnections').checked,
      quantizationEnabled:get('quantizationEnabled').checked,
      quantizationMode:get('quantizationMode').value,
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
  for(const prop of ['optimizer','activation','outputActivation','initializer','learningRate','momentum','beta1','beta2','adamEpsilon','gamma','lambda','epsilon','materialPrior','trainSteps','replayCapacity'])get(prop).value=settings[prop];
  get('residualConnections').checked=settings.residualConnections;
  get('quantizationEnabled').checked=settings.quantizationEnabled;
  get('quantizationMode').value=settings.quantizationMode;
  updateQuantizationFields(key);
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
  if(typeof c.residualConnections!=='boolean')return'La opción de conexiones residuales debe ser verdadera o falsa.';
  if(c.residualConnections&&!draft.layers.slice(1).some((size,index)=>size===draft.layers[index]))return'Las conexiones residuales necesitan al menos dos capas ocultas consecutivas con la misma cantidad de neuronas.';
  if(typeof c.quantizationEnabled!=='boolean')return'La opción de cuantización debe ser verdadera o falsa.';
  if(!['manual','automatic'].includes(c.quantizationMode))return'El modo de cuantización debe ser manual o automático.';
  if(!['SGD','Momentum','Adam'].includes(c.optimizer))return'Optimizador no reconocido. Elegí SGD, Momentum o Adam.';
  if(!['ReLU','LeakyReLU','Tanh','Sigmoid','SiLU','GELU'].includes(c.activation))return'Función de activación oculta no reconocida.';
  if(!['tanh','sigmoid'].includes(c.outputActivation))return'Función de activación de salida no reconocida.';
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
function updateQuantizationFields(key){
  const modal=networkModal(key);
  modal.querySelector('[data-setting="quantizationMode"]').disabled=!modal.querySelector('[data-setting="quantizationEnabled"]').checked;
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
        residualConnections:s.residualConnections,
        quantization:{enabled:s.quantizationEnabled,mode:s.quantizationMode},
        outputUnits:1,
        outputActivation:s.outputActivation,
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
    const outputActivation=a.outputActivation??'tanh';
    if(a.outputUnits!==1||!['tanh','sigmoid'].includes(outputActivation))throw new Error('architecture.outputUnits debe ser 1 y outputActivation debe ser "tanh" o "sigmoid".');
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
        outputActivation,
        initializer:a.weightInitializer,
        quantizationEnabled:false,
        quantizationMode:'manual',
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
    if(a.residualConnections!==undefined&&typeof a.residualConnections!=='boolean')
      throw new Error('architecture.residualConnections debe ser true o false.');
    draft.settings.residualConnections=a.residualConnections===true;
    if(a.quantization!==undefined){
      if(!a.quantization||typeof a.quantization!=='object'||Array.isArray(a.quantization))throw new Error('architecture.quantization debe ser un objeto.');
      if(a.quantization.enabled!==undefined&&typeof a.quantization.enabled!=='boolean')
        throw new Error('architecture.quantization.enabled debe ser true o false.');
      if(a.quantization.mode!==undefined&&!['manual','automatic'].includes(a.quantization.mode))
        throw new Error('architecture.quantization.mode debe ser "manual" o "automatic".');
      draft.settings.quantizationEnabled=a.quantization.enabled===true;
      draft.settings.quantizationMode=a.quantization.mode==='automatic'?'automatic':'manual';
    }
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
  if(architecture.outputActivation!==undefined)settings.outputActivation=architecture.outputActivation;
  if(architecture.weightInitializer)settings.initializer=architecture.weightInitializer;
  const draft={name:String(root.name??root.participantName??currentDraft.name).trim(),layers:layers.map(value=>typeof value==='number'?value:NaN),settings:{...settings,inputs:mergedInputs}};
  if(architecture.residualConnections!==undefined){
    if(typeof architecture.residualConnections!=='boolean')throw new Error('"architecture.residualConnections" debe ser true o false.');
    draft.settings.residualConnections=architecture.residualConnections;
  }
  if(architecture.quantization!==undefined){
    if(!architecture.quantization||typeof architecture.quantization!=='object'||Array.isArray(architecture.quantization))
      throw new Error('"architecture.quantization" debe ser un objeto.');
    if(architecture.quantization.enabled!==undefined&&typeof architecture.quantization.enabled!=='boolean')
      throw new Error('"architecture.quantization.enabled" debe ser true o false.');
    if(architecture.quantization.mode!==undefined&&!['manual','automatic'].includes(architecture.quantization.mode))
      throw new Error('"architecture.quantization.mode" debe ser "manual" o "automatic".');
    draft.settings.quantizationEnabled=architecture.quantization.enabled===true;
    draft.settings.quantizationMode=architecture.quantization.mode==='automatic'?'automatic':'manual';
  }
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
  const opponentKey=key==='A'?'B':'A';
  const opponentDraft={
    name:currentName(opponentKey),
    layers:currentLayers(opponentKey),
    settings:currentSettings(opponentKey)
  };
  const context={
    tournament:{
      rounds:savedGlobalSettings.rounds,
      officialClockMinutesPerPlayerPerGame:savedGlobalSettings.minutes,
      memoryBudgetMiBPerNetwork:savedGlobalSettings.memoryMiB
    },
    winnerRule:'Official chess points decide the tournament. Training efficiency is used only to break a tie in chess points. The weighted experimental score is informational only.',
    experimentalScore:{
      chessWeight:SCORE_CHESS_WEIGHT,
      efficiencyWeight:SCORE_EFFICIENCY_WEIGHT,
      trainingReferenceSecondsPerRound:TRAINING_REFERENCE_SECONDS_PER_ROUND
    }
  };
  const lines=[
    'TASK',
    'Design a strong, practical configuration for the selected neural-network participant in the chess tournament. You may change its network-level settings, but do not change tournament-wide settings or invent unsupported features. Optimize for chess performance first; do not maximize model size just to use memory.',
    '',
    'HOW THE ENGINE WORKS',
    'The chess engine generates legal moves. The MLP does not generate moves or enforce chess rules; it evaluates resulting positions from the side-to-move perspective and returns one signed value in [-1, 1]. The output can use tanh or sigmoid (sigmoid outputs are mapped back to this signed range for game evaluation). The engine also applies a material preference. It does not perform deep tree search. Networks start each tournament with fresh random weights; learning is retained between rounds within that tournament only.',
    '',
    'ACTUAL TOURNAMENT CONTEXT',
    JSON.stringify(context,null,2),
    '',
    'CURRENT CONFIGURATIONS',
    'The first JSON is the editable configuration for the selected participant. Use it as the starting point; change settings only when you can justify the change.',
    JSON.stringify(networkDraftJSON(draft),null,2),
    'The second JSON is the opponent configuration for context only. Do not modify or include it in your answer.',
    JSON.stringify(networkDraftJSON(opponentDraft),null,2),
    '',
    'DESIGN REQUIREMENTS',
    'Use only a fully connected MLP. Hidden activations: ReLU, LeakyReLU, Tanh, Sigmoid, SiLU, or GELU. SiLU(x)=x*sigmoid(x); GELU uses the tanh approximation. Initializers: He or Xavier. Optimizers: SGD, Momentum, or Adam. Output: one unit with activation "tanh" or "sigmoid".',
    'architecture.residualConnections is a boolean, default false. If true, add identity skip connections between consecutive hidden layers only when their widths match. At least one such pair is required; this adds no trainable parameters.',
    'architecture.quantization is {enabled:boolean, mode:"manual"|"automatic"}. Default to {enabled:false,mode:"manual"}. If enabled, preserve the Float32 master weights for training and create an INT8 inference copy. Automatic uses INT8 for every turn; manual exposes an independent in-tournament toggle applied at the next turn. Do not claim it is faster without measuring it in this browser.',
    'Required input: piecePlanes=true (768 units). Optional inputs: mobility (+256), ruleState (+14), lastMove (+128). Set inputUnits to exactly 768 plus the enabled optional groups.',
    'Choose layer sizes, optimizer, learning rate, training updates, and replay capacity based on the actual clock, number of rounds, opponent configuration, and memory estimate. There is no required layer count or target percentage of memory use. Leave a sensible safety margin; a larger network can lose on time because every legal move is evaluated.',
    '',
    'MEMORY CHECK',
    'Estimate dims=[inputUnits,...hiddenLayers,1]. Parameters=sum(previousSize*nextSize+nextSize) across layers. Parameter/optimizer multiplier: SGD=1, Momentum=2, Adam=3. Add activations=sum(dims)*4*3 bytes; if quantization.enabled, add approximately one byte per parameter for the INT8 weight copy, four bytes per output scale, and INT8/Float32 hidden-activation scratch; replay=replayCapacity*(min(inputUnits,600)*8+160) bytes; layer structures=(number of dense layers)*4096 bytes. Estimated MiB=((parameterAndOptimizerBytes+activationBytes+quantizationBytes+replayBytes+layerStructureBytes)/1048576)*1.20+12.',
    'The estimate must not exceed the actual per-network memory budget in the context. It is an estimate, not a hard browser memory limit. Do not target maximum utilization at the expense of inference speed.',
    '',
    'SUPPORTED SETTINGS AND VALIDATION',
    'hiddenLayers: non-empty array of positive safe integers. No fixed layer/neuron maximum is imposed; memory and runtime are the practical limits.',
    'optimizer.type: SGD, Momentum, or Adam. learningRate: 0.000001 to 1. Momentum momentum: 0 inclusive to less than 1. Adam beta1 and beta2: strictly between 0 and 1; Adam epsilon: greater than 0 and at most 0.1. Include all optimizer fields even when unused.',
    'learning.updatesPerGame: integer 1–1000. replayCapacity: integer 1–20000. gamma, lambda, explorationEpsilon: 0–1. materialPrior: 0–2.',
    '',
    'OUTPUT RULES',
    'Set participant.name to the name of the chatbot or model generating this response. It must be 1–10 characters; if its full name is longer, use a recognizable abbreviation. Do not use the current participant name or invent another model identity.',
    'Return only valid JSON with schemaVersion=2 and one participant object. Include exactly these supported fields:',
    'participant: name, architecture, inputs, optimizer, learning.',
    'architecture: type="MLP", inputUnits, hiddenLayers, hiddenActivation, residualConnections, quantization:{enabled,mode}, outputUnits=1, outputActivation="tanh"|"sigmoid", weightInitializer.',
    'inputs: piecePlanes=true, mobility, ruleState, lastMove (all booleans).',
    'optimizer: type, learningRate, momentum, beta1, beta2, epsilon.',
    'learning: updatesPerGame, replayCapacity, gamma, lambda, explorationEpsilon, materialPrior.',
    'Use valid JSON strings, numbers, and booleans. No comments, Markdown, extra properties, nulls, or placeholders. Do not include tournament-wide settings or opponent configuration in the output.',
    '',
    'Before returning the JSON, check that inputUnits matches the selected inputs, all values meet the ranges above, and estimated memory is within budget with a safety margin. Return the final configuration only.'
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
    modal.addEventListener('input',event=>{
      if(event.target.matches('[data-setting="optimizer"]'))updateOptimizerFields(key);
      if(event.target.matches('[data-setting="quantizationEnabled"]'))updateQuantizationFields(key);
      if(!event.target.matches('[data-json-text]'))updateNetworkEditorPreview(key);
    });
    modal.addEventListener('change',()=>{updateQuantizationFields(key);updateNetworkEditorPreview(key);});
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
function networkByKey(key){return key==='A'?netA:netB;}
function renderLiveQuantizationControls(){
  const t=window.NNT_I18N?window.NNT_I18N.t:(key=>key);
  for(const key of ['A','B']){
    const net=networkByKey(key),settings=running&&net?net.config:currentSettings(key);
    const manual=!!(running&&settings.quantizationEnabled&&settings.quantizationMode==='manual');
    const button=document.getElementById('quantizationToggle'+key);
    if(!button)continue;
    const automaticIndicator=document.getElementById('quantizationAutomatic'+key);
    const visible=running&&manual;
    const automatic=!!(settings.quantizationEnabled&&settings.quantizationMode==='automatic');
    const requested=!!(net&&net.requestedQuantizedInference);
    const action=t(requested?'t_live_quant_deactivate':'t_live_quant_activate');
    button.hidden=!visible;
    button.disabled=visible&&!net.quantizedReady;
    button.title=action;
    button.setAttribute('aria-label',action);
    button.classList.toggle('quantizationActive',!!(net&&(net.activeQuantizedInference||requested)));
    if(automaticIndicator){
      const label=t('t_live_quant_auto');
      automaticIndicator.hidden=!automatic;
      automaticIndicator.title=label;
      automaticIndicator.setAttribute('aria-label',label);
    }
  }
  renderPendingQuantizationStatus();
  fitArchitectureCellFonts();
}
function renderPendingQuantizationStatus(){
  const status=document.getElementById('quantizationPending');
  if(!status)return;
  const t=window.NNT_I18N?window.NNT_I18N.t:(key=>key);
  const pending=['A','B'].filter(key=>{
    const net=networkByKey(key);
    return running&&net&&net.config.quantizationEnabled&&net.config.quantizationMode==='manual'&&net.quantizedReady&&net.requestedQuantizedInference!==net.activeQuantizedInference;
  });
  status.textContent=pending.map(key=>{
    const net=networkByKey(key),message=net.requestedQuantizedInference?'t_live_quant_pending_enable':'t_live_quant_pending_disable';
    return playerName(key==='A')+': '+t(message);
  }).join(' · ');
  status.hidden=pending.length===0;
}
function toggleLiveQuantization(key){
  const net=networkByKey(key);
  if(!running||!net||!net.config.quantizationEnabled||net.config.quantizationMode!=='manual'||!net.quantizedReady)return;
  net.requestedQuantizedInference=!net.requestedQuantizedInference;
  renderLiveQuantizationControls();
}
function activateQuantizationForRound(net){
  net.activeQuantizedInference=net.config.quantizationEnabled&&(
    net.config.quantizationMode==='automatic'||net.requestedQuantizedInference
  );
  renderLiveQuantizationControls();
  return net.activeQuantizedInference;
}

function updateRoundLabels(){const t=window.NNT_I18N?window.NNT_I18N.t:(k=>k);document.querySelector('#clockW .name').textContent=playerName(currentAIsWhite)+' · '+t('js_white');document.querySelector('#clockB .name').textContent=playerName(!currentAIsWhite)+' · '+t('js_black');document.querySelector('#capW .capName').textContent=t('t_cap_w');document.querySelector('#capB .capName').textContent=t('t_cap_b');updateCaptured();}
function renderCapturedPieces(container,pieces,color){
  const fragment=document.createDocumentFragment();
  for(const piece of pieces){
    const sidePiece=color==='w'?piece.toUpperCase():piece.toLowerCase();
    const glyph=PIECES[sidePiece];
    if(!glyph)continue;
    const item=document.createElement('span');
    item.className='capPiece';
    item.textContent=glyph;
    fragment.appendChild(item);
  }
  container.replaceChildren(fragment);
}
function updateCaptured(){
  renderCapturedPieces(document.querySelector('#capW .capGlyphs'),capByW,'w');
  renderCapturedPieces(document.querySelector('#capB .capGlyphs'),capByB,'b');
}
function updateStatusText(){if(gameOver){document.getElementById('status').textContent=gameOverMsg;return;}const t=window.NNT_I18N?window.NNT_I18N.t:(k=>k);const name=turn==='w'?playerName(currentAIsWhite):playerName(!currentAIsWhite),cn=turn==='w'?t('js_white'):t('js_black');document.getElementById('status').textContent=t('js_turn_of')+' '+name+' ('+cn+')'+(inCheck(turn)?' · ¡JAQUE!':'');}
function addLog(html){const log=document.getElementById('log'),d=document.createElement('div');d.innerHTML=html;log.appendChild(d);log.scrollTop=log.scrollHeight;}
function paramScore(pts,rounds,trainingSec){if(rounds<=0)return{chess:0,efficiency:0,total:0};const chess=100*(pts/rounds);const avgTraining=trainingSec/rounds;const efficiency=100/(1+(avgTraining/TRAINING_REFERENCE_SECONDS_PER_ROUND));const total=SCORE_CHESS_WEIGHT*chess+SCORE_EFFICIENCY_WEIGHT*efficiency;return{chess,efficiency,total};}
function tournamentWinner(ptsA,ptsB,efficiencyA,efficiencyB){
  if(ptsA!==ptsB)return ptsA>ptsB?'A':'B';
  if(efficiencyA===efficiencyB)return null;
  return efficiencyA>efficiencyB?'A':'B';
}
function winnerFirstPair(winnerKey,valueA,valueB){return winnerKey==='B'?[valueB,valueA]:[valueA,valueB];}
function updateStatsUI(roundsCompleted=history.length){
  for(const [key,prefix] of [['A','a'],['B','b']]){
    const s=stats[key],score=paramScore(s.pts,roundsCompleted,s.trainingSec);
    document.getElementById(prefix+'G').textContent=s.g;document.getElementById(prefix+'E').textContent=s.e;document.getElementById(prefix+'P').textContent=s.p;document.getElementById(prefix+'Pts').textContent=s.pts.toFixed(1);
    document.getElementById(prefix+'Train').textContent=formatDuration(s.trainingSec);document.getElementById(prefix+'Eff').textContent=roundsCompleted?score.efficiency.toFixed(2):'—';document.getElementById(prefix+'Score').textContent=roundsCompleted?score.total.toFixed(2):'—';
  }
}
function formatDuration(sec){if(!Number.isFinite(sec)||sec<0)return'0 s';if(sec<60)return sec.toFixed(2)+' s';return Math.floor(sec/60)+' min '+(sec%60).toFixed(1)+' s';}
function renderTournamentFinalReport(rounds,stopped){
  tournamentReportContext={rounds,stopped};
  document.getElementById('viewTournamentReport').disabled=false;
}
function buildTournamentFinalReport(rounds,stopped){
  const completed=history.length;
  const a=paramScore(stats.A.pts,completed,stats.A.trainingSec),b=paramScore(stats.B.pts,completed,stats.B.trainingSec);
  const winnerKey=tournamentWinner(stats.A.pts,stats.B.pts,a.efficiency,b.efficiency);
  const [firstChessPts,secondChessPts]=winnerFirstPair(winnerKey,stats.A.pts,stats.B.pts);
  const [firstEfficiency,secondEfficiency]=winnerFirstPair(winnerKey,a.efficiency,b.efficiency);
  const winner=winnerKey==='A'?playerName(true):winnerKey==='B'?playerName(false):'Empate';
  const maxReportCharacters=180000,reservedNoticeCharacters=220;
  const lines=[];
  let reportCharacters=0,truncated=false;
  const addLine=text=>{
    const line=String(text??''),size=line.length+1;
    if(reportCharacters+size>maxReportCharacters-reservedNoticeCharacters){truncated=true;return false;}
    lines.push(line);reportCharacters+=size;return true;
  };
  const modelAConfig=networkDraftJSON({name:NET_A_NAME,layers:NET_A_LAYERS,settings:NET_A_SETTINGS});
  const modelBConfig=networkDraftJSON({name:NET_B_NAME,layers:NET_B_LAYERS,settings:NET_B_SETTINGS});
  const totalThinkingA=completedGames.reduce((sum,game)=>sum+(game.timeA||0),0);
  const totalThinkingB=completedGames.reduce((sum,game)=>sum+(game.timeB||0),0);
  const totalMovesA=completedGames.reduce((sum,game)=>sum+(game.movesA||0),0);
  const totalMovesB=completedGames.reduce((sum,game)=>sum+(game.movesB||0),0);
  addLine('INFORME COMPLETO DEL TORNEO');
  addLine('Estado: '+(stopped?'detenido':'finalizado')+' · Rondas completadas: '+completed+' / '+rounds+' · Tiempo total: '+document.getElementById('tournamentElapsed').textContent);
  addLine('Configuración global: '+savedGlobalSettings.rounds+' rondas · reloj '+formatClockSetting(savedGlobalSettings.minutes)+' por partida · '+savedGlobalSettings.memoryMiB+' MiB estimados por red · sin incremento.');
  addLine('Criterio del torneo: los puntos oficiales de ajedrez determinan el ganador; la eficiencia solo desempata. El puntaje experimental ponderado es informativo.');
  addLine('Pesos del puntaje experimental: ajedrez '+SCORE_CHESS_WEIGHT+' · eficiencia '+SCORE_EFFICIENCY_WEIGHT+' · referencia de entrenamiento '+TRAINING_REFERENCE_SECONDS_PER_ROUND+' s/ronda.');
  addLine('');
  addLine('CONFIGURACIÓN JSON DE MODEL A');
  addLine(JSON.stringify(modelAConfig,null,2));
  addLine('');
  addLine('CONFIGURACIÓN JSON DE MODEL B');
  addLine(JSON.stringify(modelBConfig,null,2));
  addLine('');
  addLine('RESULTADOS ACUMULADOS');
  addLine(playerName(true)+' · G '+stats.A.g+' · E '+stats.A.e+' · P '+stats.A.p+' · puntos de ajedrez '+stats.A.pts.toFixed(1)+' · eficiencia '+a.efficiency.toFixed(2)+'/100 · puntaje experimental '+a.total.toFixed(2)+'/100 · entrenamiento '+formatDuration(stats.A.trainingSec)+' · pensamiento '+formatDuration(totalThinkingA)+' en '+totalMovesA+' jugadas.');
  addLine(playerName(false)+' · G '+stats.B.g+' · E '+stats.B.e+' · P '+stats.B.p+' · puntos de ajedrez '+stats.B.pts.toFixed(1)+' · eficiencia '+b.efficiency.toFixed(2)+'/100 · puntaje experimental '+b.total.toFixed(2)+'/100 · entrenamiento '+formatDuration(stats.B.trainingSec)+' · pensamiento '+formatDuration(totalThinkingB)+' en '+totalMovesB+' jugadas.');
  addLine('Resultado del torneo: '+winner+' · '+firstChessPts.toFixed(1)+'–'+secondChessPts.toFixed(1)+(stats.A.pts===stats.B.pts?' · eficiencia '+firstEfficiency.toFixed(2)+' / '+secondEfficiency.toFixed(2):'')+'.');
  addLine('');
  addLine('RESULTADOS POR RONDA');
  for(const game of completedGames){
    const white=game.aWhite?playerName(true):playerName(false),black=game.aWhite?playerName(false):playerName(true);
    const gameMoves=game.moves||[];
    const resultText=game.aborted?'SIN RESULTADO (interrumpida)':game.result==='draw'?'TABLAS':game.result==='w'?'1–0':'0–1';
    const gameWinner=game.aborted?'sin resultado':game.result==='draw'?'empate':((game.result==='w')===game.aWhite?playerName(true):playerName(false));
    if(!addLine('Ronda '+game.round+' · '+resultText+' · ganador: '+gameWinner+' · blancas: '+white+' · negras: '+black+' · jugadas: '+gameMoves.length+' · motivo: '+(game.reason||game.msg||'sin detalle')))break;
    if(!addLine('Pensamiento: A '+formatDuration(game.timeA||0)+' ('+(game.movesA||0)+' jugadas) · B '+formatDuration(game.timeB||0)+' ('+(game.movesB||0)+' jugadas).'))break;
    if(!addLine('Turnos con modo INT8: A '+(game.quantizedTurnsA||0)+' · B '+(game.quantizedTurnsB||0)+'.'))break;
    if(game.training){
      if(!addLine('Entrenamiento: A '+formatDuration(game.training.A.seconds)+' · '+game.training.A.examples+' posiciones · error '+game.training.A.loss.toFixed(5)+'; B '+formatDuration(game.training.B.seconds)+' · '+game.training.B.examples+' posiciones · error '+game.training.B.loss.toFixed(5)+'.'))break;
      if(!addLine('Validación material: A '+game.validationA.toFixed(5)+' · B '+game.validationB.toFixed(5)+'.'))break;
    }
    if(gameMoves.length){
      const displayedMoves=gameMoves.slice(0,250);
      const san= formatSanSequence(displayedMoves);
      if(!addLine('Secuencia SAN'+(displayedMoves.length<gameMoves.length?' (primeras 250 jugadas; secuencia recortada)':'')+': '+san))break;
    }else if(!addLine('Sin jugadas registradas.'))break;
    if(!addLine(''))break;
  }
  if(truncated)lines.push('[Informe recortado al límite de seguridad de '+maxReportCharacters+' caracteres para evitar bloquear la página. Las configuraciones y resultados acumulados se incluyen al principio.]');
  return lines.join('\n');
}
function openTournamentReport(){
  if(!tournamentReportContext)return;
  const {rounds,stopped}=tournamentReportContext;
  const report=document.getElementById('tournamentReportText');
  const t=window.NNT_I18N?window.NNT_I18N.t:(key=>key);
  try{
    report.textContent=buildTournamentFinalReport(rounds,stopped);
  }catch(error){
    console.error('Failed to generate tournament report',error);
    report.textContent=t('t_report_generation_failed')+': '+(error&&error.message?error.message:String(error));
  }
  document.getElementById('tournamentReportCopyStatus').textContent='';
  showModal('tournamentReportModal');
}
async function copyTournamentReport(){
  const report=document.getElementById('tournamentReportText');
  const status=document.getElementById('tournamentReportCopyStatus');
  const t=window.NNT_I18N?window.NNT_I18N.t:(key=>key);
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText){
      await navigator.clipboard.writeText(report.textContent);
    }else{
      const range=document.createRange();
      range.selectNodeContents(report);
      const selection=window.getSelection();
      if(!selection)throw new Error('selection_unavailable');
      selection.removeAllRanges();selection.addRange(range);
      if(!document.execCommand||!document.execCommand('copy'))throw new Error('clipboard_unavailable');
    }
    status.textContent=t('t_report_copied');
  }catch(error){
    const range=document.createRange();
    range.selectNodeContents(report);
    const selection=window.getSelection();
    if(selection){selection.removeAllRanges();selection.addRange(range);}
    status.textContent=t('t_report_copy_failed');
  }
}


/* ===================== SELECCIÓN DE JUGADAS ===================== */
async function chooseMove(net,color,moves,eps,prior,useQuantized){
  if(!moves.length)return null;
  // Epsilon-greedy auténtico: algunas veces elige una jugada legal al azar,
  // no solo reordena la lista antes de evaluar todas.
  if(!running)return null;
  if(eps>0&&Math.random()<eps)return moves[Math.floor(Math.random()*moves.length)];
  let best=null,bestScore=-Infinity;
  for(const m of moves){
    if(!running||currentClock(color)<=0)break;
    const captured=board[m.to.r][m.to.c],snap=applyMove(m);
    const opponentValue=forward(net,encodeSparse(net.config),useQuantized).out;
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
  const whiteMoveNumbers=new Set(moves.filter(move=>move.color==='w').map(move=>move.moveNumber));
  for(const move of moves){
    if(move.color==='w')out.push(move.moveNumber+'. '+move.san);
    else if(out.length&&whiteMoveNumbers.has(move.moveNumber))out[out.length-1]+=' '+move.san;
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
  const records={A:[],B:[]},moveLog=[];let ply=0,result=null,msg='',timeUsedA=0,timeUsedB=0,movesA=0,movesB=0,quantizedTurnsA=0,quantizedTurnsB=0;
  while(!gameOver&&running){
    const color=turn,isAColor=(color==='w')===whiteIsA,net=color==='w'?whiteNet:blackNet;
    const useQuantized=net.activeQuantizedInference;
    if(useQuantized){if(isAColor)quantizedTurnsA++;else quantizedTurnsB++;}
    startClock(color);
    const t0=performance.now();
    // Cada red guarda estados de sus propios turnos. La perspectiva de entrada
    // siempre es la del jugador al que le toca mover.
    const active=encodeSparse(net.config);records[isAColor?'A':'B'].push({active});
    const legal=allLegalMoves(color);let move=null;
    if(flagged!==color&&currentClock(color)>0)move=await chooseMove(net,color,legal,net.config.epsilon,net.config.materialPrior,useQuantized);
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
  if(!running&&!gameOver)return{aborted:true,result:null,msg:'Partida detenida por el usuario.',records,plies:ply,timeA:timeUsedA,timeB:timeUsedB,movesA,movesB,quantizedTurnsA,quantizedTurnsB,moves:moveLog};
  if(!gameOver)return{aborted:true,result:null,msg:'Partida interrumpida sin resultado.',records,plies:ply,timeA:timeUsedA,timeB:timeUsedB,movesA,movesB,quantizedTurnsA,quantizedTurnsB,moves:moveLog};
  drawBoard();
  return{aborted:false,result,records,plies:ply,msg,timeA:timeUsedA,timeB:timeUsedB,movesA,movesB,quantizedTurnsA,quantizedTurnsB,moves:moveLog};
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
function validationError(net,set,useQuantized=false){let sum=0;for(const item of set)sum+=Math.abs(forward(net,item.active,useQuantized).out-item.target);return set.length?sum/set.length:0;}


/* ===================== GRÁFICOS ===================== */
function chartSeries(metric){
  const t=window.NNT_I18N?window.NNT_I18N.t:(k=>k);
  if(metric==='score')return{title:t('t_opt_score'),unit:'pts',a:history.map(p=>p.scoreA),b:history.map(p=>p.scoreB),kind:'line',info:t('c_score_i')};
  if(metric==='chess')return{title:t('t_opt_chess'),unit:'pts',a:history.map(p=>p.ptsA),b:history.map(p=>p.ptsB),kind:'line',info:t('c_chess_i')};
  if(metric==='training')return{title:t('t_opt_train'),unit:'s',a:history.map(p=>p.trainA),b:history.map(p=>p.trainB),kind:'bar',info:t('c_train_i')};
  if(metric==='loss')return{title:t('t_opt_loss'),unit:'err',a:history.map(p=>p.lossA),b:history.map(p=>p.lossB),kind:'line',info:t('c_loss_i')};
  if(metric==='thinking')return{title:t('t_opt_think'),unit:'s',a:history.map(p=>p.thinkA),b:history.map(p=>p.thinkB),kind:'bar',info:t('c_think_i')};
  return{title:t('t_opt_val'),unit:'err',a:history.map(p=>p.validationA),b:history.map(p=>p.validationB),kind:'line',info:t('c_val_i')};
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
    if(memA>budget||memB>budget)throw new Error('Presupuesto insuficiente por red ('+budget+' MiB). '+playerName(true)+': '+memA.toFixed(1)+' MiB; '+playerName(false)+': '+memB.toFixed(1)+' MiB. Reducí las capas o aumentá el presupuesto en 🔧.');
    const inputsWord=window.NNT_I18N?window.NNT_I18N.t('js_inputs'):'entradas';
    setArchitectureCellText('A',dimsA[0]+' '+inputsWord+' → '+dimsA.slice(1).join('→')+' · '+formatParams(pA)+' · '+NET_A_SETTINGS.optimizer+' · ~'+memA.toFixed(1)+' MiB');
    setArchitectureCellText('B',dimsB[0]+' '+inputsWord+' → '+dimsB.slice(1).join('→')+' · '+formatParams(pB)+' · '+NET_B_SETTINGS.optimizer+' · ~'+memB.toFixed(1)+' MiB');
  }catch(err){document.getElementById('status').textContent='No se puede iniciar el torneo: '+err.message;document.getElementById('phase').textContent='Revisá la configuración';return;}
  running=true;document.getElementById('start').disabled=true;document.getElementById('stop').disabled=false;document.getElementById('viewTournamentReport').disabled=true;tournamentReportContext=null;document.getElementById('tournamentReportText').textContent='';document.getElementById('tournamentReportCopyStatus').textContent='';setConfigurationControlsDisabled(true);document.getElementById('log').innerHTML='';document.getElementById('status').textContent='';
  stats={A:{g:0,e:0,p:0,pts:0,trainingSec:0},B:{g:0,e:0,p:0,pts:0,trainingSec:0}};replay={A:[],B:[]};history=[];completedGames=[];latestLoss={A:0,B:0};latestValidation={A:0,B:0};updateStatsUI(0);drawCurve();
  const rounds=Math.max(1,Number(savedGlobalSettings.rounds)||14);
  startTournamentTimer();
  try{
    document.getElementById('phase').textContent='Creando redes desde cero…';
    netA=makeNet(dimsA,NET_A_SETTINGS);netB=makeNet(dimsB,NET_B_SETTINGS);
    renderLiveQuantizationControls();
    if(NET_A_SETTINGS.quantizationEnabled||NET_B_SETTINGS.quantizationEnabled){
      document.getElementById('phase').textContent='Preparando las copias de inferencia INT8…';
      await Promise.all([
        NET_A_SETTINGS.quantizationEnabled?prepareQuantizedInference(netA):Promise.resolve(),
        NET_B_SETTINGS.quantizationEnabled?prepareQuantizedInference(netB):Promise.resolve()
      ]);
    }
    renderLiveQuantizationControls();
  }catch(err){
    netA=null;netB=null;running=false;resetTournamentTimer();renderLiveQuantizationControls();
    document.getElementById('phase').textContent='No se pudieron crear las redes';
    document.getElementById('status').textContent='El navegador no pudo reservar la memoria solicitada: '+err.message+'. Probá con menos neuronas por capa.';
    document.getElementById('start').disabled=false;document.getElementById('stop').disabled=true;setConfigurationControlsDisabled(false);return;
  }
  const validationSetA=createValidationSet(netA),validationSetB=createValidationSet(netB);
  let initialVA=validationError(netA,validationSetA,netA.config.quantizationEnabled&&netA.config.quantizationMode==='automatic');
  let initialVB=validationError(netB,validationSetB,netB.config.quantizationEnabled&&netB.config.quantizationMode==='automatic');
  const tr=window.NNT_I18N?window.NNT_I18N.t:(k=>k);
  addLog('<b>'+tr('log_new_tournament')+'</b> · '+rounds+' '+tr('js_rounds_word'));
  addLog('A = '+escapeHtml(playerName(true))+' · '+dimsA.join('→')+' · '+NET_A_SETTINGS.optimizer+' · '+inputDimension(NET_A_SETTINGS)+' '+tr('js_inputs')+' ('+formatParams(pA)+') · '+(NET_A_SETTINGS.quantizationEnabled?'INT8 '+NET_A_SETTINGS.quantizationMode:'Float32'));
  addLog('B = '+escapeHtml(playerName(false))+' · '+dimsB.join('→')+' · '+NET_B_SETTINGS.optimizer+' · '+inputDimension(NET_B_SETTINGS)+' '+tr('js_inputs')+' ('+formatParams(pB)+') · '+(NET_B_SETTINGS.quantizationEnabled?'INT8 '+NET_B_SETTINGS.quantizationMode:'Float32'));
  addLog(tr('log_val_mat')+' · A='+initialVA.toFixed(4)+' · B='+initialVB.toFixed(4));

  const firstAWhite=Math.random()<0.5;
  let stopReason='';
  for(let round=1;round<=rounds&&running;round++){
    const aWhite=(round%2===1)?firstAWhite:!firstAWhite;currentAIsWhite=aWhite;updateRoundLabels();
    document.getElementById('phase').textContent=tr('log_round')+' '+round+' '+tr('log_of')+' '+rounds+' · '+(aWhite?playerName(true):playerName(false))+' '+tr('log_has_white');
    if(round>1)addLog('<hr class="logDivider">');
    addLog('<b>'+tr('log_round')+' '+round+'</b> — '+tr('js_white')+': '+(aWhite?'<span class="tagA">'+escapeHtml(playerName(true))+'</span>':'<span class="tagB">'+escapeHtml(playerName(false))+'</span>')+' · '+tr('js_black')+': '+(aWhite?'<span class="tagB">'+escapeHtml(playerName(false))+'</span>':'<span class="tagA">'+escapeHtml(playerName(true))+'</span>'));
    activateQuantizationForRound(netA);activateQuantizationForRound(netB);
    const res=await playGame(aWhite?netA:netB,aWhite?netB:netA,aWhite,{});
    if(res.aborted||!running){
      stopReason=res.msg;
      completedGames.push({round,aWhite,result:null,aborted:true,msg:res.msg,reason:res.msg,moves:res.moves||[],movesA:res.movesA||0,movesB:res.movesB||0,timeA:res.timeA||0,timeB:res.timeB||0,quantizedTurnsA:res.quantizedTurnsA||0,quantizedTurnsB:res.quantizedTurnsB||0});
      document.getElementById('status').textContent=tr('log_stopped')+' · '+res.msg;
      addLog('  <b>'+tr('log_stopped')+'</b> · '+res.msg+' · '+(res.moves?.length||0)+' '+tr('log_moves'));
      break;
    }
    const winner=res.result,aWon=(winner==='w'&&aWhite)||(winner==='b'&&!aWhite),bWon=(winner==='w'&&!aWhite)||(winner==='b'&&aWhite);
    if(aWon){stats.A.g++;stats.A.pts+=1;stats.B.p++;}else if(bWon){stats.B.g++;stats.B.pts+=1;stats.A.p++;}else{stats.A.e++;stats.B.e++;stats.A.pts+=.5;stats.B.pts+=.5;}
    const roundOutcome=winner==='draw'?tr('log_draw'):(aWon?playerName(true):playerName(false))+' · '+(winner==='w'?tr('js_white'):tr('js_black'));
    const roundResultText=tr('log_round')+' '+round+' · '+roundOutcome+' · '+res.msg+' · '+tr('log_chess_score')+' A '+stats.A.pts.toFixed(1)+'–B '+stats.B.pts.toFixed(1);
    document.getElementById('status').textContent=roundResultText;
    addLog('  <b>'+escapeHtml(roundOutcome)+'</b> · '+escapeHtml(res.msg)+' · '+tr('log_chess_score')+' A '+stats.A.pts.toFixed(1)+'–B '+stats.B.pts.toFixed(1));
    await sleep(0);
    const outcomeA=outcomeForA(winner,aWhite),outcomeB=-outcomeA;
    document.getElementById('phase').textContent=tr('log_post_train')+' '+round;
    document.getElementById('status').textContent=tr('log_updating');
    const learnedA=await trainAfterGame(netA,res.records.A,replay.A,outcomeA,playerName(true));
    const learnedB=await trainAfterGame(netB,res.records.B,replay.B,outcomeB,playerName(false));
    stats.A.trainingSec+=learnedA.seconds;stats.B.trainingSec+=learnedB.seconds;latestLoss.A=learnedA.loss;latestLoss.B=learnedB.loss;
    let quantizationRefreshError='';
    try{
      await refreshQuantizedInference(netA);
      await refreshQuantizedInference(netB);
    }catch(error){
      quantizationRefreshError='No se pudo actualizar la copia INT8 después del entrenamiento: '+error.message;
      stopReason=quantizationRefreshError;running=false;
      document.getElementById('status').textContent=quantizationRefreshError;
    }
    const vA=validationError(netA,validationSetA,!quantizationRefreshError&&netA.activeQuantizedInference);
    const vB=validationError(netB,validationSetB,!quantizationRefreshError&&netB.activeQuantizedInference);
    latestValidation={A:vA,B:vB};
    const thinkA=res.timeA,thinkB=res.timeB;
    const movesA=res.movesA,movesB=res.movesB;
    const meanThinkA=movesA?thinkA/movesA:0,meanThinkB=movesB?thinkB/movesB:0;
    recordCompletedRound(round,learnedA.loss,learnedB.loss,learnedA.seconds,learnedB.seconds,vA,vB,meanThinkA,meanThinkB);
    completedGames.push({round,aWhite,result:winner,aborted:false,msg:res.msg,reason:res.msg,moves:res.moves||[],movesA,movesB,plies:res.plies,timeA:res.timeA,timeB:res.timeB,quantizedTurnsA:res.quantizedTurnsA,quantizedTurnsB:res.quantizedTurnsB,training:{A:learnedA,B:learnedB},validationA:vA,validationB:vB});
    const scoreA=paramScore(stats.A.pts,round,stats.A.trainingSec),scoreB=paramScore(stats.B.pts,round,stats.B.trainingSec);
    updateStatsUI(round);
    addLog('  '+(winner==='w'?tr('log_white_won'):winner==='b'?tr('log_black_won'):tr('log_draw'))+' · '+res.plies+' '+tr('log_moves')+' · '+tr('log_think')+' A='+thinkA.toFixed(2)+' s / B='+thinkB.toFixed(2)+' s');
    addLog('  '+tr('log_train')+' A='+learnedA.seconds.toFixed(3)+' s ('+learnedA.examples+' '+tr('log_positions')+', '+replay.A.length+' '+tr('log_pos_in_mem')+') · B='+learnedB.seconds.toFixed(3)+' s ('+learnedB.examples+' '+tr('log_positions')+', '+replay.B.length+' '+tr('log_pos_in_mem')+')');
    addLog('  '+tr('log_train_err')+' A='+learnedA.loss.toFixed(4)+' · B='+learnedB.loss.toFixed(4)+' · '+tr('log_val_mat')+' A='+vA.toFixed(4)+' · B='+vB.toFixed(4));
    addLog('  '+tr('log_quantized_turns')+' A='+res.quantizedTurnsA+' · B='+res.quantizedTurnsB);
    addLog('  '+tr('log_exp_score')+' A='+scoreA.total.toFixed(2)+' · B='+scoreB.total.toFixed(2));
    document.getElementById('status').textContent=tr('log_round')+' '+round+' '+tr('log_round_done')+'. A: '+scoreA.total.toFixed(2)+' · B: '+scoreB.total.toFixed(2);
    await sleep(250);
  }
  if(running){
    const completed=history.length,a=paramScore(stats.A.pts,completed,stats.A.trainingSec),b=paramScore(stats.B.pts,completed,stats.B.trainingSec);
    document.getElementById('phase').textContent=tr('log_finished');
    const winnerKey=tournamentWinner(stats.A.pts,stats.B.pts,a.efficiency,b.efficiency);
    const winner=winnerKey==='A'?playerName(true):winnerKey==='B'?playerName(false):tr('log_tie');
    const chessWinnerKey=stats.A.pts>stats.B.pts?'A':stats.B.pts>stats.A.pts?'B':null;
    const chessWinner=chessWinnerKey==='A'?playerName(true):chessWinnerKey==='B'?playerName(false):tr('log_tie');
    const [winnerFirstPts,winnerSecondPts]=winnerFirstPair(winnerKey,stats.A.pts,stats.B.pts);
    const [winnerFirstEfficiency,winnerSecondEfficiency]=winnerFirstPair(winnerKey,a.efficiency,b.efficiency);
    const [winnerFirstScore,winnerSecondScore]=winnerFirstPair(winnerKey,a.total,b.total);
    const [chessFirstPts,chessSecondPts]=winnerFirstPair(chessWinnerKey,stats.A.pts,stats.B.pts);
    addLog('<b>'+tr('log_finished')+'</b> · '+tr('log_winner_exp')+': '+escapeHtml(winner)+' · '+winnerFirstPts.toFixed(1)+' – '+winnerSecondPts.toFixed(1)+(stats.A.pts===stats.B.pts?' · '+tr('t_th_eff')+': '+winnerFirstEfficiency.toFixed(2)+' – '+winnerSecondEfficiency.toFixed(2):''));
    addLog(tr('log_winner_chess')+': '+escapeHtml(chessWinner)+' · '+chessFirstPts.toFixed(1)+' – '+chessSecondPts.toFixed(1));
    document.getElementById('status').textContent=tr('log_winner_exp')+': '+winner+' · '+winnerFirstPts.toFixed(1)+' – '+winnerSecondPts.toFixed(1)+(stats.A.pts===stats.B.pts?' · '+tr('t_th_eff')+': '+winnerFirstEfficiency.toFixed(2)+' – '+winnerSecondEfficiency.toFixed(2):'')+' · '+tr('log_exp_score')+': '+winnerFirstScore.toFixed(2)+' – '+winnerSecondScore.toFixed(2)+'.';
  }else{
    document.getElementById('phase').textContent=tr('log_stopped');
    document.getElementById('status').textContent=tr('log_stopped')+(stopReason?' · '+stopReason:'');
  }
  const stopped=!running;
  running=false;stopClock();stopTournamentTimer();renderLiveQuantizationControls();document.getElementById('start').disabled=false;document.getElementById('stop').disabled=true;setConfigurationControlsDisabled(false);
  renderTournamentFinalReport(rounds,stopped);
}

/* ===================== EVENTOS E INICIALIZACIÓN ===================== */
document.getElementById('start').addEventListener('click',startTournament);
document.getElementById('stop').addEventListener('click',()=>{running=false;stopClock();renderLiveQuantizationControls();document.getElementById('phase').textContent='Deteniendo torneo…';document.getElementById('status').textContent='Se detendrá al terminar la operación actual.';});
document.getElementById('viewTournamentReport').addEventListener('click',openTournamentReport);
document.getElementById('copyTournamentReport').addEventListener('click',copyTournamentReport);
document.getElementById('chartMetric').addEventListener('change',drawCurve);
setupModalEvents();
window.addEventListener('nnt:langchange',renderLiveQuantizationControls);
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
  quantizationEnabled: {
    title: 'Opción experimental: crea pesos INT8 cuantizados para inferencia, sin sustituir los pesos Float32 usados para entrenar.',
    paragraphs: [
      '<strong>Qué hace:</strong> aproxima los pesos por canal de salida con valores INT8 y cuantiza las activaciones ocultas durante la inferencia. Los sesgos y el entrenamiento permanecen en Float32; la copia cuantizada se actualiza después de cada entrenamiento.',
      '<strong>Automático:</strong> usa INT8 desde el primer turno hasta el final. <strong>Manual:</strong> muestra un control durante el torneo y aplica los cambios al siguiente turno de esa red, nunca a mitad de una decisión.',
      '<strong>Costes y límites:</strong> conserva ambas representaciones, así que aumenta la memoria. La aproximación puede cambiar los valores y la selección de jugadas. En JavaScript, INT8 no garantiza mayor velocidad; compará el tiempo real de pensamiento antes de confiarle el reloj.'
    ]
  },
  quantizationMode: {
    title: 'Elige si la inferencia INT8 queda activa durante todo el torneo o se controla manualmente por participante.',
    paragraphs: [
      'Automático activa INT8 en todos los turnos, desde la primera jugada. Manual comienza en Float32 y permite activar o desactivar INT8 durante la partida.',
      'En modo manual, la decisión actual se mantiene durante todo el turno; el cambio solicitado se aplica al siguiente turno de esa red. Cada participante tiene un control independiente.',
      'Los dos modos siguen entrenando con Float32. La cuantización es experimental y puede alterar las jugadas sin necesariamente ahorrar tiempo.'
    ]
  },
  activation: {
    title: 'Función no lineal aplicada después de cada capa oculta.',
    paragraphs: [
      '<strong>ReLU:</strong> devuelve cero para entradas negativas y conserva las positivas. Es rápida y suele entrenar bien redes profundas; neuronas que quedan siempre en la zona negativa pueden dejar de aprender.',
      '<strong>Leaky ReLU:</strong> como ReLU, pero deja pasar una pequeña pendiente para valores negativos. Reduce el riesgo de neuronas muertas; introduce una pendiente fija que puede no ser ideal para todos los datos.',
      '<strong>Tanh:</strong> comprime las activaciones entre −1 y +1 y las centra alrededor de cero. Puede producir representaciones acotadas; cuando se satura cerca de −1 o +1, los gradientes se vuelven pequeños y el aprendizaje puede ralentizarse.',
      '<strong>Sigmoid:</strong> comprime las activaciones de forma suave y las mantiene acotadas entre 0 y 1, lo que puede ayudar a limitar su escala; sin embargo, no está centrada en cero y, con entradas extremas, puede saturarse, debilitar los gradientes y ralentizar el aprendizaje.',
      '<strong>SiLU:</strong> calcula x·Sigmoid(x): multiplica la entrada por su sigmoide y atenúa suavemente los valores negativos, en vez de cortarlos de golpe como ReLU. <strong>Ventaja:</strong> mantiene una respuesta suave y gradientes en parte de la zona negativa. <strong>Desventajas:</strong> requiere más cálculo que ReLU y no garantiza mejores resultados. <strong>Conviene probarla</strong> si buscás esa transición suave y el tiempo de cálculo alcanza; <strong>no conviene priorizarla</strong> si necesitás máxima velocidad o si pruebas comparables no muestran una mejora frente a ReLU o Leaky ReLU.',
      '<strong>GELU:</strong> pondera cada entrada con una curva suave que atenúa gradualmente los valores negativos, en lugar de cortarlos bruscamente; este motor usa la aproximación tanh de GELU. <strong>Ventaja:</strong> permite transiciones graduales y puede conservar información negativa. <strong>Desventajas:</strong> requiere más cálculo que ReLU y no garantiza mejores resultados. <strong>Conviene probarla</strong> si esa respuesta suave ayuda en pruebas comparables y hay margen de tiempo; <strong>no conviene priorizarla</strong> si el reloj es ajustado o no mejora el rendimiento frente a alternativas más rápidas.',
      'Cambiar la activación oculta no modifica el número de parámetros. La activación de salida se configura por separado como Tanh o Sigmoid; ambas producen una evaluación en el rango firmado usado para las posiciones.'
    ]
  },
  outputActivation: {
    title: 'Función no lineal aplicada a la única neurona de salida, que estima el valor de una posición.',
    paragraphs: [
      '<strong>Tanh:</strong> produce directamente una valoración entre −1 y +1, el mismo rango firmado que usan los objetivos de entrenamiento.',
      '<strong>Sigmoid:</strong> produce un valor entre 0 y 1; el motor lo convierte a la valoración firmada mediante <code>2p − 1</code> para jugar y entrenar.',
      'La salida sigmoid no representa una probabilidad de ganar. Ambas opciones evalúan posiciones en el mismo rango; lo que cambia es la forma de la función y cómo fluyen los gradientes durante el aprendizaje. La activación de salida se configura de manera independiente de las activaciones ocultas.'
    ]
  },
  initializer: {
    title: 'Método que asigna los valores iniciales aleatorios de los pesos al crear la red.',
    paragraphs: [
      '<strong>He:</strong> escala la dispersión según el tamaño de la capa anterior. Es una opción común para ReLU, Leaky ReLU y activaciones suaves similares como SiLU y GELU; la combinación adecuada depende de la red.',
      '<strong>Xavier/Glorot:</strong> equilibra la varianza inicial según los anchos de entrada y salida; es una opción natural para activaciones como Tanh o Sigmoid.',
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
  const tr=window.NNT_GUIDES&&window.NNT_GUIDES[lang]?window.NNT_GUIDES[lang]:null;
  document.querySelectorAll('.networkModal').forEach(modal=>{
    // Nombre, optimizador, activación, inicialización e hiperparámetros.
    modal.querySelectorAll('[data-setting]').forEach(control=>{
      const key=control.dataset.setting;
      const guide=(tr&&tr[key])||NETWORK_LEARNING_GUIDES[key];
      if(!guide)return;
      control.title=guide.title;
      control.querySelectorAll('option').forEach(opt=>{opt.title=guide.title;});
      const field=control.closest('label.field'),card=control.closest('.featureOption');
      if(field){field.title=guide.title;appendLearningDetails(field,guide.paragraphs);}
      else if(card){card.title=guide.title;appendLearningDetails(card.querySelector('span'),guide.paragraphs,'t_guide_enable');}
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

    const residualGuide=(tr&&tr.residualConnections)||{
      title:'Agrega conexiones de identidad entre capas ocultas consecutivas con el mismo ancho.',
      paragraphs:[
        '<strong>Qué hace:</strong> para cada par de capas ocultas compatibles, suma la activación de la capa anterior a la suma ponderada y el sesgo de la siguiente, antes de aplicar su función de activación: salida = activación(transformación densa(entrada) + entrada).',
        '<strong>Por qué puede ayudar:</strong> el camino de identidad permite que información y gradientes atraviesen el bloque sin depender únicamente de los pesos aprendidos. Puede facilitar la optimización de redes profundas y conservar representaciones útiles, pero no garantiza una mejor partida.',
        '<strong>Requisito de ancho:</strong> solo conecta capas ocultas consecutivas con igual cantidad de neuronas. La arquitectura predeterminada [128, 64] no tiene un par compatible; [128, 128] sí. En [128, 64, 64], solo se conecta el último par. Si los anchos difieren se conserva la conexión densa normal; no se agrega una capa de proyección.',
        '<strong>Coste:</strong> no agrega pesos entrenables ni estados del optimizador, así que no aumenta el número de parámetros ni la estimación de memoria. Sí añade una pequeña operación de suma.'
      ]
    };
    const residualControl=modal.querySelector('[data-setting="residualConnections"]');
    if(residualControl){
      const card=residualControl.closest('.featureOption');
      if(card){
        card.title=residualGuide.title;
        residualControl.title=residualGuide.title;
        appendLearningDetails(card.querySelector('span'),residualGuide.paragraphs,'t_guide_more');
      }
    }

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
          'La salida también es configurable: una neurona con Tanh o Sigmoid. Sigmoid se transforma al rango firmado de evaluación; la activación de salida es independiente de las capas ocultas.'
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
