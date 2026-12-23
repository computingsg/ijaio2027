/* ================= live mini-spreadsheet engine ================= */
(function(){
  /* ---- formula evaluator: numbers, refs, ranges, + - * / ^, functions ---- */
  function colNum(letters){var n=0;for(var i=0;i<letters.length;i++)n=n*26+(letters.charCodeAt(i)-64);return n;}
  function colName(n){var sfx='';while(n>0){var r=(n-1)%26;sfx=String.fromCharCode(65+r)+sfx;n=Math.floor((n-1)/26);}return sfx;}
  function Engine(getRaw){this.getRaw=getRaw;this.memo={};this.busy={};}
  Engine.prototype.value=function(ref){
    if(this.memo.hasOwnProperty(ref))return this.memo[ref];
    if(this.busy[ref])throw new Error('circular');
    this.busy[ref]=true;
    var raw=this.getRaw(ref),v;
    if(raw===undefined||raw===null||raw===''){v=0;}
    else if(typeof raw==='string'&&raw.charAt(0)==='='){v=this.evalExpr(raw.slice(1));}
    else if(typeof raw==='string'&&raw.trim()!==''&&isFinite(Number(raw))){v=Number(raw);}
    else{v=raw;}
    delete this.busy[ref];this.memo[ref]=v;return v;
  };
  Engine.prototype.range=function(a,b){
    var m1=/^([A-Z]+)([0-9]+)$/.exec(a),m2=/^([A-Z]+)([0-9]+)$/.exec(b);
    var c1=colNum(m1[1]),r1=+m1[2],c2=colNum(m2[1]),r2=+m2[2];
    var out=[];
    for(var r=Math.min(r1,r2);r<=Math.max(r1,r2);r++)
      for(var c=Math.min(c1,c2);c<=Math.max(c1,c2);c++)
        out.push(this.value(colName(c)+r));
    return out;
  };
  Engine.prototype.evalExpr=function(src){
    var eng=this,pos=0;
    function peek(){return src.charAt(pos);}
    function skip(){while(peek()===' ')pos++;}
    function num(v){if(typeof v!=='number')throw new Error('text in maths');return v;}
    function bin(a,b,f){
      if(Array.isArray(a)&&Array.isArray(b)){if(a.length!==b.length)throw new Error('size');return a.map(function(x,i){return f(num(x),num(b[i]));});}
      if(Array.isArray(a))return a.map(function(x){return f(num(x),num(b));});
      if(Array.isArray(b))return b.map(function(x){return f(num(a),num(x));});
      return f(num(a),num(b));
    }
    function flat(args){var o=[];args.forEach(function(a){Array.isArray(a)?a.forEach(function(x){o.push(x);}):o.push(a);});return o.filter(function(x){return typeof x==='number';});}
    var FN={
      SUM:function(a){return flat(a).reduce(function(x,y){return x+y;},0);},
      SUMSQ:function(a){return flat(a).reduce(function(x,y){return x+y*y;},0);},
      SUMPRODUCT:function(a){var arrs=a.map(function(x){return Array.isArray(x)?x:[x];});var n=arrs[0].length,sm=0;
        arrs.forEach(function(ar){if(ar.length!==n)throw new Error('size');});
        for(var i=0;i<n;i++){var p=1;for(var j=0;j<arrs.length;j++)p*=num(arrs[j][i]);sm+=p;}return sm;},
      SQRT:function(a){return Array.isArray(a[0])?a[0].map(function(x){return Math.sqrt(num(x));}):Math.sqrt(num(a[0]));},
      EXP:function(a){return Array.isArray(a[0])?a[0].map(function(x){return Math.exp(num(x));}):Math.exp(num(a[0]));},
      ABS:function(a){return Math.abs(num(a[0]));},
      MAX:function(a){return Math.max.apply(null,flat(a));},
      MIN:function(a){return Math.min.apply(null,flat(a));},
      RAND:function(){return Math.random();},
      INDEX:function(a){var arr=a[0],n=num(a[1]);if(!Array.isArray(arr))throw new Error('INDEX needs a range');
        if(n<1||n>arr.length)throw new Error('#REF');return arr[n-1];},
      MATCH:function(a){var look=num(a[0]),arr=a[1],type=a.length>2?num(a[2]):1;
        if(!Array.isArray(arr))throw new Error('MATCH needs a range');
        if(type===0){for(var i=0;i<arr.length;i++)if(arr[i]===look)return i+1;throw new Error('#N/A');}
        var best=-1;for(var j=0;j<arr.length;j++)if(num(arr[j])<=look)best=j;
        if(best<0)throw new Error('#N/A');return best+1;}
    };
    function atom(){
      skip();
      if(peek()==='('){pos++;var v=expr();skip();if(peek()!==')')throw new Error('missing )');pos++;return v;}
      if(peek()==='-'){pos++;return bin(0,atom(),function(a,b){return a-b;});}
      var m=/^([A-Z]+)\(/.exec(src.slice(pos));
      if(m){var name=m[1];pos+=name.length+1;var args=[];skip();
        if(peek()!==')'){args.push(expr());skip();while(peek()===','){pos++;args.push(expr());skip();}}
        if(peek()!==')')throw new Error('missing )');pos++;
        if(!FN[name])throw new Error('unknown fn '+name);return FN[name](args);}
      var r=/^\$?([A-Z]+)\$?([0-9]+)/.exec(src.slice(pos));
      if(r){pos+=r[0].length;var ref1=r[1]+r[2];skip();
        if(peek()===':'){pos++;skip();var r2=/^\$?([A-Z]+)\$?([0-9]+)/.exec(src.slice(pos));
          if(!r2)throw new Error('bad range');pos+=r2[0].length;return eng.range(ref1,r2[1]+r2[2]);}
        return eng.value(ref1);}
      var n=/^[0-9]*\.?[0-9]+/.exec(src.slice(pos));
      if(n){pos+=n[0].length;return Number(n[0]);}
      throw new Error('cannot parse');
    }
    function power(){var v=atom();skip();
      while(peek()==='^'){pos++;v=bin(v,atom(),function(a,b){return Math.pow(a,b);});skip();}return v;}
    function term(){var v=power();skip();
      while(peek()==='*'||peek()==='/'){var op=peek();pos++;
        v=bin(v,power(),op==='*'?function(a,b){return a*b;}:function(a,b){return a/b;});skip();}return v;}
    function expr(){var v=term();skip();
      while(peek()==='+'||peek()==='-'){var op=peek();pos++;
        v=bin(v,term(),op==='+'?function(a,b){return a+b;}:function(a,b){return a-b;});skip();}return v;}
    var out=expr();skip();
    if(pos<src.length)throw new Error('cannot parse tail');
    return out;
  };

  /* ---- sheet configs ---- */
  function gdRows(){
    var cells={A1:'w',B1:'loss',C1:'gradient',D1:'lr →',E1:'0.15',A2:'8',B2:'=(A2-3)^2+1',C2:'=2*(A2-3)'};
    for(var r=3;r<=13;r++){
      cells['A'+r]='=A'+(r-1)+'-$E$1*C'+(r-1);
      cells['B'+r]='=(A'+r+'-3)^2+1';
      cells['C'+r]='=2*(A'+r+'-3)';
    }
    return cells;
  }
  var SHEETS={
    vec:{cols:5,rows:2,cells:{A1:'3',B1:'2',D1:'=SUMPRODUCT(A1:B1,A2:B2)',E1:'← a·b',A2:'3',B2:'1',D2:'=SQRT(SUMSQ(A1:B1))',E2:'← length of a'}},
    mat:{cols:8,rows:2,cells:{A1:'1',B1:'2',D1:'2',E1:'0',G1:'=A1*D1+B1*D2',H1:'=A1*E1+B1*E2',A2:'3',B2:'4',D2:'1',E2:'2',G2:'=A2*D1+B2*D2',H2:'=A2*E1+B2*E2'}},
    neu:{cols:7,rows:3,cells:{A1:'2',B1:'1',C1:'3',F1:'=SUMPRODUCT(A1:C1,A2:C2)+D2',G1:'← z = w·x + b',A2:'1.5',B2:'-1',C2:'0.5',D2:'-1',F2:'=MAX(0,F1)',G2:'← ReLU neuron',F3:'=1/(1+EXP(-F1))',G3:'← sigmoid neuron'}},
    net:{cols:12,rows:3,cells:{A1:'2',C1:'1',D1:'-1',F1:'=MAX(0,C1*$A$1+D1*$A$2)',H1:'1',I1:'1',J1:'-1',L1:'=H1*$F$1+I1*$F$2+J1*$F$3',A2:'1',C2:'0.5',D2:'1',F2:'=MAX(0,C2*$A$1+D2*$A$2)',H2:'0',I2:'2',J2:'1',L2:'=H2*$F$1+I2*$F$2+J2*$F$3',C3:'-1',D3:'2',F3:'=MAX(0,C3*$A$1+D3*$A$2)'}},
    gd:{cols:5,rows:13,cells:gdRows(),chart:{col:'B',from:2,to:13,label:'loss'}},
    cos:{cols:7,rows:3,cells:{A1:'8',B1:'7',C1:'1',D1:'0',F1:'=SUMPRODUCT(A1:D1,A2:D2)/(SQRT(SUMSQ(A1:D1))*SQRT(SUMSQ(A2:D2)))',G1:'← cat·dog',A2:'8',B2:'8',C2:'1',D2:'0',F2:'=SUMPRODUCT(A1:D1,A3:D3)/(SQRT(SUMSQ(A1:D1))*SQRT(SUMSQ(A3:D3)))',G2:'← cat·banana',A3:'0',B3:'1',C3:'9',D3:'4'}},
    soft:{cols:5,rows:5,cells:{A1:'2',B1:'=EXP(A1)/SUM(EXP($A$1:$A$5))',A2:'4',B2:'=EXP(A2)/SUM(EXP($A$1:$A$5))',A3:'1',B3:'=EXP(A3)/SUM(EXP($A$1:$A$5))',A4:'0',B4:'=EXP(A4)/SUM(EXP($A$1:$A$5))',A5:'3',B5:'=EXP(A5)/SUM(EXP($A$1:$A$5))',D1:'=SUM(B1:B5)',E1:'← always 1'}},
    score:{cols:8,rows:5,cells:{A1:'1.2',B1:'0.4',C1:'← h',D1:'flew',E1:'2',F1:'1',G1:'=E1*$A$1+F1*$B$1',H1:'=EXP(G1)/SUM(EXP($G$1:$G$5))',D2:'slept',E2:'1.5',F2:'-0.5',G2:'=E2*$A$1+F2*$B$1',H2:'=EXP(G2)/SUM(EXP($G$1:$G$5))',D3:'roared',E3:'1',F3:'2',G3:'=E3*$A$1+F3*$B$1',H3:'=EXP(G3)/SUM(EXP($G$1:$G$5))',D4:'sang',E4:'0.5',F4:'0',G4:'=E4*$A$1+F4*$B$1',H4:'=EXP(G4)/SUM(EXP($G$1:$G$5))',D5:'sneezed',E5:'-1',F5:'-1',G5:'=E5*$A$1+F5*$B$1',H5:'=EXP(G5)/SUM(EXP($G$1:$G$5))'}},
    sample:{cols:7,rows:5,rand:true,cells:{A1:'flew',B1:'3',C1:'=EXP(B1/$E$1)/SUM(EXP($B$1:$B$5/$E$1))',D1:'=SUM($C$1:C1)-C1',E1:'1',F1:'← T',G1:'=INDEX($A$1:$A$5,MATCH(RAND(),$D$1:$D$5,1))',A2:'slept',B2:'2.2',C2:'=EXP(B2/$E$1)/SUM(EXP($B$1:$B$5/$E$1))',D2:'=SUM($C$1:C2)-C2',G2:'← sampled word!',A3:'roared',B3:'1.8',C3:'=EXP(B3/$E$1)/SUM(EXP($B$1:$B$5/$E$1))',D3:'=SUM($C$1:C3)-C3',A4:'sang',B4:'1',C4:'=EXP(B4/$E$1)/SUM(EXP($B$1:$B$5/$E$1))',D4:'=SUM($C$1:C4)-C4',A5:'sneezed',B5:'0.2',C5:'=EXP(B5/$E$1)/SUM(EXP($B$1:$B$5/$E$1))',D5:'=SUM($C$1:C5)-C5'}}
  };

  /* ---- sheet UI ---- */
  function fmt(v){
    if(typeof v!=='number')return v;
    if(!isFinite(v))return '#NUM';
    var a=Math.abs(v);
    if(a>=100000)return v.toExponential(2);
    return String(Math.round(v*10000)/10000);
  }
  function MiniSheet(mount,cfg){
    var init=JSON.parse(JSON.stringify(cfg.cells)),raw={};
    Object.keys(init).forEach(function(k){raw[k]=init[k];});
    var inputs={},sel='A1';
    var fbar=document.createElement('div');fbar.className='fbar';
    fbar.innerHTML='<span class="cn">A1</span><input spellcheck="false" placeholder="click a cell, then edit its value or =formula here">';
    var cn=fbar.firstChild,fin=fbar.lastChild;
    var wrap=document.createElement('div');wrap.className='sheetwrap';
    var tbl=document.createElement('table');tbl.className='sheet';
    var bodyHtml='<tr><th></th>';
    for(var c=1;c<=cfg.cols;c++)bodyHtml+='<th>'+colName(c)+'</th>';
    bodyHtml+='</tr>';
    for(var r=1;r<=cfg.rows;r++){
      bodyHtml+='<tr><th>'+r+'</th>';
      for(var c2=1;c2<=cfg.cols;c2++)bodyHtml+='<td><input data-ref="'+colName(c2)+r+'" spellcheck="false"></td>';
      bodyHtml+='</tr>';
    }
    tbl.innerHTML=bodyHtml;wrap.appendChild(tbl);
    var btns=document.createElement('div');btns.className='sheetbtns';
    btns.innerHTML=(cfg.rand?'<button class="btn xlbtn brand">Re-roll 🎲</button>':'')+
      '<button class="btn ghost breset">Reset sheet</button>'+
      '<span class="legend"><i></i>shaded = live formula · click any cell, edit anything</span>';
    mount.appendChild(fbar);mount.appendChild(wrap);mount.appendChild(btns);
    var chart=null;
    if(cfg.chart){chart=document.createElement('div');chart.className='minichart';
      chart.innerHTML='<span class="mclab">'+cfg.chart.label+'</span>';
      for(var i=cfg.chart.from;i<=cfg.chart.to;i++){var bar=document.createElement('i');bar.dataset.ref=cfg.chart.col+i;chart.appendChild(bar);}
      mount.appendChild(chart);}
    Array.prototype.forEach.call(tbl.querySelectorAll('input'),function(inp){
      var ref=inp.dataset.ref;inputs[ref]=inp;
      inp.addEventListener('focus',function(){sel=ref;cn.textContent=ref;
        inp.value=raw[ref]!==undefined?raw[ref]:'';fin.value=inp.value;});
      inp.addEventListener('blur',function(){commit(ref,inp.value);});
      inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();inp.blur();}});
    });
    fin.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();commit(sel,fin.value);}});
    btns.querySelector('.breset').addEventListener('click',function(){
      raw={};Object.keys(init).forEach(function(k){raw[k]=init[k];});recalc();});
    if(cfg.rand)btns.querySelector('.brand').addEventListener('click',recalc);
    function commit(ref,val){
      val=(val||'').trim();
      if(val==='')delete raw[ref];else raw[ref]=val;
      recalc();
    }
    function recalc(){
      var eng=new Engine(function(ref){return raw[ref];});
      Object.keys(inputs).forEach(function(ref){
        var inp=inputs[ref];if(document.activeElement===inp)return;
        var rv=raw[ref];
        inp.classList.remove('fx','txt','err');inp.title='';
        if(rv===undefined){inp.value='';return;}
        var isF=typeof rv==='string'&&rv.charAt(0)==='=';
        if(isF){inp.classList.add('fx');inp.title=rv;}
        try{
          var v=eng.value(ref);
          if(typeof v==='string')inp.classList.add('txt');
          inp.value=fmt(v);
        }catch(e){inp.value='#ERR';inp.classList.add('err');inp.title=e.message;}
      });
      if(raw[sel]!==undefined&&document.activeElement!==fin)fin.value=raw[sel];
      if(chart){
        var bars=chart.querySelectorAll('i'),vals=[];
        Array.prototype.forEach.call(bars,function(bar){
          try{var v=eng.value(bar.dataset.ref);vals.push(typeof v==='number'&&isFinite(v)?v:0);}catch(e){vals.push(0);}
        });
        var mx=Math.max.apply(null,vals.map(Math.abs).concat([1]));
        Array.prototype.forEach.call(bars,function(bar,i){
          bar.style.height=(Math.max(0.06,Math.abs(vals[i])/mx)*44)+'px';
          bar.title=fmt(vals[i]);
        });
      }
    }
    recalc();
  }
  Array.prototype.forEach.call(document.querySelectorAll('.msheet'),function(m){
    var cfg=SHEETS[m.dataset.sheet];
    if(cfg)MiniSheet(m,cfg);
  });

  /* ================= runnable python cells (pyodide) ================= */
  var statusEls=[],pyPromise=null;
  function setStatus(txt,cls){statusEls.forEach(function(el){el.textContent='Python: '+txt;el.className='pyst'+(cls?' '+cls:'');});}
  function loadScriptOnce(url){
    return new Promise(function(res,rej){
      var sc=document.createElement('script');sc.src=url;
      sc.onload=res;sc.onerror=function(){rej(new Error('download failed'));};
      document.head.appendChild(sc);
    });
  }
  function ensurePy(){
    if(pyPromise)return pyPromise;
    pyPromise=loadScriptOnce('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js')
      .then(function(){setStatus('starting runtime… (~10 MB, first time only)','busy');
        return loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'});})
      .then(function(py){setStatus('loading NumPy…','busy');
        return py.loadPackage('numpy').then(function(){
          setStatus('ready ✓ · cells share one memory, like a notebook','ready');return py;});})
      .catch(function(e){
        pyPromise=null;
        setStatus('offline · could not download the runtime. Check your connection and press Run again.','err');
        throw e;
      });
    setStatus('downloading runtime… (~10 MB, first time only)','busy');
    return pyPromise;
  }
  Array.prototype.forEach.call(document.querySelectorAll('.pycell'),function(cell){
    var st=cell.querySelector('.pyst'),btn=cell.querySelector('.pyrun'),
        code=cell.querySelector('.pycode'),out=cell.querySelector('.pyout');
    statusEls.push(st);
    function size(){code.style.height='auto';code.style.height=(code.scrollHeight+4)+'px';}
    code.addEventListener('input',size);setTimeout(size,50);
    var det=cell.closest('details');
    if(det)det.addEventListener('toggle',function(){if(det.open)size();});
    btn.addEventListener('click',function(){
      btn.disabled=true;
      ensurePy().then(function(py){
        setStatus('running…','busy');
        var buf='';
        py.setStdout({batched:function(t){buf+=t+'\n';}});
        py.setStderr({batched:function(t){buf+=t+'\n';}});
        return py.runPythonAsync(code.value).then(function(ret){
          var text=buf;
          if(ret!==undefined&&ret!==null){text+=String(ret)+'\n';}
          out.hidden=false;out.classList.remove('errout');
          out.textContent=text.trim()||'(no output · add a print!)';
          setStatus('ready ✓ · edit the code and run again','ready');
        }).catch(function(err){
          var msg=String(err.message||err).split('\n');
          out.hidden=false;out.classList.add('errout');
          out.textContent=msg.slice(-7).join('\n').trim();
          setStatus('error in your code · read the message, fix, run again','err');
        });
      }).catch(function(){}).then(function(){btn.disabled=false;});
    });
  });
})();
