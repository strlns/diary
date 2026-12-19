var ha,me,fl,Xt,Si,dl,pl,ma,xr,pr,gl,ja,Ia,za,jr={},$r=[],As=/acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i,br=Array.isArray;function Ut(t,e){for(var r in e)t[r]=e[r];return t}function $a(t){t&&t.parentNode&&t.parentNode.removeChild(t)}function qr(t,e,r){var l,i,c,f={};for(c in e)c=="key"?l=e[c]:c=="ref"?i=e[c]:f[c]=e[c];if(arguments.length>2&&(f.children=arguments.length>3?ha.call(arguments,2):r),typeof t=="function"&&t.defaultProps!=null)for(c in t.defaultProps)f[c]===void 0&&(f[c]=t.defaultProps[c]);return Qr(t,f,l,i,null)}function Qr(t,e,r,l,i){var c={type:t,props:e,key:r,ref:l,__k:null,__:null,__b:0,__e:null,__c:null,constructor:void 0,__v:i??++fl,__i:-1,__u:0};return i==null&&me.vnode!=null&&me.vnode(c),c}function Wt(t){return t.children}function Ur(t,e){this.props=t,this.context=e}function Sn(t,e){if(e==null)return t.__?Sn(t.__,t.__i+1):null;for(var r;e<t.__k.length;e++)if((r=t.__k[e])!=null&&r.__e!=null)return r.__e;return typeof t.type=="function"?Sn(t):null}function Ps(t){if(t.__P&&t.__d){var e=t.__v,r=e.__e,l=[],i=[],c=Ut({},e);c.__v=e.__v+1,me.vnode&&me.vnode(c),qa(t.__P,c,e,t.__n,t.__P.namespaceURI,32&e.__u?[r]:null,l,r??Sn(e),!!(32&e.__u),i),c.__v=e.__v,c.__.__k[c.__i]=c,Sl(l,c,i),e.__e=e.__=null,c.__e!=r&&ml(c)}}function ml(t){if((t=t.__)!=null&&t.__c!=null)return t.__e=t.__c.base=null,t.__k.some(function(e){if(e!=null&&e.__e!=null)return t.__e=t.__c.base=e.__e}),ml(t)}function Ki(t){(!t.__d&&(t.__d=!0)&&Xt.push(t)&&!Yr.__r++||Si!=me.debounceRendering)&&((Si=me.debounceRendering)||dl)(Yr)}function Yr(){try{for(var t,e=1;Xt.length;)Xt.length>e&&Xt.sort(pl),t=Xt.shift(),e=Xt.length,Ps(t)}finally{Xt.length=Yr.__r=0}}function bl(t,e,r,l,i,c,f,b,p,d,K){var y,g,F,T,R,U,$=l&&l.__k||$r,N=e.length;for(p=Is(r,e,$,p,N),y=0;y<N;y++)(F=r.__k[y])!=null&&(g=F.__i!=-1&&$[F.__i]||jr,F.__i=y,U=qa(t,F,g,i,c,f,b,p,d,K),T=F.__e,F.ref&&g.ref!=F.ref&&(g.ref&&Ya(g.ref,null,F),K.push(F.ref,F.__c||T,F)),R==null&&T!=null&&(R=T),4&F.__u?(p=kl(F,p,t),g.__e&&(g.__e=null)):typeof F.type=="function"&&U!==void 0?p=U:T&&(p=T.nextSibling),F.__u&=-7);return r.__e=R,p}function Is(t,e,r,l,i){var c,f,b,p,d,K=r.length,y=K,g=0;for(t.__k=new Array(i),c=0;c<i;c++)(f=e[c])!=null&&typeof f!="boolean"&&typeof f!="function"?(typeof f=="string"||typeof f=="number"||typeof f=="bigint"||f.constructor==String?f=t.__k[c]=Qr(null,f,null,null,null):br(f)?f=t.__k[c]=Qr(Wt,{children:f},null,null,null):f.constructor===void 0&&f.__b>0?f=t.__k[c]=Qr(f.type,f.props,f.key,f.ref?f.ref:null,f.__v):t.__k[c]=f,p=c+g,f.__=t,f.__b=t.__b+1,b=null,(d=f.__i=zs(f,r,p,y))!=-1&&(y--,(b=r[d])&&(b.__u|=2)),b==null||b.__v==null?(d==-1&&(i>K?g--:i<K&&g++),typeof f.type!="function"&&(f.__u|=4)):d!=p&&(d==p-1?g--:d==p+1?g++:(d>p?g--:g++,f.__u|=4))):t.__k[c]=null;if(y)for(c=0;c<K;c++)(b=r[c])!=null&&(2&b.__u)==0&&(b.__e==l&&(l=Sn(b)),Tl(b,b));return l}function kl(t,e,r){var l,i;if(typeof t.type=="function"){for(l=t.__k,i=0;l&&i<l.length;i++)l[i]&&(l[i].__=t,e=kl(l[i],e,r));return e}t.__e!=e&&(e&&t.type&&!e.parentNode&&(e=Sn(t)),e=r.insertBefore(t.__e,e||null));do e=e&&e.nextSibling;while(e!=null&&e.nodeType==8);return e}function Ml(t,e){return e=e||[],t==null||typeof t=="boolean"||(br(t)?t.some(function(r){Ml(r,e)}):e.push(t)),e}function zs(t,e,r,l){var i,c,f,b=t.key,p=t.type,d=e[r],K=d!=null&&(2&d.__u)==0;if(d===null&&b==null||K&&b==d.key&&p==d.type)return r;if(l>(K?1:0)){for(i=r-1,c=r+1;i>=0||c<e.length;)if((d=e[f=i>=0?i--:c++])!=null&&(2&d.__u)==0&&b==d.key&&p==d.type)return f}return-1}function Ti(t,e,r){e[0]=="-"?t.setProperty(e,r??""):t[e]=r==null?"":typeof r!="number"||As.test(e)?r:r+"px"}function Or(t,e,r,l,i){var c,f;e:if(e=="style")if(typeof r=="string")t.style.cssText=r;else{if(typeof l=="string"&&(t.style.cssText=l=""),l)for(e in l)r&&e in r||Ti(t.style,e,"");if(r)for(e in r)l&&r[e]==l[e]||Ti(t.style,e,r[e])}else if(e[0]=="o"&&e[1]=="n")c=e!=(e=e.replace(gl,"$1")),f=e.toLowerCase(),e=f in t||e=="onFocusOut"||e=="onFocusIn"?f.slice(2):e.slice(2),t.l||(t.l={}),t.l[e+c]=r,r?l?r[pr]=l[pr]:(r[pr]=ja,t.addEventListener(e,c?za:Ia,c)):t.removeEventListener(e,c?za:Ia,c);else{if(i=="http://www.w3.org/2000/svg")e=e.replace(/xlink(H|:h)/,"h").replace(/sName$/,"s");else if(e!="width"&&e!="height"&&e!="href"&&e!="list"&&e!="form"&&e!="tabIndex"&&e!="download"&&e!="rowSpan"&&e!="colSpan"&&e!="role"&&e!="popover"&&e in t)try{t[e]=r??"";break e}catch{}typeof r=="function"||(r==null||r===!1&&e[4]!="-"?t.removeAttribute(e):t.setAttribute(e,e=="popover"&&r==1?"":r))}}function _i(t){return function(e){if(this.l){var r=this.l[e.type+t];if(e[xr]==null)e[xr]=ja++;else if(e[xr]<r[pr])return;return r(me.event?me.event(e):e)}}}function qa(t,e,r,l,i,c,f,b,p,d){var K,y,g,F,T,R,U,$,N,Y,V,J,X,P,W,re,Se=e.type;if(e.constructor!==void 0)return null;128&r.__u&&(p=!!(32&r.__u),c=[b=e.__e=r.__e]),(K=me.__b)&&K(e);e:if(typeof Se=="function"){y=f.length;try{if(N=e.props,Y=Se.prototype&&Se.prototype.render,V=(K=Se.contextType)&&l[K.__c],J=K?V?V.props.value:K.__:l,r.__c?$=(g=e.__c=r.__c).__=g.__E:(Y?e.__c=g=new Se(N,J):(e.__c=g=new Ur(N,J),g.constructor=Se,g.render=vs),V&&V.sub(g),g.state||(g.state={}),g.__n=l,F=g.__d=!0,g.__h=[],g._sb=[]),Y&&g.__s==null&&(g.__s=g.state),Y&&Se.getDerivedStateFromProps!=null&&(g.__s==g.state&&(g.__s=Ut({},g.__s)),Ut(g.__s,Se.getDerivedStateFromProps(N,g.__s))),T=g.props,R=g.state,g.__v=e,F)Y&&Se.getDerivedStateFromProps==null&&g.componentWillMount!=null&&g.componentWillMount(),Y&&g.componentDidMount!=null&&g.__h.push(g.componentDidMount);else{if(Y&&Se.getDerivedStateFromProps==null&&N!==T&&g.componentWillReceiveProps!=null&&g.componentWillReceiveProps(N,J),e.__v==r.__v||!g.__e&&g.shouldComponentUpdate!=null&&g.shouldComponentUpdate(N,g.__s,J)===!1){e.__v!=r.__v&&(g.props=N,g.state=g.__s,g.__d=!1),e.__e=r.__e,e.__k=r.__k,e.__k.some(function(pe){pe&&(pe.__=e)}),$r.push.apply(g.__h,g._sb),g._sb=[],g.__h.length&&f.push(g),b=Sn(r);break e}g.componentWillUpdate!=null&&g.componentWillUpdate(N,g.__s,J),Y&&g.componentDidUpdate!=null&&g.__h.push(function(){g.componentDidUpdate(T,R,U)})}if(g.context=J,g.props=N,g.__P=t,g.__e=!1,X=me.__r,P=0,Y)g.state=g.__s,g.__d=!1,X&&X(e),K=g.render(g.props,g.state,g.context),$r.push.apply(g.__h,g._sb),g._sb=[];else do g.__d=!1,X&&X(e),K=g.render(g.props,g.state,g.context),g.state=g.__s;while(g.__d&&++P<25);g.state=g.__s,g.getChildContext!=null&&(l=Ut(Ut({},l),g.getChildContext())),Y&&!F&&g.getSnapshotBeforeUpdate!=null&&(U=g.getSnapshotBeforeUpdate(T,R)),W=K!=null&&K.type===Wt&&K.key==null?Kl(K.props.children):K,b=bl(t,br(W)?W:[W],e,r,l,i,c,f,b,p,d),g.base=e.__e,e.__u&=-161,g.__h.length&&f.push(g),$&&(g.__E=g.__=null)}catch(pe){if(f.length=y,e.__v=null,p||c!=null){if(pe.then){for(e.__u|=p?160:128;b&&b.nodeType==8&&b.nextSibling;)b=b.nextSibling;c!=null&&(c[c.indexOf(b)]=null),e.__e=b}else if(c!=null)for(re=c.length;re--;)$a(c[re])}else e.__e=r.__e;e.__k==null&&(e.__k=r.__k||[]),pe.then||Hl(e),me.__e(pe,e,r)}}else c==null&&e.__v==r.__v?(e.__k=r.__k,e.__e=r.__e):b=e.__e=Gs(r.__e,e,r,l,i,c,f,p,d);return(K=me.diffed)&&K(e),128&e.__u?void 0:b}function Hl(t){t&&(t.__c&&(t.__c.__e=!0),t.__k&&t.__k.some(Hl))}function Sl(t,e,r){for(var l=0;l<r.length;l++)Ya(r[l],r[++l],r[++l]);me.__c&&me.__c(e,t),t.some(function(i){try{t=i.__h,i.__h=[],t.some(function(c){c.call(i)})}catch(c){me.__e(c,i.__v)}})}function Kl(t){return typeof t!="object"||t==null||t.__b>0?t:br(t)?t.map(Kl):t.constructor!==void 0?null:Ut({},t)}function Gs(t,e,r,l,i,c,f,b,p){var d,K,y,g,F,T,R,U=r.props||jr,$=e.props,N=e.type;if(N=="svg"?i="http://www.w3.org/2000/svg":N=="math"?i="http://www.w3.org/1998/Math/MathML":i||(i="http://www.w3.org/1999/xhtml"),c!=null){for(d=0;d<c.length;d++)if((F=c[d])&&"setAttribute"in F==!!N&&(N?F.localName==N:F.nodeType==3)){t=F,c[d]=null;break}}if(t==null){if(N==null)return document.createTextNode($);t=document.createElementNS(i,N,$.is&&$),b&&(me.__m&&me.__m(e,c),b=!1),c=null}if(N==null)U===$||b&&t.data==$||(t.data=$);else{if(c=N=="textarea"&&$.defaultValue!=null?null:c&&ha.call(t.childNodes),!b&&c!=null)for(U={},d=0;d<t.attributes.length;d++)U[(F=t.attributes[d]).name]=F.value;for(d in U)F=U[d],d=="dangerouslySetInnerHTML"?y=F:d=="children"||d in $||d=="value"&&"defaultValue"in $||d=="checked"&&"defaultChecked"in $||Or(t,d,null,F,i);for(d in $)F=$[d],d=="children"?g=F:d=="dangerouslySetInnerHTML"?K=F:d=="value"?T=F:d=="checked"?R=F:b&&typeof F!="function"||U[d]===F||Or(t,d,F,U[d],i);if(K)b||y&&(K.__html==y.__html||K.__html==t.innerHTML)||(t.innerHTML=K.__html),e.__k=[];else if(y&&(t.innerHTML=""),bl(e.type=="template"?t.content:t,br(g)?g:[g],e,r,l,N=="foreignObject"?"http://www.w3.org/1999/xhtml":i,c,f,c?c[0]:r.__k&&Sn(r,0),b,p),c!=null)for(d=c.length;d--;)$a(c[d]);b&&N!="textarea"||(d="value",N=="progress"&&T==null?t.removeAttribute("value"):T!=null&&(T!==t[d]||N=="progress"&&!T||N=="option"&&T!=U[d])&&Or(t,d,T,U[d],i),d="checked",R!=null&&R!=t[d]&&Or(t,d,R,U[d],i))}return t}function Ya(t,e,r){try{if(typeof t=="function"){var l=typeof t.__u=="function";l&&t.__u(),l&&e==null||(t.__u=t(e))}else t.current=e}catch(i){me.__e(i,r)}}function Tl(t,e,r){var l,i;if(me.unmount&&me.unmount(t),(l=t.ref)&&(l.current&&l.current!=t.__e||Ya(l,null,e)),(l=t.__c)!=null){if(l.componentWillUnmount)try{l.componentWillUnmount()}catch(c){me.__e(c,e)}l.base=l.__P=l.__n=null}if(l=t.__k)for(i=0;i<l.length;i++)l[i]&&Tl(l[i],e,r||typeof t.type!="function");r||$a(t.__e),t.__c=t.__=t.__e=void 0}function vs(t,e,r){return this.constructor(t,r)}function Ns(t,e,r){var l,i,c,f;e==document&&(e=document.documentElement),me.__&&me.__(t,e),i=(l=!1)?null:e.__k,c=[],f=[],qa(e,t=e.__k=qr(Wt,null,[t]),i||jr,jr,e.namespaceURI,i?null:e.firstChild?ha.call(e.childNodes):null,c,i?i.__e:e.firstChild,l,f),Sl(c,t,f),t.props.children=null}ha=$r.slice,me={__e:function(t,e,r,l){for(var i,c,f;e=e.__;)if((i=e.__c)&&!i.__)try{if((c=i.constructor)&&c.getDerivedStateFromError!=null&&(i.setState(c.getDerivedStateFromError(t)),f=i.__d),i.componentDidCatch!=null&&(i.componentDidCatch(t,l||{}),f=i.__d),f)return i.__E=i}catch(b){t=b}throw t}},fl=0,Ur.prototype.setState=function(t,e){var r;r=this.__s!=null&&this.__s!=this.state?this.__s:this.__s=Ut({},this.state),typeof t=="function"&&(t=t(Ut({},r),this.props)),t&&Ut(r,t),t!=null&&this.__v&&(e&&this._sb.push(e),Ki(this))},Ur.prototype.forceUpdate=function(t){this.__v&&(this.__e=!0,t&&this.__h.push(t),Ki(this))},Ur.prototype.render=Wt,Xt=[],dl=typeof Promise=="function"?Promise.prototype.then.bind(Promise.resolve()):setTimeout,pl=function(t,e){return t.__v.__b-e.__v.__b},Yr.__r=0,ma=Math.random().toString(8),xr="__d"+ma,pr="__a"+ma,gl=/(PointerCapture)$|Capture$/i,ja=0,Ia=_i(!1),za=_i(!0);var Os=0;function o(t,e,r,l,i,c){e||(e={});var f,b,p=e;if("ref"in p)for(b in p={},e)b=="ref"?f=e[b]:p[b]=e[b];var d={type:t,props:p,key:r,ref:f,__k:null,__:null,__b:0,__e:null,__c:null,constructor:void 0,__v:--Os,__i:-1,__u:0,__source:i,__self:c};if(typeof t=="function"&&(f=t.defaultProps))for(b in f)p[b]===void 0&&(p[b]=f[b]);return me.vnode&&me.vnode(d),d}var Wn,we,ba,Ei,Jr=0,_l=[],Re=me,Fi=Re.__b,wi=Re.__r,yi=Re.diffed,Ri=Re.__c,Li=Re.unmount,Ai=Re.__;function ua(t,e){Re.__h&&Re.__h(we,t,Jr||e),Jr=0;var r=we.__H||(we.__H={__:[],__h:[]});return t>=r.__.length&&r.__.push({}),r.__[t]}function ee(t){return Jr=1,Bs(Fl,t)}function Bs(t,e,r){var l=ua(Wn++,2);if(l.t=t,!l.__c&&(l.__=[Fl(void 0,e),function(b){var p=l.__N?l.__N[0]:l.__[0],d=l.t(p,b);p!==d&&(l.__N=[d,l.__[1]],l.__c.setState({}))}],l.__c=we,!we.__f)){var i=function(b,p,d){if(!l.__c.__H)return!0;var K=!1,y=l.__c.props!==b;if(l.__c.__H.__.some(function(F){if(F.__N){K=!0;var T=F.__[0];F.__=F.__N,F.__N=void 0,T!==F.__[0]&&(y=!0)}}),c){var g=c.call(this,b,p,d);return K?g||y:g}return!K||y};we.__f=!0;var c=we.shouldComponentUpdate,f=we.componentWillUpdate;we.componentWillUpdate=function(b,p,d){if(this.__e){var K=c;c=void 0,i(b,p,d),c=K}f&&f.call(this,b,p,d)},we.shouldComponentUpdate=i}return l.__N||l.__}function Ga(t,e){var r=ua(Wn++,3);!Re.__s&&Ja(r.__H,e)&&(r.__=t,r.u=e,we.__H.__h.push(r))}function Wr(t,e){var r=ua(Wn++,4);!Re.__s&&Ja(r.__H,e)&&(r.__=t,r.u=e,we.__h.push(r))}function El(t){return Jr=5,Cs(function(){return{current:t}},[])}function Cs(t,e){var r=ua(Wn++,7);return Ja(r.__H,e)&&(r.__=t(),r.__H=e,r.__h=t),r.__}function Ds(){for(var t;t=_l.shift();){var e=t.__H;if(t.__P&&e)try{e.__h.some(Zr),e.__h.some(va),e.__h=[]}catch(r){e.__h=[],Re.__e(r,t.__v)}}}Re.__b=function(t){we=null,Fi&&Fi(t)},Re.__=function(t,e){t&&e.__k&&e.__k.__m&&(t.__m=e.__k.__m),Ai&&Ai(t,e)},Re.__r=function(t){wi&&wi(t),Wn=0;var e=(we=t.__c).__H;e&&(ba===we?(e.__h=[],we.__h=[],e.__.some(function(r){r.__N&&(r.__=r.__N),r.u=r.__N=void 0})):(e.__h.some(Zr),e.__h.some(va),e.__h=[],Wn=0)),ba=we},Re.diffed=function(t){yi&&yi(t);var e=t.__c;e&&e.__H&&(e.__H.__h.length&&(_l.push(e)!==1&&Ei===Re.requestAnimationFrame||((Ei=Re.requestAnimationFrame)||xs)(Ds)),e.__H.__.some(function(r){r.u&&(r.__H=r.u,r.u=void 0)})),ba=we=null},Re.__c=function(t,e){e.some(function(r){try{r.__h.some(Zr),r.__h=r.__h.filter(function(l){return!l.__||va(l)})}catch(l){e.some(function(i){i.__h&&(i.__h=[])}),e=[],Re.__e(l,r.__v)}}),Ri&&Ri(t,e)},Re.unmount=function(t){Li&&Li(t);var e,r=t.__c;r&&r.__H&&(r.__H.__.some(function(l){try{Zr(l)}catch(i){e=i}}),r.__H=void 0,e&&Re.__e(e,r.__v))};var Pi=typeof requestAnimationFrame=="function";function xs(t){var e,r=function(){clearTimeout(l),Pi&&cancelAnimationFrame(e),setTimeout(t)},l=setTimeout(r,35);Pi&&(e=requestAnimationFrame(r))}function Zr(t){var e=we,r=t.__c;typeof r=="function"&&(t.__c=void 0,r()),we=e}function va(t){var e=we;t.__c=t.__(),we=e}function Ja(t,e){return!t||t.length!==e.length||e.some(function(r,l){return r!==t[l]})}function Fl(t,e){return typeof e=="function"?e(t):e}const Ii=t=>t.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Qs=t=>t.replace(/^([A-Z])|[\s-_]+(\w)/g,(e,r,l)=>l?l.toUpperCase():r.toLowerCase()),zi=t=>{const e=Qs(t);return e.charAt(0).toUpperCase()+e.slice(1)},Us=(...t)=>t.filter((e,r,l)=>!!e&&e.trim()!==""&&l.indexOf(e)===r).join(" ").trim();var Ws={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round"};const Zs=({color:t="currentColor",size:e=24,strokeWidth:r=2,absoluteStrokeWidth:l,children:i,iconNode:c,class:f="",...b})=>qr("svg",{...Ws,width:String(e),height:e,stroke:t,"stroke-width":l?Number(r)*24/Number(e):r,class:["lucide",f].join(" "),...b},[...c.map(([p,d])=>qr(p,d)),...Ml(i)]);const oe=(t,e)=>{const r=({class:l="",className:i="",children:c,...f})=>qr(Zs,{...f,iconNode:e,class:Us(`lucide-${Ii(zi(t))}`,`lucide-${Ii(t)}`,l,i)},c);return r.displayName=zi(t),r};const Vs=oe("archive-restore",[["rect",{width:"20",height:"5",x:"2",y:"3",rx:"1",key:"1wp1u1"}],["path",{d:"M4 8v11a2 2 0 0 0 2 2h2",key:"tvwodi"}],["path",{d:"M20 8v11a2 2 0 0 1-2 2h-2",key:"1gkqxj"}],["path",{d:"m9 15 3-3 3 3",key:"1pd0qc"}],["path",{d:"M12 12v9",key:"192myk"}]]);const js=oe("archive",[["rect",{width:"20",height:"5",x:"2",y:"3",rx:"1",key:"1wp1u1"}],["path",{d:"M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8",key:"1s80jp"}],["path",{d:"M10 12h4",key:"a56b0p"}]]);const $s=oe("arrow-down",[["path",{d:"M12 5v14",key:"s699le"}],["path",{d:"m19 12-7 7-7-7",key:"1idqje"}]]);const qs=oe("arrow-right",[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"m12 5 7 7-7 7",key:"xquz4c"}]]);const Ys=oe("arrow-up",[["path",{d:"m5 12 7-7 7 7",key:"hav0vg"}],["path",{d:"M12 19V5",key:"x0mq9r"}]]);const wl=oe("book-open",[["path",{d:"M12 7v14",key:"1akyts"}],["path",{d:"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",key:"ruj8y"}]]);const Js=oe("calendar-days",[["path",{d:"M8 2v4",key:"1cmpym"}],["path",{d:"M16 2v4",key:"4m81vk"}],["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2",key:"1hopcy"}],["path",{d:"M3 10h18",key:"8toen8"}],["path",{d:"M8 14h.01",key:"6423bh"}],["path",{d:"M12 14h.01",key:"1etili"}],["path",{d:"M16 14h.01",key:"1gbofw"}],["path",{d:"M8 18h.01",key:"lrp35t"}],["path",{d:"M12 18h.01",key:"mhygvu"}],["path",{d:"M16 18h.01",key:"kzsmim"}]]);const Gi=oe("chevron-right",[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]]);const vi=oe("chevron-left",[["path",{d:"m15 18-6-6 6-6",key:"1wnfg3"}]]);const Xs=oe("cloud-check",[["path",{d:"m17 15-5.5 5.5L9 18",key:"15q87x"}],["path",{d:"M5 17.743A7 7 0 1 1 15.71 10h1.79a4.5 4.5 0 0 1 1.5 8.742",key:"9ho6ki"}]]);const eh=oe("cloud-upload",[["path",{d:"M12 13v8",key:"1l5pq0"}],["path",{d:"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242",key:"1pljnt"}],["path",{d:"m8 17 4-4 4 4",key:"1quai1"}]]);const yl=oe("download",[["path",{d:"M12 15V3",key:"m9g1x1"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["path",{d:"m7 10 5 5 5-5",key:"brsn70"}]]);const th=oe("eye-off",[["path",{d:"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",key:"ct8e1f"}],["path",{d:"M14.084 14.158a3 3 0 0 1-4.242-4.242",key:"151rxh"}],["path",{d:"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",key:"13bj9a"}],["path",{d:"m2 2 20 20",key:"1ooewy"}]]);const nh=oe("eye",[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",key:"1nclc0"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]);const rh=oe("feather",[["path",{d:"M12.67 19a2 2 0 0 0 1.416-.588l6.154-6.172a6 6 0 0 0-8.49-8.49L5.586 9.914A2 2 0 0 0 5 11.328V18a1 1 0 0 0 1 1z",key:"18jl4k"}],["path",{d:"M16 8 2 22",key:"vp34q"}],["path",{d:"M17.5 15H9",key:"1oz8nu"}]]);const Rl=oe("file-text",[["path",{d:"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",key:"1oefj6"}],["path",{d:"M14 2v5a1 1 0 0 0 1 1h5",key:"wfsgrz"}],["path",{d:"M10 9H8",key:"b1mrlr"}],["path",{d:"M16 13H8",key:"t4e002"}],["path",{d:"M16 17H8",key:"z1uh3a"}]]);const ah=oe("hard-drive",[["line",{x1:"22",x2:"2",y1:"12",y2:"12",key:"1y58io"}],["path",{d:"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z",key:"oot6mr"}],["line",{x1:"6",x2:"6.01",y1:"16",y2:"16",key:"sgf278"}],["line",{x1:"10",x2:"10.01",y1:"16",y2:"16",key:"1l4acy"}]]);const ih=oe("key-round",[["path",{d:"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z",key:"1s6t7t"}],["circle",{cx:"16.5",cy:"7.5",r:".5",fill:"currentColor",key:"w0ekpg"}]]);const lh=oe("list-checks",[["path",{d:"M13 5h8",key:"a7qcls"}],["path",{d:"M13 12h8",key:"h98zly"}],["path",{d:"M13 19h8",key:"c3s6r1"}],["path",{d:"m3 17 2 2 4-4",key:"1jhpwq"}],["path",{d:"m3 7 2 2 4-4",key:"1obspn"}]]);const Xa=oe("lock-keyhole",[["circle",{cx:"12",cy:"16",r:"1",key:"1au0dj"}],["rect",{x:"3",y:"10",width:"18",height:"12",rx:"2",key:"6s8ecr"}],["path",{d:"M7 10V7a5 5 0 0 1 10 0v3",key:"1pqi11"}]]);const Ll=oe("log-out",[["path",{d:"m16 17 5-5-5-5",key:"1bji2h"}],["path",{d:"M21 12H9",key:"dn1m92"}],["path",{d:"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",key:"1uf3rs"}]]);const Al=oe("pencil",[["path",{d:"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",key:"1a8usu"}],["path",{d:"m15 5 4 4",key:"1mk7zo"}]]);const Pl=oe("plus",[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]]);const sh=oe("search",[["path",{d:"m21 21-4.34-4.34",key:"14j7rj"}],["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}]]);const Il=oe("sliders-horizontal",[["path",{d:"M10 5H3",key:"1qgfaw"}],["path",{d:"M12 19H3",key:"yhmn1j"}],["path",{d:"M14 3v4",key:"1sua03"}],["path",{d:"M16 17v4",key:"1q0r14"}],["path",{d:"M21 12h-9",key:"1o4lsq"}],["path",{d:"M21 19h-5",key:"1rlt1p"}],["path",{d:"M21 5h-7",key:"1oszz2"}],["path",{d:"M8 10v4",key:"tgpxqk"}],["path",{d:"M8 12H3",key:"a7s4jb"}]]);const hh=oe("text-align-start",[["path",{d:"M21 5H3",key:"1fi0y6"}],["path",{d:"M15 12H3",key:"6jk70r"}],["path",{d:"M17 19H3",key:"z6ezky"}]]);const uh=oe("trash-2",[["path",{d:"M10 11v6",key:"nco0om"}],["path",{d:"M14 11v6",key:"outv1u"}],["path",{d:"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",key:"miytrc"}],["path",{d:"M3 6h18",key:"d0wm0j"}],["path",{d:"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",key:"e791ji"}]]);const ei=oe("upload",[["path",{d:"M12 3v12",key:"1x0j5s"}],["path",{d:"m17 8-5-5-5 5",key:"7q97r8"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}]]);const ch=oe("user-round",[["circle",{cx:"12",cy:"8",r:"5",key:"1hypcn"}],["path",{d:"M20 21a8 8 0 0 0-16 0",key:"rfgkzh"}]]),zl=new TextEncoder().encode("DIARY002"),tn=4096,Xr=12+tn+16,Dn=52,Ne=t=>Dn+t*Xr,Kn=t=>(t.length-Dn)/Xr;function mr(t){return t.length>=Ne(1)&&Number.isInteger(Kn(t))&&zl.every((e,r)=>t[r]===e)}function ea(t,e){if(t.length!==e.length)return!1;for(let r=0;r<t.length;r++)if(t[r]!==e[r])return!1;return!0}function Gl(t,e){const r=new Uint8Array(28);r.set(t.subarray(0,24)),new DataView(r.buffer).setUint32(24,e);const l=Ne(e);return{name:"AES-GCM",iv:t.subarray(l,l+12),additionalData:r,tagLength:128}}function vl(t){const e=new Uint8Array(36+Kn(t)*28);e.set(t.subarray(0,36));for(let r=0;r<Kn(t);r++)e.set(t.subarray(Ne(r),Ne(r)+12),36+r*28),e.set(t.subarray(Ne(r+1)-16,Ne(r+1)),48+r*28);return{name:"AES-GCM",iv:t.subarray(24,36),additionalData:e,tagLength:128}}async function Nl(t,e){for(let r=0;r<t;r+=64)await Promise.all(Array.from({length:Math.min(64,t-r)},(l,i)=>e(r+i)))}async function oh(t,e,r){const l=e.length/tn;if(!Number.isInteger(l)||!l||Ne(l)>32*1024*1024)throw Error("Ungültige Tresorgröße.");const i=new Uint8Array(Ne(l));i.set(zl),i.set(t.salt,8),crypto.getRandomValues(i.subarray(24,36));const c=r&&mr(r.bytes)&&ea(r.bytes.subarray(8,24),t.salt);await Nl(l,async b=>{const p=e.subarray(b*tn,(b+1)*tn),d=Ne(b);if(c&&ea(p,r.plain.subarray(b*tn,(b+1)*tn))){i.set(r.bytes.subarray(d,Ne(b+1)),d);return}const K=Gl(i,b);crypto.getRandomValues(K.iv);const y=await crypto.subtle.encrypt(K,t.key,p);i.set(new Uint8Array(y),d+12)});const f=await crypto.subtle.encrypt(vl(i),t.key,new Uint8Array);return i.set(new Uint8Array(f),36),i}async function fh(t,e){await crypto.subtle.decrypt(vl(e),t.key,e.subarray(36,52));const r=new Uint8Array(Kn(e)*tn);return await Nl(Kn(e),async l=>{const i=await crypto.subtle.decrypt(Gl(e,l),t.key,e.subarray(Ne(l)+12,Ne(l+1)));r.set(new Uint8Array(i),l*tn)}),r}function dh(t,e){if(!t||!mr(t)||!mr(e)||!ea(t.subarray(8,24),e.subarray(8,24)))return;const r=[];for(let f=0;f<Kn(e);f++)ea(t.subarray(Ne(f),Ne(f+1)),e.subarray(Ne(f),Ne(f+1)))||r.push(f);const l=Dn+4+r.length*(Xr+4);if(l>=e.length)return;const i=new Uint8Array(l),c=new DataView(i.buffer);return i.set(e.subarray(0,Dn)),c.setUint32(Dn,Kn(e)),r.forEach((f,b)=>{const p=Dn+4+b*(Xr+4);c.setUint32(p,f),i.set(e.subarray(Ne(f),Ne(f+1)),p+4)}),i}class ta extends Error{status;constructor(e,r){super(r),this.status=e}}async function kr(t,e,r={}){const l=new Headers(r.headers);e&&l.set("X-CSRF-Token",e);let i;try{i=await fetch("./api/"+t,{...r,headers:l,cache:"no-store",redirect:"error",signal:AbortSignal.timeout(r.body instanceof Uint8Array?18e4:3e4)})}catch{throw Error("Server nicht erreichbar. Verbindung prüfen und erneut versuchen.")}if(!i.ok){const c=await i.json().catch(()=>null);throw new ta(i.status,typeof c?.error=="string"?c.error:"Serverfehler ("+i.status+")")}return i}async function ph(){return(await kr("session")).json()}async function gh(t,e,r){return(await kr("login",t,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:e,password:r})})).json()}async function mh(t){await kr("logout",t,{method:"POST"})}async function Vr(t,e=!1){const r=await kr("vault",t,{method:e?"HEAD":"GET"}),l=r.headers.get("X-Vault-Revision");if(!l||!/^\d+$/.test(l)||r.status===204!=(Number(l)===0))throw Error("Ungültige Serverantwort.");return{revision:Number(l),bytes:new Uint8Array(await r.arrayBuffer())}}async function bh(t,{revision:e,bytes:r},l){const i=dh(l,r),f=await(await kr("vault",t,{method:i?"PATCH":"PUT",body:i??r,headers:{"If-Match":String(e),"Content-Type":"application/octet-stream"}})).json();if(f.revision!==e+1)throw Error("Upload nicht bestätigt.");return f.revision}function Ol(t){return t.id+"/"+t.username}async function ti(t,e){const r=await new Promise((l,i)=>{const c=indexedDB.open("diary",1);c.onupgradeneeded=()=>c.result.createObjectStore("drafts",{keyPath:"id"}).createIndex("owner","owner"),c.onsuccess=()=>l(c.result),c.onerror=()=>i(c.error)});try{return await new Promise((l,i)=>{const c=r.transaction("drafts",t),f=e(c.objectStore("drafts"));c.oncomplete=()=>l(f.result),c.onabort=()=>i(c.error)})}finally{r.close()}}function kh(t){return ti("readonly",e=>e.index("owner").getAll(Ol(t)))}function Mh(t){return ti("readwrite",e=>e.put(t))}function na(t){return ti("readwrite",e=>{const r=e.get(t.id);return r.onsuccess=()=>{r.result?.token===t.token&&r.result.owner===t.owner&&e.delete(t.id)},r})}const ni=32*1024*1024,Bl=new TextEncoder,Cl=Bl.encode("DIARY001");function Dl(t){const e=t.length>=4148&&(t.length-52)%4096===0&&Cl.every((r,l)=>t[l]===r);if(t.length>ni||!e&&!mr(t))throw Error("Ungültige oder nicht unterstützte Tresordatei (maximal 32 MiB).")}async function Na(t,e=crypto.getRandomValues(new Uint8Array(16))){const r=await crypto.subtle.importKey("raw",Bl.encode(t),"PBKDF2",!1,["deriveKey"]);return{key:await crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:e,iterations:6e5},r,{name:"AES-GCM",length:256},!1,["encrypt","decrypt"]),salt:e}}async function Ni(t,e){if(e.length+52>ni)throw Error("Tresor über 32 MiB. Bitte Inhalte verkleinern.");const r=new Uint8Array(52+e.length);r.set(Cl),r.set(t.salt,8);const l=crypto.getRandomValues(r.subarray(24,36)),i=await crypto.subtle.encrypt({name:"AES-GCM",iv:l,additionalData:r.subarray(0,36),tagLength:128},t.key,e);return r.set(new Uint8Array(i),36),Dl(r),r}async function xl(t,e){Dl(t);const r=await Na(e,t.slice(8,24));try{if(mr(t))return{secret:r,plain:await fh(r,t)};const l=await crypto.subtle.decrypt({name:"AES-GCM",iv:t.subarray(24,36),additionalData:t.subarray(0,36),tagLength:128},r.key,t.subarray(36));return{secret:r,plain:new Uint8Array(l)}}catch{throw Error("Tresor-Passwort falsch oder Datei beschädigt.")}}function Ql(t,e){return t.length===e.length&&t.every((r,l)=>r===e[l])}class Hh{id=crypto.randomUUID();generation=0;confirmed=0;cached=0;ready;writing;sending;timer;uploadTimer;error="";conflict=!1;closed=!1;book;secret;owner;csrf;revision;recovered;previous;server;notify=()=>{};constructor(e,r,l,i,c,f,b){this.book=e,this.secret=r,this.owner=l,this.csrf=i,this.revision=c,this.recovered=f,this.previous=b,this.server=b?.bytes}get base(){return this.revision}get status(){const e=this.confirmed===this.generation,r=!e&&this.cached===this.generation;return{label:e?"Synchronisiert":r?"Lokal verschlüsselt":"Änderungen offen",clean:e,local:r,error:this.error,conflict:this.conflict}}change=()=>{this.generation++,this.notify(),this.uploadTimer||(this.uploadTimer=window.setTimeout(()=>{this.uploadTimer=void 0,this.pump()},1100)),this.timer||(this.timer=window.setTimeout(this.checkpoint,250))};backup(){return Ni(this.secret,this.book.snapshot())}checkpoint=()=>{if(clearTimeout(this.timer),this.timer=void 0,this.writing)return this.writing;if(!(this.closed||this.status.clean)){if(this.ready?.generation===this.generation){this.pump();return}return this.writing=this.capture().catch(()=>{this.error="Verschlüsselung fehlgeschlagen. Bitte erneut versuchen."}).finally(()=>{this.writing=void 0,this.notify(),this.pump()}),this.writing}};async capture(){do{const e=this.generation,r=this.book.snapshot(),l=r.length/4096>8136?await Ni(this.secret,r):await oh(this.secret,r,this.previous);this.previous={bytes:l,plain:r};const i={id:this.id,owner:this.owner,time:Date.now(),token:crypto.randomUUID(),revision:this.revision,bytes:l};try{await Mh(i),this.cached=e}catch{this.cached=0}this.ready={draft:i,generation:e},this.notify(),this.pump()}while(this.ready.generation!==this.generation)}pump(){this.uploadTimer||this.closed||this.error||this.sending||!this.ready||this.ready.generation<=this.confirmed||(this.sending=this.send(this.ready).catch(e=>{this.conflict=e instanceof ta&&e.status===409,this.error=e instanceof Error?e.message:"Upload fehlgeschlagen.",this.cached||(this.error+=" Kein lokaler Speicher verfügbar. Backup herunterladen!")}).finally(()=>{this.sending=void 0,this.notify(),this.pump()}))}async send({draft:e,generation:r}){try{this.revision=await bh(this.csrf,{bytes:e.bytes,revision:this.revision},this.server)}catch(l){if(l instanceof ta&&l.status===409){const i=await Vr(this.csrf);if(!Ql(i.bytes,e.bytes))throw l;this.revision=i.revision}else throw l}this.server=e.bytes,this.confirmed=r,await na(e).catch(()=>{}),this.recovered&&(await na(this.recovered).catch(()=>{}),this.recovered=void 0)}async flush(e=!1){for(clearTimeout(this.uploadTimer),this.uploadTimer=void 0,e&&!this.conflict&&(this.error=""),await this.checkpoint();this.sending||this.writing;)await(this.writing??this.sending);return this.status}close(){this.closed||(this.closed=!0,clearTimeout(this.uploadTimer),clearTimeout(this.timer),this.notify=()=>{},this.book.close())}}const Sh=`😀	grinsendes Gesicht	Smileys & Gefühle	froh fröhlich Gesicht grinsen haha lachen lol lustig Smiley
😃	grinsendes Gesicht mit großen Augen	Smileys & Gefühle	Augen fröhlich Gesicht glücklich grinsen große lächeln lachen lol lustig Mund offen Smiley
😄	grinsendes Gesicht mit lachenden Augen	Smileys & Gefühle	Augen fröhlich geschlossen Gesicht glücklich grinsen lächeln lachen lol lustig Mund offen Smiley witzig
😁	strahlendes Gesicht mit lachenden Augen	Smileys & Gefühle	Augen fröhlich Gesicht grinsen happy lächeln lachen lustig Smiley strahlen Zähne
😆	Grinsegesicht mit zugekniffenen Augen	Smileys & Gefühle	Augen geschlossen Gesicht Grinsegesicht grinsen haha hehe hihi lachen lol lustig Mund offen Smiley witzig zugekniffen zusammengekniffen
😅	grinsendes Gesicht mit Schweißtropfen	Smileys & Gefühle	Gesicht grinsen lächeln lachen lustig Mund nervös offen Schweiß Schweißtropfen schwitzen Smiley
🤣	sich vor Lachen auf dem Boden wälzen	Smileys & Gefühle	Boden Gesicht haha hehe lachen lol lustig muahaha rofl Smiley Tränen wälzen witzig
😂	Gesicht mit Freudentränen	Smileys & Gefühle	Freude Freudentränen fröhlich Gesicht haha happy hehe hihi lachen lol lustig muahaha rofl Smiley Tränen witzig
🙂	leicht lächelndes Gesicht	Smileys & Gefühle	Gesicht lächeln leicht Smiley
🙃	umgekehrtes Gesicht	Smileys & Gefühle	auf dem Kopf Gesicht lächeln Smiley stehen umgekehrt
🫠	schmelzendes Gesicht	Smileys & Gefühle	auflösen beschämt flüssig Gesicht Hitze Sarkasmus sarkastisch schmelzen schwitzen Smiley verschwinden
🫫	Zerbrechendes Gesicht	Smileys & Gefühle	Spannung Verwandlung widerstandsfähig zerbrechend zerfallend
😉	zwinkerndes Gesicht	Smileys & Gefühle	Auge flirten Gesicht sexy Smiley zudrücken zugedrückt zukneifen zuzwinkern Zwinkern
😊	lächelndes Gesicht mit lachenden Augen	Smileys & Gefühle	Augen erröten Freude freundlich Gesicht glücklich lächeln lachen rot Wangen
😇	lächelndes Gesicht mit Heiligenschein	Smileys & Gefühle	brav Engel Gesicht glücklich Heiligenschein Lächeln lieb seelig Smiley
🥰	lächelndes Gesicht mit Herzen	Smileys & Gefühle	3 anhimmeln bewundern Gesicht HDGDL HDL Herzchen Herzen lächeln lieb Liebe Smiley verknallt verliebt verzückt
😍	lächelndes Gesicht mit herzförmigen Augen	Smileys & Gefühle	Augen Gesicht glücklich Herzen herzförmig lächeln Liebe Smiley verliebt
🤩	überwältigt	Smileys & Gefühle	aufgeregt Augen Gesicht grinsen Smiley Star Stern überwältigt wow
😘	Kuss zuwerfendes Gesicht	Smileys & Gefühle	flirten Gesicht Kuss Küsschen küssen lieb Smiley zuwerfen
😗	küssendes Gesicht	Smileys & Gefühle	flirten Gesicht HDL Knutsch Kuss küssen Smiley xoxo
☺️	lächelndes Gesicht	Smileys & Gefühle	fröhlich Gesicht lächeln rot Smiley Wangen
😚	küssendes Gesicht mit geschlossenen Augen	Smileys & Gefühle	geschlossen Gesicht Knutsch Kuss Küsschen küssen rot Smiley ugen Wangen
😙	küssendes Gesicht mit lächelnden Augen	Smileys & Gefühle	Augen flirten Gesicht knutsch Kuss küssen lächeln Smiley
🥲	lachendes Gesicht mit Träne	Smileys & Gefühle	berührt dankbar erleichtert Freudenträne gerührt Gesicht lächeln Smiley stolz Träne
😋	sich die Lippen leckendes Gesicht	Smileys & Gefühle	Gesicht lächeln lecker leckeres Essen Sich die Lippen leckender Smiley sich die Lippen leckendes Gesicht Smiley Zunge
😛	Gesicht mit herausgestreckter Zunge	Smileys & Gefühle	ätsch bäh Gesicht herausgestreckt lachen lustig Smiley Zunge
😜	zwinkerndes Gesicht mit herausgestreckter Zunge	Smileys & Gefühle	Auge Gesicht herausgestreckt herausstrecken Smiley zudrücken zugedrückt Zunge Zwinkern
🤪	irres Gesicht	Smileys & Gefühle	Auge Augen Gesicht groß irre klein Smiley verrückt
😝	Gesicht mit herausgestreckter Zunge und zusammengekniffenen Augen	Smileys & Gefühle	Auge Augen bäh ekel Gesicht herausgestreckt herausstrecken igitt schmeck schrecklich Smiley Zunge zusammengekniffen zusammenkneifen
🤑	Gesicht mit Dollarzeichen	Smileys & Gefühle	Dollar Dollarzeichen Geld Gesicht Mund Smiley Zunge
🤗	Gesicht mit umarmenden Händen	Smileys & Gefühle	drücken Gesicht Hände Smiley umarmen Umarmung
🤭	verlegen kicherndes Gesicht	Smileys & Gefühle	Gesicht haha Hand hihi Huch kichern lachen Mund rot Smiley verlegen Wangen
🫢	Gesicht mit offenen Augen und Hand über dem Mund	Smileys & Gefühle	Augen Erschrecken Erstaunen Furcht geschockt Gesicht Hand Mund offen OMG Schock Smiley Überraschung Unglauben Verlegenheit
🫣	Gesicht mit durch die Finger linsendem Auge	Smileys & Gefühle	Auge Finger gebannt Gesicht hervorlugen linsen schüchtern Smiley spähen starren verlegen
🤫	ermahnendes Gesicht	Smileys & Gefühle	ermahnen Finger Gesicht leise psst pst Ruhe ruhig sch Smiley
🤔	nachdenkendes Gesicht	Smileys & Gefühle	fragen Gesicht grübeln hm komisch nachdenken nachdenklich Smiley wundern
🫡	salutierendes Gesicht	Smileys & Gefühle	Aye Gesicht jawohl jawoll Militär ok Respekt salutieren Smiley zu Befehl
🤐	Gesicht mit Reißverschlussmund	Smileys & Gefühle	Geheimnis Gesicht halten Mund Reißverschluss schweigen Smiley wahren
🤨	Gesicht mit hochgezogenen Augenbrauen	Smileys & Gefühle	argwöhnisch Augenbrauen Gesicht hochgezogen misstrauen skeptisch Smiley stutzig Zweifel
😐	neutrales Gesicht	Smileys & Gefühle	ausdruckslos Gesicht kommentarlos neutral Smiley todernst unbeeindruckt
😑	ausdrucksloses Gesicht	Smileys & Gefühle	ausdruckslos Gesicht kommentarlos selbstgefällig Smiley unbeeindruckt unglaublich
😶	Gesicht ohne Mund	Smileys & Gefühle	Gesicht kein Mund ohne Smiley sprachlos
🫥	gestricheltes Gesicht	Smileys & Gefühle	depressiv deprimiert egal Gesicht gestrichelt introvertiert Smiley traurig unsichtbar verschwinden verstecken
😶‍🌫️	Gesicht in Wolken	Smileys & Gefühle	geistesabwesend Gesicht im Nebel Gesicht in Wolken Kopf in Wolken
😏	süffisant lächelndes Gesicht	Smileys & Gefühle	feixen flirten Gesicht lächeln Mundwinkel schief Smiley süffisant
😒	verstimmtes Gesicht	Smileys & Gefühle	Gesicht langweilig Smiley traurig unglücklich unzufrieden verstimmt
🙄	Augen verdrehendes Gesicht	Smileys & Gefühle	Augen genervt Gesicht meinetwegen nerv ohje rollen Smiley verdrehen verrollen
😬	Grimassen schneidendes Gesicht	Smileys & Gefühle	Gesicht Grimasse peinlich schneiden Smiley verziehen Zähne
😮‍💨	Gesicht, das ausatmet	Smileys & Gefühle	ausatmen erleichtert erschöpft Gesicht husten puh pusten schnaufen Seufz seufzen Smiley
🤥	lügendes Gesicht	Smileys & Gefühle	Gesicht Lüge Nase Pinocchio Schwindel
🫨	zitterndes Doppelgesicht	Smileys & Gefühle	Doppelgesicht Erdbeben Gesicht OMG Panik Schock Smiley überrascht verrückt vibrieren wow zittern
🙂‍↔️	Kopfschütteln	Smileys & Gefühle	Kopfschütteln nein Schütteln
🙂‍↕️	Kopfnicken	Smileys & Gefühle	ja Kopfnicken Nicken
😌	erleichtertes Gesicht	Smileys & Gefühle	Augen entspannt erleichtert geschlossen Gesicht Smiley Zen zufrieden
😔	nachdenkliches Gesicht	Smileys & Gefühle	enttäuscht Gesicht nachdenklich schrecklich Smiley traurig verlieren verloren
😪	schläfriges Gesicht	Smileys & Gefühle	Gesicht gute müde Nacht schläfrig Smiley traurig
🤤	sabberndes Gesicht	Smileys & Gefühle	Gesicht sabbern Smiley
😴	schlafendes Gesicht	Smileys & Gefühle	dösen einschlafen gähnen Gesicht gute Nacht langweilig Mittagsschlaf müde Nickerchen Schlaf schlafen Smiley zzz
🫩	Gesicht mit Augenringen	Smileys & Gefühle	Augenringe erschöpft Gesicht müde schläfrig Smiley übermüdet
😷	Gesicht mit Atemschutzmaske	Smileys & Gefühle	Arzt Atemschutzmaske Bazillen erkältet Gesicht krank Krankheit Mund Mundschutz Schutzmaske Smiley Viren Virus
🤒	Gesicht mit Fieberthermometer	Smileys & Gefühle	Fieber Gesicht krank messen Smiley Thermometer
🤕	Gesicht mit Kopfverband	Smileys & Gefühle	aua autsch Gesicht Kopf Schmerzen Smiley Verband Verletzung
🤢	würgendes Gesicht	Smileys & Gefühle	ekel eklig erbrechen Gesicht grün igitt Smiley Übelkeit übergeben widerlich würgen
🤮	kotzendes Gesicht	Smileys & Gefühle	brechen erbrechen Gesicht kotzen krank schlecht Smiley speien spucken übel übergeben
🤧	niesendes Gesicht	Smileys & Gefühle	erkältet Erkältung Gesicht Gesundheit Grippe hatschi krank Nase niesen putzen Smiley Taschentuch
🥵	schwitzendes Gesicht	Smileys & Gefühle	erhitzt Fieber fiebrig Gesicht heiß herausstrecken Hitze Hitzschlag rot schnaufen schwitzen Smiley Zunge
🥶	frierendes Gesicht	Smileys & Gefühle	bibbern blau eisig erfrieren frieren frösteln frostig Gesicht kalt Smiley unter Null Zähne Zähneklappern zittern
🥴	schwindeliges Gesicht	Smileys & Gefühle	angeheitert angeschwipst angetrunken benebelt berauscht beschwipst betrunken gewellt Mund schwindelig schwindlig Smiley
😵	benommenes Gesicht	Smileys & Gefühle	Augen benommen Gesicht ko krank Kreuze schwindelig schwindlig Smiley
😵‍💫	Gesicht mit Spiralen als Augen	Smileys & Gefühle	Augen Gesicht Höhenangst Hypnose hypnotisiert omg schwindelig schwindlig Smiley Spiralen verwirrt wirr
🤯	explodierender Kopf	Smileys & Gefühle	entsetzt explodieren geschockt Gesicht Kopf Schock schockiert Smiley überwältigt unglaublich
🤠	Gesicht mit Cowboyhut	Smileys & Gefühle	Cowboy Cowboyhut Cowgirl Gesicht Hut Smiley
🥳	Partygesicht	Smileys & Gefühle	aufgeregt Feier Fest fröhlich Geburtstag Gesicht Glückwunsch Hurra Hut Party Smiley Überraschung
🥸	verkleidet	Smileys & Gefühle	Brille Gesicht incognito inkognito Maske Nase Nasenbrille Person Smiley spionieren verdeckt verkleidet Verkleidung
😎	lächelndes Gesicht mit Sonnenbrille	Smileys & Gefühle	cool Gesicht lächeln Smiley Sonnenbrille
🤓	Strebergesicht	Smileys & Gefühle	Brille Gesicht intelligent klug Nerd schlau Schlaumeier smart Smiley Streber Strebergesicht
🧐	Gesicht mit Monokel	Smileys & Gefühle	elegant Gesicht Monokel reich Smiley
😕	verwundertes Gesicht	Smileys & Gefühle	Gesicht keine Ahnung Smiley traurig verwirrt verwundert weiß nicht
🫤	Gesicht mit schrägem Mund	Smileys & Gefühle	enttäuscht genervt Gesicht hmpf keine Ahnung langweilig skeptisch Smiley unsicher zweifelnd
😟	besorgtes Gesicht	Smileys & Gefühle	besorgt Gesicht Smiley sorgen traurig
🙁	betrübtes Gesicht	Smileys & Gefühle	betrübt Gesicht schade Smiley traurig
☹️	düsteres Gesicht	Smileys & Gefühle	deprimiert düster Gesicht Smiley stirnrunzelnd traurig
😮	Gesicht mit offenem Mund	Smileys & Gefühle	erstaunt Gesicht Mund offen omg schockiert unglaublich vergessen wow
😯	verdutztes Gesicht	Smileys & Gefühle	erstaunt Gesicht omg Smiley sprachlos verdutzt
😲	erstauntes Gesicht	Smileys & Gefühle	erstaunt Gesicht nee omg schockiert Smiley verwundert
😳	errötetes Gesicht mit großen Augen	Smileys & Gefühle	Augen erröten Gesicht groß peinlich rot Scham schämen Smiley überrascht verlegen Wangen
🫪	verzerrtes Gesicht	Smileys & Gefühle	Angst ängstlich aufgedunsen besorgt Panik panisch schockiert überrascht
🥺	bettelndes Gesicht	Smileys & Gefühle	anflehen Augen betteln bettelnd bitte bitten flehend Gesicht groß Kulleraugen Smiley traurig Welpenaugen
🥹	Gesicht, das Tränen zurückhält	Smileys & Gefühle	aufgebracht dankbar Freude Freudentränen gerührt Gesicht Rührung Smiley stolz Tränen weinen zurückhalten
😦	entsetztes Gesicht	Smileys & Gefühle	entsetzt Gesicht Mund offen schockiert Smiley verwundert
😧	qualvolles Gesicht	Smileys & Gefühle	arm Gesicht leidend qualvoll Smiley vergessen wow
😨	ängstliches Gesicht	Smileys & Gefühle	Angst ängstlich besorgt Gesicht
😰	besorgtes Gesicht mit Schweißtropfen	Smileys & Gefühle	Angst ängstlich Angstschweiß besorgt Gesicht Mund nervös offen Schweiß
😥	trauriges aber erleichtertes Gesicht	Smileys & Gefühle	ängstlich enttäuscht erleichtert Gesicht knapp Schweiß traurig
😢	weinendes Gesicht	Smileys & Gefühle	Gesicht Smiley Träne traurig weinen
😭	heulendes Gesicht	Smileys & Gefühle	flennen Gesicht heulen schluchzen Smiley Tränen Tränenfluss traurig weinen
😱	vor Angst schreiendes Gesicht	Smileys & Gefühle	Angst ängstlich Gesicht Munch omg Panik Schrei schreien schreiend
😖	verwirrtes Gesicht	Smileys & Gefühle	bestürzt frustriert Gesicht konfus Smiley verwirrt verzweifelt
😣	entschlossenes Gesicht	Smileys & Gefühle	ausdauernd durchhalten Fokus Gesicht Konzentration konzentrieren Kopfschmerzen
😞	enttäuschtes Gesicht	Smileys & Gefühle	enttäuscht Gesicht leider schade Smiley traurig verloren
😓	bedrücktes Gesicht mit Schweiß	Smileys & Gefühle	Angstschweiß Augen bedrückt geschlossen Gesicht Kopfschmerzen Schweiß Smiley
😩	erschöpftes Gesicht	Smileys & Gefühle	erschöpft Fehlschlag Gesicht hungrig müde nein Smiley unglücklich
😫	müdes Gesicht	Smileys & Gefühle	Gesicht müde niesen Smiley traurig
🥱	gähnendes Gesicht	Smileys & Gefühle	gähnen gähnend gelangweilt Gesicht langweilig müde öde schnarch Smiley zzz
😤	schnaubendes Gesicht	Smileys & Gefühle	erleichtert Gesicht gewonnen schnaubendes Gesicht
😡	schmollendes Gesicht	Smileys & Gefühle	Gesicht rot Rot angelaufener Smiley schmollendes Gesicht wütend
😠	verärgertes Gesicht	Smileys & Gefühle	ärgern böse Gesicht Smiley verärgert Wut wütend zornig
🤬	Gesicht mit Symbolen über dem Mund	Smileys & Gefühle	Ärger ärgern fluchen Gesicht Mund schimpfen Schimpfwort Smiley Symbole verdammt Wut wütend Zensur
😈	grinsendes Gesicht mit Hörnern	Smileys & Gefühle	böse Dämon Dämonin Fantasie grinsen Hörner lila Märchen Satan Smiley Teufel violett
👿	wütendes Gesicht mit Hörnern	Smileys & Gefühle	böse Dämon Dämonin Fantasie Fantasy Gesicht Hörner Kobold lila Märchen Satan Teufel Teufelchen violett wütend
💀	Totenkopf	Smileys & Gefühle	Gesicht Knochen Märchen Schädel Tod tot Totenkopf yolo
☠️	Totenkopf mit gekreuzten Knochen	Smileys & Gefühle	gekreuzt Gesicht Knochen Piratenflagge Schädel Tod tot Totenkopf
💩	Kothaufen	Smileys & Gefühle	Kot Kothaufen Mist
🤡	Clown-Gesicht	Smileys & Gefühle	Clown Clown-Gesicht Gesicht
👹	Ungeheuer	Smileys & Gefühle	Gesicht gruselig Japan japanisch Märchen Maske Monster Oger Ungeheuer
👺	Kobold	Smileys & Gefühle	gemein Gesicht Japan japanisch Kobold Märchen Maske Monster Tengu Ungeheuer wütend
👻	Gespenst	Smileys & Gefühle	buh Fantasy Geist Gesicht Gespenst gruselig Halloween Märchen Spuk Zunge
👽	Außerirdischer	Smileys & Gefühle	Alien All außerirdisch Außerirdische Außerirdischer Fantasy Gesicht Märchen Monster UFO Weltraum Wesen
👾	Computerspiel-Monster	Smileys & Gefühle	Computerspiel-Monster Gesicht Monster UFO
🤖	Roboter	Smileys & Gefühle	Gesicht Monster Roboter Robotergesicht Roboterkopf
😺	grinsende Katze	Smileys & Gefühle	Gesicht grinsen Katze Katzengesicht lachen lol lustig Mund offen Smiley Tier
😸	grinsende Katze mit lachenden Augen	Smileys & Gefühle	Augen Gesicht grinsen Katze Katzengesicht lachen Smiley Tier
😹	Katze mit Freudentränen	Smileys & Gefühle	Freude Freudentränen Gesicht Katze Katzengesicht lachen Smiley Tier Tränen
😻	lachende Katze mit Herzen als Augen	Smileys & Gefühle	Augen Gesicht Herzaugen Herzen Katze Katzengesicht lächeln lachen Liebe Smiley Tier verliebt
😼	verwegen lächelnde Katze	Smileys & Gefühle	Gesicht grinsen ironisch Katze Katzengesicht lächeln lachen Smiley Tier verwegen
😽	küssende Katze	Smileys & Gefühle	Augen geschlossen Gesicht Katze Katzengesicht Kuss Küsschen Küsse küssen rot Smiley Tier Wangen
🙀	erschöpfte Katze	Smileys & Gefühle	Angst erschöpft Gesicht Katze Katzengesicht Panik Schock schockiert Schrei schreien Smiley Tier überrascht
😿	weinende Katze	Smileys & Gefühle	Gesicht Katze Katzengesicht Smiley Tier Träne traurig weinen
😾	schmollende Katze	Smileys & Gefühle	Gesicht Katze Katzengesicht schmollen Schmollmund Smiley Tier verärgert
🙈	sich die Augen zuhaltendes Affengesicht	Smileys & Gefühle	Affe Affengesicht Augen böse Geheimnis gemein Geste nein omg sehen Tier verboten vergessen verstecken zuhalten
🙉	sich die Ohren zuhaltendes Affengesicht	Smileys & Gefühle	Affe Affengesicht böse Geheimnis gemein Geste hören nein Ohren Tier verboten zuhalten zuhören
🙊	sich den Mund zuhaltendes Affengesicht	Smileys & Gefühle	Affe Affengesicht böse Geheimnis gemein Geste Hand heimlich leise Mund nein sagen sprechen still Tier ups verboten zuhalten
💌	Liebesbrief	Smileys & Gefühle	Brief Herz Liebe Liebesbrief Post Siegel
💘	Herz mit Pfeil	Smileys & Gefühle	Herz Herz mit Pfeil Liebe Pfeil
💝	Herz mit Schleife	Smileys & Gefühle	Herz Hochzeitstag Jahrestag Küsschen Küsse Liebe Schleife Valentinstag xoxo
💖	funkelndes Herz	Smileys & Gefühle	Aufregung funkeln Gefühl glitzern Herz Liebe Morgen Nacht rosa xoxo
💗	wachsendes Herz	Smileys & Gefühle	Aufregung Gefühl Herz Herzschlag Küsschen Küsse Liebe nervös Nervosität Puls wachsen xoxo
💓	schlagendes Herz	Smileys & Gefühle	Gefühl Herz Herzschlag Liebe Puls pulsieren schlagen
💞	kreisende Herzen	Smileys & Gefühle	Emotion Gefühl Herz Herzen Hochzeitstag Jahrestag kreisen Liebe süß
💕	zwei Herzen	Smileys & Gefühle	Date Gefühl Herz Herzen Hochzeitstag Jahrestag Küsschen Küsse Liebe Rendezvous xoxo zwei
💟	Herzdekoration	Smileys & Gefühle	Deko Emotion Gefühl Herz Herzdekoration Liebe lila violett weiß
❣️	Herz als Ausrufezeichen	Smileys & Gefühle	Ausrufezeichen Herz Herz als Ausrufezeichen Satzzeichen
💔	gebrochenes Herz	Smileys & Gefühle	allein gebrochen Gefühl Herz Herzschmerz Liebeskummer Schmerz traurig Trennung zerbrochen
❤️‍🔥	Herz in Flammen	Smileys & Gefühle	brennendes Herz Herz in Flammen Leidenschaft Liebe
❤️‍🩹	Herz mit Verband	Smileys & Gefühle	Besserung genesen Herz mit Verband
❤️	rotes Herz	Smileys & Gefühle	Herz rotes Herz
🩷	pinkes Herz	Smileys & Gefühle	gefallen gefällt Gefühl Herz Liebe mag mögen niedlich pink rosa süß verliebt
🧡	oranges Herz	Smileys & Gefühle	Herz Liebe orange
💛	gelbes Herz	Smileys & Gefühle	Gefühl gelb Herz herzlich Liebe
💚	grünes Herz	Smileys & Gefühle	Gefühl grün Herz Liebe romantisch
💙	blaues Herz	Smileys & Gefühle	blau Gefühl Herz Liebe romantisch
🩵	hellblaues Herz	Smileys & Gefühle	aquamarin Emotion gefallen gefällt Gefühl hdl hellblau Herz Liebe mag mögen niedlich süß türkis zyan
💜	lila Herz	Smileys & Gefühle	beste Gefühl hdl Herz Liebe lila lilafarben violett
🤎	braunes Herz	Smileys & Gefühle	braun braunes Herz Herz
🖤	schwarzes Herz	Smileys & Gefühle	böse Herz schwarz schwarzes Herz
🩶	graues Herz	Smileys & Gefühle	Emotion grau graues Herz hdl Herz Liebe schieferfarben silber silberfarben
🤍	weißes Herz	Smileys & Gefühle	Herz weiß weißes Herz
💋	Kussabdruck	Smileys & Gefühle	Gefühl Knutsch Kuss Kussabdruck küssen Liebe Lippen Lippenstift romantisch sexy
💯	100 Punkte	Smileys & Gefühle	100 100 Punkte Punktestand volle Punktzahl
💢	Ärger	Smileys & Gefühle	Ärger Comic Wut
🫯	Kampfwolke	Smileys & Gefühle	Handgemenge Kampf Krawall Prügelei Rauferei Schlägerei Streit Wortgefecht
💥	Zusammenstoß	Smileys & Gefühle	Bombe Boom Comic explodieren Explosion kollidieren Kollision Zusammenstoß zusammenstoßen
💫	schwindlig	Smileys & Gefühle	benommen Benommenheit Comic Komet schwindlig Stern Sterne Sternschnuppe
💦	Schweißtropfen	Smileys & Gefühle	Comic feucht nass Schweiß Schweißtropfen schwitzen trainieren Training Tropfen Wasser
💨	Staubwolke	Smileys & Gefühle	Comic rennen Staubwolke weglaufen
🕳️	Loch	Smileys & Gefühle	Loch schwarz
💬	Sprechblase mit drei Punkten	Smileys & Gefühle	Comic Dialog Gespräch Sprechblase Sprechblase mit drei Punkten Unterhaltung
👁️‍🗨️	Auge in Sprechblase	Smileys & Gefühle	Auge Dialog reden Sprechblase sprechen Zeuge
🗨️	Sprechblase links	Smileys & Gefühle	Dialog reden Sprechblase links sprechen Unterhaltung
🗯️	Sprechblase für wütende Aussage rechts	Smileys & Gefühle	Sprechblase Sprechblase für wütende Aussage rechts wütend
💭	Gedankenblase	Smileys & Gefühle	Comic Gedankenblase Nachdenken
💤	Schlafen	Smileys & Gefühle	Buchstaben Comic gähn langweilig müde Nickerchen öde Schlaf Schlafen Schnarchen ZZZ
👋	winkende Hand	Menschen & Körper	auf Wiedersehen bis später ciao guten Tag hallo Hand hey hi tschüs tschüss winken
👋🏻	winkende Hand: helle Hautfarbe	Menschen & Körper	
👋🏼	winkende Hand: mittelhelle Hautfarbe	Menschen & Körper	
👋🏽	winkende Hand: mittlere Hautfarbe	Menschen & Körper	
👋🏾	winkende Hand: mitteldunkle Hautfarbe	Menschen & Körper	
👋🏿	winkende Hand: dunkle Hautfarbe	Menschen & Körper	
🤚	erhobene Hand von hinten	Menschen & Körper	erhoben erhobene Hand von hinten erhobener Handrücken Hand
🤚🏻	erhobene Hand von hinten: helle Hautfarbe	Menschen & Körper	
🤚🏼	erhobene Hand von hinten: mittelhelle Hautfarbe	Menschen & Körper	
🤚🏽	erhobene Hand von hinten: mittlere Hautfarbe	Menschen & Körper	
🤚🏾	erhobene Hand von hinten: mitteldunkle Hautfarbe	Menschen & Körper	
🤚🏿	erhobene Hand von hinten: dunkle Hautfarbe	Menschen & Körper	
🖐️	Hand mit gespreizten Fingern	Menschen & Körper	5 Finger fünf gespreizt Hand Hand mit gespreizten Fingern
🖐🏻	Hand mit gespreizten Fingern: helle Hautfarbe	Menschen & Körper	
🖐🏼	Hand mit gespreizten Fingern: mittelhelle Hautfarbe	Menschen & Körper	
🖐🏽	Hand mit gespreizten Fingern: mittlere Hautfarbe	Menschen & Körper	
🖐🏾	Hand mit gespreizten Fingern: mitteldunkle Hautfarbe	Menschen & Körper	
🖐🏿	Hand mit gespreizten Fingern: dunkle Hautfarbe	Menschen & Körper	
✋	erhobene Hand	Menschen & Körper	5 erhoben halt Hand Handfläche high five schlag ein Stopp warte
✋🏻	erhobene Hand: helle Hautfarbe	Menschen & Körper	
✋🏼	erhobene Hand: mittelhelle Hautfarbe	Menschen & Körper	
✋🏽	erhobene Hand: mittlere Hautfarbe	Menschen & Körper	
✋🏾	erhobene Hand: mitteldunkle Hautfarbe	Menschen & Körper	
✋🏿	erhobene Hand: dunkle Hautfarbe	Menschen & Körper	
🖖	vulkanischer Gruß	Menschen & Körper	Finger Gruß grüßen Hand Hände spreizen
🖖🏻	vulkanischer Gruß: helle Hautfarbe	Menschen & Körper	
🖖🏼	vulkanischer Gruß: mittelhelle Hautfarbe	Menschen & Körper	
🖖🏽	vulkanischer Gruß: mittlere Hautfarbe	Menschen & Körper	
🖖🏾	vulkanischer Gruß: mitteldunkle Hautfarbe	Menschen & Körper	
🖖🏿	vulkanischer Gruß: dunkle Hautfarbe	Menschen & Körper	
🫱	nach rechts weisende Hand	Menschen & Körper	ausgestreckt ausstrecken Hand Hände Händeschütteln rechts reichen schütteln weisen
🫱🏻	nach rechts weisende Hand: helle Hautfarbe	Menschen & Körper	
🫱🏼	nach rechts weisende Hand: mittelhelle Hautfarbe	Menschen & Körper	
🫱🏽	nach rechts weisende Hand: mittlere Hautfarbe	Menschen & Körper	
🫱🏾	nach rechts weisende Hand: mitteldunkle Hautfarbe	Menschen & Körper	
🫱🏿	nach rechts weisende Hand: dunkle Hautfarbe	Menschen & Körper	
🫲	nach links weisende Hand	Menschen & Körper	ausgestreckt ausstrecken Hand Hände Händeschütteln links reichen schütteln weisen
🫲🏻	nach links weisende Hand: helle Hautfarbe	Menschen & Körper	
🫲🏼	nach links weisende Hand: mittelhelle Hautfarbe	Menschen & Körper	
🫲🏽	nach links weisende Hand: mittlere Hautfarbe	Menschen & Körper	
🫲🏾	nach links weisende Hand: mitteldunkle Hautfarbe	Menschen & Körper	
🫲🏿	nach links weisende Hand: dunkle Hautfarbe	Menschen & Körper	
🫳	Hand mit Handfläche nach unten	Menschen & Körper	abweisen fallen lassen fallenlassen Hand Handfläche Handgeste hau ab unten verscheuchen wegscheuchen wegschicken
🫳🏻	Hand mit Handfläche nach unten: helle Hautfarbe	Menschen & Körper	
🫳🏼	Hand mit Handfläche nach unten: mittelhelle Hautfarbe	Menschen & Körper	
🫳🏽	Hand mit Handfläche nach unten: mittlere Hautfarbe	Menschen & Körper	
🫳🏾	Hand mit Handfläche nach unten: mitteldunkle Hautfarbe	Menschen & Körper	
🫳🏿	Hand mit Handfläche nach unten: dunkle Hautfarbe	Menschen & Körper	
🫴	Hand mit Handfläche nach oben	Menschen & Körper	anbieten Angebot darbieten einladen entgegenstrecken Hand Handfläche Handgeste kommen locken oben reichen
🫴🏻	Hand mit Handfläche nach oben: helle Hautfarbe	Menschen & Körper	
🫴🏼	Hand mit Handfläche nach oben: mittelhelle Hautfarbe	Menschen & Körper	
🫴🏽	Hand mit Handfläche nach oben: mittlere Hautfarbe	Menschen & Körper	
🫴🏾	Hand mit Handfläche nach oben: mitteldunkle Hautfarbe	Menschen & Körper	
🫴🏿	Hand mit Handfläche nach oben: dunkle Hautfarbe	Menschen & Körper	
🫷	nach links schiebende Hand	Menschen & Körper	drücken Halt Hand High 5 High five links Moment nein schieben Schluss Stopp warte mal warten
🫷🏻	nach links schiebende Hand: helle Hautfarbe	Menschen & Körper	
🫷🏼	nach links schiebende Hand: mittelhelle Hautfarbe	Menschen & Körper	
🫷🏽	nach links schiebende Hand: mittlere Hautfarbe	Menschen & Körper	
🫷🏾	nach links schiebende Hand: mitteldunkle Hautfarbe	Menschen & Körper	
🫷🏿	nach links schiebende Hand: dunkle Hautfarbe	Menschen & Körper	
🫸	nach rechts schiebende Hand	Menschen & Körper	drücken Halt Hand High 5 High five Moment nein rechts schieben Schluss Stopp warte mal warten
🫸🏻	nach rechts schiebende Hand: helle Hautfarbe	Menschen & Körper	
🫸🏼	nach rechts schiebende Hand: mittelhelle Hautfarbe	Menschen & Körper	
🫸🏽	nach rechts schiebende Hand: mittlere Hautfarbe	Menschen & Körper	
🫸🏾	nach rechts schiebende Hand: mitteldunkle Hautfarbe	Menschen & Körper	
🫸🏿	nach rechts schiebende Hand: dunkle Hautfarbe	Menschen & Körper	
👌	OK-Zeichen	Menschen & Körper	exzellent Finger genial Hand in Ordnung natürlich OK OK-Zeichen perfekt super
👌🏻	OK-Zeichen: helle Hautfarbe	Menschen & Körper	
👌🏼	OK-Zeichen: mittelhelle Hautfarbe	Menschen & Körper	
👌🏽	OK-Zeichen: mittlere Hautfarbe	Menschen & Körper	
👌🏾	OK-Zeichen: mitteldunkle Hautfarbe	Menschen & Körper	
👌🏿	OK-Zeichen: dunkle Hautfarbe	Menschen & Körper	
🤌	zusammengedrückte Finger	Menschen & Körper	Bündelhand Finger Fingerspitzen gehts noch Geste Hand Handgeste italienisch was zusammengedrückt zusammengelegt
🤌🏻	zusammengedrückte Finger: helle Hautfarbe	Menschen & Körper	
🤌🏼	zusammengedrückte Finger: mittelhelle Hautfarbe	Menschen & Körper	
🤌🏽	zusammengedrückte Finger: mittlere Hautfarbe	Menschen & Körper	
🤌🏾	zusammengedrückte Finger: mitteldunkle Hautfarbe	Menschen & Körper	
🤌🏿	zusammengedrückte Finger: dunkle Hautfarbe	Menschen & Körper	
🤏	Wenig-Geste	Menschen & Körper	Betrag Finger gering Geste Hand klein Menge unbedeutend wenig Wenig-Geste winzig
🤏🏻	Wenig-Geste: helle Hautfarbe	Menschen & Körper	
🤏🏼	Wenig-Geste: mittelhelle Hautfarbe	Menschen & Körper	
🤏🏽	Wenig-Geste: mittlere Hautfarbe	Menschen & Körper	
🤏🏾	Wenig-Geste: mitteldunkle Hautfarbe	Menschen & Körper	
🤏🏿	Wenig-Geste: dunkle Hautfarbe	Menschen & Körper	
✌️	Victory-Geste	Menschen & Körper	Sieg V Victory Victory-Geste
✌🏻	Victory-Geste: helle Hautfarbe	Menschen & Körper	
✌🏼	Victory-Geste: mittelhelle Hautfarbe	Menschen & Körper	
✌🏽	Victory-Geste: mittlere Hautfarbe	Menschen & Körper	
✌🏾	Victory-Geste: mitteldunkle Hautfarbe	Menschen & Körper	
✌🏿	Victory-Geste: dunkle Hautfarbe	Menschen & Körper	
🤞	Hand mit gekreuzten Fingern	Menschen & Körper	Finger gekreuzt Hand Hand mit gekreuzten Fingern
🤞🏻	Hand mit gekreuzten Fingern: helle Hautfarbe	Menschen & Körper	
🤞🏼	Hand mit gekreuzten Fingern: mittelhelle Hautfarbe	Menschen & Körper	
🤞🏽	Hand mit gekreuzten Fingern: mittlere Hautfarbe	Menschen & Körper	
🤞🏾	Hand mit gekreuzten Fingern: mitteldunkle Hautfarbe	Menschen & Körper	
🤞🏿	Hand mit gekreuzten Fingern: dunkle Hautfarbe	Menschen & Körper	
🫰	Hand mit gekreuztem Zeigefinger und Daumen	Menschen & Körper	Daumen Finger Fingerherz gekreuzt Geld Hand Handgeste Kosten teuer Zeigefinger
🫰🏻	Hand mit gekreuztem Zeigefinger und Daumen: helle Hautfarbe	Menschen & Körper	
🫰🏼	Hand mit gekreuztem Zeigefinger und Daumen: mittelhelle Hautfarbe	Menschen & Körper	
🫰🏽	Hand mit gekreuztem Zeigefinger und Daumen: mittlere Hautfarbe	Menschen & Körper	
🫰🏾	Hand mit gekreuztem Zeigefinger und Daumen: mitteldunkle Hautfarbe	Menschen & Körper	
🫰🏿	Hand mit gekreuztem Zeigefinger und Daumen: dunkle Hautfarbe	Menschen & Körper	
🤟	Ich-liebe-dich-Geste	Menschen & Körper	drei Finger Geste Hand hdl Ich-liebe-dich-Geste Liebe
🤟🏻	Ich-liebe-dich-Geste: helle Hautfarbe	Menschen & Körper	
🤟🏼	Ich-liebe-dich-Geste: mittelhelle Hautfarbe	Menschen & Körper	
🤟🏽	Ich-liebe-dich-Geste: mittlere Hautfarbe	Menschen & Körper	
🤟🏾	Ich-liebe-dich-Geste: mitteldunkle Hautfarbe	Menschen & Körper	
🤟🏿	Ich-liebe-dich-Geste: dunkle Hautfarbe	Menschen & Körper	
🤘	Teufelsgruß	Menschen & Körper	corna Finger Hand Heavy Hörner Mano cornuta Metal Metalhand Pommesgabel Rock Teufel Teufelsgruß yeah
🤘🏻	Teufelsgruß: helle Hautfarbe	Menschen & Körper	
🤘🏼	Teufelsgruß: mittelhelle Hautfarbe	Menschen & Körper	
🤘🏽	Teufelsgruß: mittlere Hautfarbe	Menschen & Körper	
🤘🏾	Teufelsgruß: mitteldunkle Hautfarbe	Menschen & Körper	
🤘🏿	Teufelsgruß: dunkle Hautfarbe	Menschen & Körper	
🤙	Ruf-mich-an-Handzeichen	Menschen & Körper	Anruf anrufen Hand ruf Ruf-mich-an-Handzeichen Shaka
🤙🏻	Ruf-mich-an-Handzeichen: helle Hautfarbe	Menschen & Körper	
🤙🏼	Ruf-mich-an-Handzeichen: mittelhelle Hautfarbe	Menschen & Körper	
🤙🏽	Ruf-mich-an-Handzeichen: mittlere Hautfarbe	Menschen & Körper	
🤙🏾	Ruf-mich-an-Handzeichen: mitteldunkle Hautfarbe	Menschen & Körper	
🤙🏿	Ruf-mich-an-Handzeichen: dunkle Hautfarbe	Menschen & Körper	
👈	nach links weisender Zeigefinger	Menschen & Körper	Finger Handrückseite links weisen Zeigefinger zeigen
👈🏻	nach links weisender Zeigefinger: helle Hautfarbe	Menschen & Körper	
👈🏼	nach links weisender Zeigefinger: mittelhelle Hautfarbe	Menschen & Körper	
👈🏽	nach links weisender Zeigefinger: mittlere Hautfarbe	Menschen & Körper	
👈🏾	nach links weisender Zeigefinger: mitteldunkle Hautfarbe	Menschen & Körper	
👈🏿	nach links weisender Zeigefinger: dunkle Hautfarbe	Menschen & Körper	
👉	nach rechts weisender Zeigefinger	Menschen & Körper	Finger Handrückseite rechts weisen Zeigefinger zeigen
👉🏻	nach rechts weisender Zeigefinger: helle Hautfarbe	Menschen & Körper	
👉🏼	nach rechts weisender Zeigefinger: mittelhelle Hautfarbe	Menschen & Körper	
👉🏽	nach rechts weisender Zeigefinger: mittlere Hautfarbe	Menschen & Körper	
👉🏾	nach rechts weisender Zeigefinger: mitteldunkle Hautfarbe	Menschen & Körper	
👉🏿	nach rechts weisender Zeigefinger: dunkle Hautfarbe	Menschen & Körper	
👆	nach oben weisender Zeigefinger von hinten	Menschen & Körper	aufwärts Finger Handrücken Handrückseite hier hinauf melden oben rauf weisen Zeigefinger zeigen
👆🏻	nach oben weisender Zeigefinger von hinten: helle Hautfarbe	Menschen & Körper	
👆🏼	nach oben weisender Zeigefinger von hinten: mittelhelle Hautfarbe	Menschen & Körper	
👆🏽	nach oben weisender Zeigefinger von hinten: mittlere Hautfarbe	Menschen & Körper	
👆🏾	nach oben weisender Zeigefinger von hinten: mitteldunkle Hautfarbe	Menschen & Körper	
👆🏿	nach oben weisender Zeigefinger von hinten: dunkle Hautfarbe	Menschen & Körper	
🖕	Mittelfinger	Menschen & Körper	Finger Hand Mittelfinger
🖕🏻	Mittelfinger: helle Hautfarbe	Menschen & Körper	
🖕🏼	Mittelfinger: mittelhelle Hautfarbe	Menschen & Körper	
🖕🏽	Mittelfinger: mittlere Hautfarbe	Menschen & Körper	
🖕🏾	Mittelfinger: mitteldunkle Hautfarbe	Menschen & Körper	
🖕🏿	Mittelfinger: dunkle Hautfarbe	Menschen & Körper	
👇	nach unten weisender Zeigefinger	Menschen & Körper	abwärts Finger Handrücken Handrückseite hinab hinunter runter unten weisen Zeigefinger zeigen
👇🏻	nach unten weisender Zeigefinger: helle Hautfarbe	Menschen & Körper	
👇🏼	nach unten weisender Zeigefinger: mittelhelle Hautfarbe	Menschen & Körper	
👇🏽	nach unten weisender Zeigefinger: mittlere Hautfarbe	Menschen & Körper	
👇🏾	nach unten weisender Zeigefinger: mitteldunkle Hautfarbe	Menschen & Körper	
👇🏿	nach unten weisender Zeigefinger: dunkle Hautfarbe	Menschen & Körper	
☝️	nach oben weisender Zeigefinger von vorne	Menschen & Körper	Finger Hand Handvorderseite hier melden oben weisen Zeigefinger zeigen
☝🏻	nach oben weisender Zeigefinger von vorne: helle Hautfarbe	Menschen & Körper	
☝🏼	nach oben weisender Zeigefinger von vorne: mittelhelle Hautfarbe	Menschen & Körper	
☝🏽	nach oben weisender Zeigefinger von vorne: mittlere Hautfarbe	Menschen & Körper	
☝🏾	nach oben weisender Zeigefinger von vorne: mitteldunkle Hautfarbe	Menschen & Körper	
☝🏿	nach oben weisender Zeigefinger von vorne: dunkle Hautfarbe	Menschen & Körper	
🫵	auf Betrachter zeigender Zeigefinger	Menschen & Körper	deuten du Finger Fingerzeig Hand Handgeste Sie stupsen Zeigefinger zeigen
🫵🏻	auf Betrachter zeigender Zeigefinger: helle Hautfarbe	Menschen & Körper	
🫵🏼	auf Betrachter zeigender Zeigefinger: mittelhelle Hautfarbe	Menschen & Körper	
🫵🏽	auf Betrachter zeigender Zeigefinger: mittlere Hautfarbe	Menschen & Körper	
🫵🏾	auf Betrachter zeigender Zeigefinger: mitteldunkle Hautfarbe	Menschen & Körper	
🫵🏿	auf Betrachter zeigender Zeigefinger: dunkle Hautfarbe	Menschen & Körper	
👍	Daumen hoch	Menschen & Körper	Daumen Daumen hoch einverstanden Finger gut Hand in Ordnung jawohl klar klasse like nach oben ok super top
👍🏻	Daumen hoch: helle Hautfarbe	Menschen & Körper	
👍🏼	Daumen hoch: mittelhelle Hautfarbe	Menschen & Körper	
👍🏽	Daumen hoch: mittlere Hautfarbe	Menschen & Körper	
👍🏾	Daumen hoch: mitteldunkle Hautfarbe	Menschen & Körper	
👍🏿	Daumen hoch: dunkle Hautfarbe	Menschen & Körper	
👎	Daumen runter	Menschen & Körper	Daumen Daumen runter Hand nach unten schlecht
👎🏻	Daumen runter: helle Hautfarbe	Menschen & Körper	
👎🏼	Daumen runter: mittelhelle Hautfarbe	Menschen & Körper	
👎🏽	Daumen runter: mittlere Hautfarbe	Menschen & Körper	
👎🏾	Daumen runter: mitteldunkle Hautfarbe	Menschen & Körper	
👎🏿	Daumen runter: dunkle Hautfarbe	Menschen & Körper	
🫹	Daumen nach links	Menschen & Körper	Daumen nach links geschlossene Finger neutral zeigen
🫹🏻	Daumen nach links: helle Hautfarbe	Menschen & Körper	
🫹🏼	Daumen nach links: mittelhelle Hautfarbe	Menschen & Körper	
🫹🏽	Daumen nach links: mittlere Hautfarbe	Menschen & Körper	
🫹🏾	Daumen nach links: mitteldunkle Hautfarbe	Menschen & Körper	
🫹🏿	Daumen nach links: dunkle Hautfarbe	Menschen & Körper	
🫺	Daumen nach rechts	Menschen & Körper	Daumen nach rechts geschlossene Finger neutral zeigen
🫺🏻	Daumen nach rechts: helle Hautfarbe	Menschen & Körper	
🫺🏼	Daumen nach rechts: mittelhelle Hautfarbe	Menschen & Körper	
🫺🏽	Daumen nach rechts: mittlere Hautfarbe	Menschen & Körper	
🫺🏾	Daumen nach rechts: mitteldunkle Hautfarbe	Menschen & Körper	
🫺🏿	Daumen nach rechts: dunkle Hautfarbe	Menschen & Körper	
✊	erhobene Faust	Menschen & Körper	erhoben Faust Hand Kampf Solidarität
✊🏻	erhobene Faust: helle Hautfarbe	Menschen & Körper	
✊🏼	erhobene Faust: mittelhelle Hautfarbe	Menschen & Körper	
✊🏽	erhobene Faust: mittlere Hautfarbe	Menschen & Körper	
✊🏾	erhobene Faust: mitteldunkle Hautfarbe	Menschen & Körper	
✊🏿	erhobene Faust: dunkle Hautfarbe	Menschen & Körper	
👊	geballte Faust	Menschen & Körper	absolut Bro Faust geballt Hand korrekt zustimmen
👊🏻	geballte Faust: helle Hautfarbe	Menschen & Körper	
👊🏼	geballte Faust: mittelhelle Hautfarbe	Menschen & Körper	
👊🏽	geballte Faust: mittlere Hautfarbe	Menschen & Körper	
👊🏾	geballte Faust: mitteldunkle Hautfarbe	Menschen & Körper	
👊🏿	geballte Faust: dunkle Hautfarbe	Menschen & Körper	
🤛	Faust nach links	Menschen & Körper	Faust Hand nach links
🤛🏻	Faust nach links: helle Hautfarbe	Menschen & Körper	
🤛🏼	Faust nach links: mittelhelle Hautfarbe	Menschen & Körper	
🤛🏽	Faust nach links: mittlere Hautfarbe	Menschen & Körper	
🤛🏾	Faust nach links: mitteldunkle Hautfarbe	Menschen & Körper	
🤛🏿	Faust nach links: dunkle Hautfarbe	Menschen & Körper	
🤜	Faust nach rechts	Menschen & Körper	Faust Hand nach rechts
🤜🏻	Faust nach rechts: helle Hautfarbe	Menschen & Körper	
🤜🏼	Faust nach rechts: mittelhelle Hautfarbe	Menschen & Körper	
🤜🏽	Faust nach rechts: mittlere Hautfarbe	Menschen & Körper	
🤜🏾	Faust nach rechts: mitteldunkle Hautfarbe	Menschen & Körper	
🤜🏿	Faust nach rechts: dunkle Hautfarbe	Menschen & Körper	
👏	klatschende Hände	Menschen & Körper	applaudieren Applaus Beifall Gratulation großartig gut Hand Hände Klatschen klatschend toll
👏🏻	klatschende Hände: helle Hautfarbe	Menschen & Körper	
👏🏼	klatschende Hände: mittelhelle Hautfarbe	Menschen & Körper	
👏🏽	klatschende Hände: mittlere Hautfarbe	Menschen & Körper	
👏🏾	klatschende Hände: mitteldunkle Hautfarbe	Menschen & Körper	
👏🏿	klatschende Hände: dunkle Hautfarbe	Menschen & Körper	
🙌	zwei erhobene Handflächen	Menschen & Körper	erhoben feiern Geste Hände Handflächen hurra zwei
🙌🏻	zwei erhobene Handflächen: helle Hautfarbe	Menschen & Körper	
🙌🏼	zwei erhobene Handflächen: mittelhelle Hautfarbe	Menschen & Körper	
🙌🏽	zwei erhobene Handflächen: mittlere Hautfarbe	Menschen & Körper	
🙌🏾	zwei erhobene Handflächen: mitteldunkle Hautfarbe	Menschen & Körper	
🙌🏿	zwei erhobene Handflächen: dunkle Hautfarbe	Menschen & Körper	
🫶	Hände, die Herz bilden	Menschen & Körper	<3 Finger Geste Hände Händeherz Handgeste Handherz hdl Herz Liebe
🫶🏻	Hände, die Herz bilden: helle Hautfarbe	Menschen & Körper	
🫶🏼	Hände, die Herz bilden: mittelhelle Hautfarbe	Menschen & Körper	
🫶🏽	Hände, die Herz bilden: mittlere Hautfarbe	Menschen & Körper	
🫶🏾	Hände, die Herz bilden: mitteldunkle Hautfarbe	Menschen & Körper	
🫶🏿	Hände, die Herz bilden: dunkle Hautfarbe	Menschen & Körper	
👐	offene Hände	Menschen & Körper	Hände Jazz offen umarmen Umarmung
👐🏻	offene Hände: helle Hautfarbe	Menschen & Körper	
👐🏼	offene Hände: mittelhelle Hautfarbe	Menschen & Körper	
👐🏽	offene Hände: mittlere Hautfarbe	Menschen & Körper	
👐🏾	offene Hände: mitteldunkle Hautfarbe	Menschen & Körper	
👐🏿	offene Hände: dunkle Hautfarbe	Menschen & Körper	
🤲	Handflächen nach oben	Menschen & Körper	beten Gebet Hand Hände nach oben zusammen
🤲🏻	Handflächen nach oben: helle Hautfarbe	Menschen & Körper	
🤲🏼	Handflächen nach oben: mittelhelle Hautfarbe	Menschen & Körper	
🤲🏽	Handflächen nach oben: mittlere Hautfarbe	Menschen & Körper	
🤲🏾	Handflächen nach oben: mitteldunkle Hautfarbe	Menschen & Körper	
🤲🏿	Handflächen nach oben: dunkle Hautfarbe	Menschen & Körper	
🤝	Handschlag	Menschen & Körper	Hände Händeschütteln Handschlag Vereinbarung
🤝🏻	Handschlag: helle Hautfarbe	Menschen & Körper	
🤝🏼	Handschlag: mittelhelle Hautfarbe	Menschen & Körper	
🤝🏽	Handschlag: mittlere Hautfarbe	Menschen & Körper	
🤝🏾	Handschlag: mitteldunkle Hautfarbe	Menschen & Körper	
🤝🏿	Handschlag: dunkle Hautfarbe	Menschen & Körper	
🫱🏻‍🫲🏼	Handschlag: helle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
🫱🏻‍🫲🏽	Handschlag: helle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
🫱🏻‍🫲🏾	Handschlag: helle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
🫱🏻‍🫲🏿	Handschlag: helle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
🫱🏼‍🫲🏻	Handschlag: mittelhelle Hautfarbe, helle Hautfarbe	Menschen & Körper	
🫱🏼‍🫲🏽	Handschlag: mittelhelle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
🫱🏼‍🫲🏾	Handschlag: mittelhelle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
🫱🏼‍🫲🏿	Handschlag: mittelhelle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
🫱🏽‍🫲🏻	Handschlag: mittlere Hautfarbe, helle Hautfarbe	Menschen & Körper	
🫱🏽‍🫲🏼	Handschlag: mittlere Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
🫱🏽‍🫲🏾	Handschlag: mittlere Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
🫱🏽‍🫲🏿	Handschlag: mittlere Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
🫱🏾‍🫲🏻	Handschlag: mitteldunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
🫱🏾‍🫲🏼	Handschlag: mitteldunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
🫱🏾‍🫲🏽	Handschlag: mitteldunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
🫱🏾‍🫲🏿	Handschlag: mitteldunkle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
🫱🏿‍🫲🏻	Handschlag: dunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
🫱🏿‍🫲🏼	Handschlag: dunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
🫱🏿‍🫲🏽	Handschlag: dunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
🫱🏿‍🫲🏾	Handschlag: dunkle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
🙏	zusammengelegte Handflächen	Menschen & Körper	beten betend bitten danke danken Gebet gefaltet grüßen Handflächen zusammengelegt
🙏🏻	zusammengelegte Handflächen: helle Hautfarbe	Menschen & Körper	
🙏🏼	zusammengelegte Handflächen: mittelhelle Hautfarbe	Menschen & Körper	
🙏🏽	zusammengelegte Handflächen: mittlere Hautfarbe	Menschen & Körper	
🙏🏾	zusammengelegte Handflächen: mitteldunkle Hautfarbe	Menschen & Körper	
🙏🏿	zusammengelegte Handflächen: dunkle Hautfarbe	Menschen & Körper	
✍️	schreibende Hand	Menschen & Körper	Hand schreiben schreibend Stift
✍🏻	schreibende Hand: helle Hautfarbe	Menschen & Körper	
✍🏼	schreibende Hand: mittelhelle Hautfarbe	Menschen & Körper	
✍🏽	schreibende Hand: mittlere Hautfarbe	Menschen & Körper	
✍🏾	schreibende Hand: mitteldunkle Hautfarbe	Menschen & Körper	
✍🏿	schreibende Hand: dunkle Hautfarbe	Menschen & Körper	
💅	Nagellack	Menschen & Körper	Kosmetik Maniküre Nagel Nagellack Nagelpflege
💅🏻	Nagellack: helle Hautfarbe	Menschen & Körper	
💅🏼	Nagellack: mittelhelle Hautfarbe	Menschen & Körper	
💅🏽	Nagellack: mittlere Hautfarbe	Menschen & Körper	
💅🏾	Nagellack: mitteldunkle Hautfarbe	Menschen & Körper	
💅🏿	Nagellack: dunkle Hautfarbe	Menschen & Körper	
🤳	Selfie	Menschen & Körper	Selfie Smartphone
🤳🏻	Selfie: helle Hautfarbe	Menschen & Körper	
🤳🏼	Selfie: mittelhelle Hautfarbe	Menschen & Körper	
🤳🏽	Selfie: mittlere Hautfarbe	Menschen & Körper	
🤳🏾	Selfie: mitteldunkle Hautfarbe	Menschen & Körper	
🤳🏿	Selfie: dunkle Hautfarbe	Menschen & Körper	
💪	angespannter Bizeps	Menschen & Körper	Arm Bizeps Bodybuilder Bro Fitnessstudio Gewichtheben Muckies Muskeln stark Training
💪🏻	angespannter Bizeps: helle Hautfarbe	Menschen & Körper	
💪🏼	angespannter Bizeps: mittelhelle Hautfarbe	Menschen & Körper	
💪🏽	angespannter Bizeps: mittlere Hautfarbe	Menschen & Körper	
💪🏾	angespannter Bizeps: mitteldunkle Hautfarbe	Menschen & Körper	
💪🏿	angespannter Bizeps: dunkle Hautfarbe	Menschen & Körper	
🦾	Armprothese	Menschen & Körper	Arm Armprothese Barrierefreiheit Prothese
🦿	Beinprothese	Menschen & Körper	Barrierefreiheit Bein Beinprothese Prothese
🦵	Bein	Menschen & Körper	Bein Extremität Fuß gebeugtes Knie Gliedmaße Knie Körperglied Körperteil Treten Tritt
🦵🏻	Bein: helle Hautfarbe	Menschen & Körper	
🦵🏼	Bein: mittelhelle Hautfarbe	Menschen & Körper	
🦵🏽	Bein: mittlere Hautfarbe	Menschen & Körper	
🦵🏾	Bein: mitteldunkle Hautfarbe	Menschen & Körper	
🦵🏿	Bein: dunkle Hautfarbe	Menschen & Körper	
🦶	Fuß	Menschen & Körper	Fuß Füße Kick Knöchel Körperteil stampfen treten Tritt
🦶🏻	Fuß: helle Hautfarbe	Menschen & Körper	
🦶🏼	Fuß: mittelhelle Hautfarbe	Menschen & Körper	
🦶🏽	Fuß: mittlere Hautfarbe	Menschen & Körper	
🦶🏾	Fuß: mitteldunkle Hautfarbe	Menschen & Körper	
🦶🏿	Fuß: dunkle Hautfarbe	Menschen & Körper	
👂	Ohr	Menschen & Körper	hören Körperteil Ohr
👂🏻	Ohr: helle Hautfarbe	Menschen & Körper	
👂🏼	Ohr: mittelhelle Hautfarbe	Menschen & Körper	
👂🏽	Ohr: mittlere Hautfarbe	Menschen & Körper	
👂🏾	Ohr: mitteldunkle Hautfarbe	Menschen & Körper	
👂🏿	Ohr: dunkle Hautfarbe	Menschen & Körper	
🦻	Ohr mit Hörgerät	Menschen & Körper	Barrierefreiheit gehörlos Hilfsgerät Hörgerät Hörhilfe Ohr schwerhörig taub
🦻🏻	Ohr mit Hörgerät: helle Hautfarbe	Menschen & Körper	
🦻🏼	Ohr mit Hörgerät: mittelhelle Hautfarbe	Menschen & Körper	
🦻🏽	Ohr mit Hörgerät: mittlere Hautfarbe	Menschen & Körper	
🦻🏾	Ohr mit Hörgerät: mitteldunkle Hautfarbe	Menschen & Körper	
🦻🏿	Ohr mit Hörgerät: dunkle Hautfarbe	Menschen & Körper	
👃	Nase	Menschen & Körper	Körperteil Nase riechen
👃🏻	Nase: helle Hautfarbe	Menschen & Körper	
👃🏼	Nase: mittelhelle Hautfarbe	Menschen & Körper	
👃🏽	Nase: mittlere Hautfarbe	Menschen & Körper	
👃🏾	Nase: mitteldunkle Hautfarbe	Menschen & Körper	
👃🏿	Nase: dunkle Hautfarbe	Menschen & Körper	
🧠	Gehirn	Menschen & Körper	Gehirn Hirn intelligent Intelligenz klug schlau
🫀	Herz (Organ)	Menschen & Körper	Anatomie Herz Herzschlag Körper Körperteil Mensch Organ Puls schlagen
🫁	Lunge	Menschen & Körper	Atem atmen ausatmen einatmen Körper Körperteil Lunge Lungenflügel Mensch Organ
🦷	Zahn	Menschen & Körper	perlweiß weiß Zahn Zahnarzt Zahnärztin Zähne
🦴	Knochen	Menschen & Körper	Hund Hundeknochen Kauknochen Knochen Skelett
👀	Augen	Menschen & Körper	Auge Augen Gesicht gucken schauen sehen
👁️	Auge	Menschen & Körper	Auge Blick Körper Körperteil schauen sehen
👅	Zunge	Menschen & Körper	ätsch hmm Körperteil lecken lecker mmh Zunge
👄	Mund	Menschen & Körper	Körperteil Kuss Lippen Lippenstift Mund
🫦	auf Lippe beißen	Menschen & Körper	Angst ängstlich beißen besorgt flirten flirtend Kuss Lippenstift Mund nervös sexy unbehaglich Zähne
👶	Baby	Menschen & Körper	Baby Gesicht jung Kind Kleinkind Locke
👶🏻	Baby: helle Hautfarbe	Menschen & Körper	
👶🏼	Baby: mittelhelle Hautfarbe	Menschen & Körper	
👶🏽	Baby: mittlere Hautfarbe	Menschen & Körper	
👶🏾	Baby: mitteldunkle Hautfarbe	Menschen & Körper	
👶🏿	Baby: dunkle Hautfarbe	Menschen & Körper	
🧒	Kind	Menschen & Körper	Enkelkind jung jünger Kind munter strahlend
🧒🏻	Kind: helle Hautfarbe	Menschen & Körper	
🧒🏼	Kind: mittelhelle Hautfarbe	Menschen & Körper	
🧒🏽	Kind: mittlere Hautfarbe	Menschen & Körper	
🧒🏾	Kind: mitteldunkle Hautfarbe	Menschen & Körper	
🧒🏿	Kind: dunkle Hautfarbe	Menschen & Körper	
👦	Junge	Menschen & Körper	Enkelsohn Gesicht jung Junge jünger Kind munter Sohn strahlend
👦🏻	Junge: helle Hautfarbe	Menschen & Körper	
👦🏼	Junge: mittelhelle Hautfarbe	Menschen & Körper	
👦🏽	Junge: mittlere Hautfarbe	Menschen & Körper	
👦🏾	Junge: mitteldunkle Hautfarbe	Menschen & Körper	
👦🏿	Junge: dunkle Hautfarbe	Menschen & Körper	
👧	Mädchen	Menschen & Körper	Enkeltochter Gesicht jung jünger Kind Mädchen munter strahlend Tochter
👧🏻	Mädchen: helle Hautfarbe	Menschen & Körper	
👧🏼	Mädchen: mittelhelle Hautfarbe	Menschen & Körper	
👧🏽	Mädchen: mittlere Hautfarbe	Menschen & Körper	
👧🏾	Mädchen: mitteldunkle Hautfarbe	Menschen & Körper	
👧🏿	Mädchen: dunkle Hautfarbe	Menschen & Körper	
🧑	Person	Menschen & Körper	erwachsen erwachsene Person Mensch Person
🧑🏻	Person: helle Hautfarbe	Menschen & Körper	
🧑🏼	Person: mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽	Person: mittlere Hautfarbe	Menschen & Körper	
🧑🏾	Person: mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿	Person: dunkle Hautfarbe	Menschen & Körper	
👱	Person: blondes Haar	Menschen & Körper	blond blondhaarig Gesicht Mensch Person
👱🏻	Person: helle Hautfarbe, blondes Haar	Menschen & Körper	
👱🏼	Person: mittelhelle Hautfarbe, blondes Haar	Menschen & Körper	
👱🏽	Person: mittlere Hautfarbe, blondes Haar	Menschen & Körper	
👱🏾	Person: mitteldunkle Hautfarbe, blondes Haar	Menschen & Körper	
👱🏿	Person: dunkle Hautfarbe, blondes Haar	Menschen & Körper	
👨	Mann	Menschen & Körper	erwachsen Gesicht Mann
👨🏻	Mann: helle Hautfarbe	Menschen & Körper	
👨🏼	Mann: mittelhelle Hautfarbe	Menschen & Körper	
👨🏽	Mann: mittlere Hautfarbe	Menschen & Körper	
👨🏾	Mann: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿	Mann: dunkle Hautfarbe	Menschen & Körper	
🧔	Person: Bart	Menschen & Körper	Bart bärtig Person Schnurrbart
🧔🏻	Person: helle Hautfarbe, Bart	Menschen & Körper	
🧔🏼	Person: mittelhelle Hautfarbe, Bart	Menschen & Körper	
🧔🏽	Person: mittlere Hautfarbe, Bart	Menschen & Körper	
🧔🏾	Person: mitteldunkle Hautfarbe, Bart	Menschen & Körper	
🧔🏿	Person: dunkle Hautfarbe, Bart	Menschen & Körper	
🧔‍♂️	Mann: Bart	Menschen & Körper	Bart Mann Mann mit Bart Mann: Bart
🧔🏻‍♂️	Mann: helle Hautfarbe, Bart	Menschen & Körper	
🧔🏼‍♂️	Mann: mittelhelle Hautfarbe, Bart	Menschen & Körper	
🧔🏽‍♂️	Mann: mittlere Hautfarbe, Bart	Menschen & Körper	
🧔🏾‍♂️	Mann: mitteldunkle Hautfarbe, Bart	Menschen & Körper	
🧔🏿‍♂️	Mann: dunkle Hautfarbe, Bart	Menschen & Körper	
🧔‍♀️	Frau: Bart	Menschen & Körper	Bart Frau Frau mit Bart Frau: Bart
🧔🏻‍♀️	Frau: helle Hautfarbe, Bart	Menschen & Körper	
🧔🏼‍♀️	Frau: mittelhelle Hautfarbe, Bart	Menschen & Körper	
🧔🏽‍♀️	Frau: mittlere Hautfarbe, Bart	Menschen & Körper	
🧔🏾‍♀️	Frau: mitteldunkle Hautfarbe, Bart	Menschen & Körper	
🧔🏿‍♀️	Frau: dunkle Hautfarbe, Bart	Menschen & Körper	
👨‍🦰	Mann: rotes Haar	Menschen & Körper	erwachsen Gesicht Mann rotes Haar
👨🏻‍🦰	Mann: helle Hautfarbe, rotes Haar	Menschen & Körper	
👨🏼‍🦰	Mann: mittelhelle Hautfarbe, rotes Haar	Menschen & Körper	
👨🏽‍🦰	Mann: mittlere Hautfarbe, rotes Haar	Menschen & Körper	
👨🏾‍🦰	Mann: mitteldunkle Hautfarbe, rotes Haar	Menschen & Körper	
👨🏿‍🦰	Mann: dunkle Hautfarbe, rotes Haar	Menschen & Körper	
👨‍🦱	Mann: lockiges Haar	Menschen & Körper	erwachsen Gesicht lockiges Haar Mann
👨🏻‍🦱	Mann: helle Hautfarbe, lockiges Haar	Menschen & Körper	
👨🏼‍🦱	Mann: mittelhelle Hautfarbe, lockiges Haar	Menschen & Körper	
👨🏽‍🦱	Mann: mittlere Hautfarbe, lockiges Haar	Menschen & Körper	
👨🏾‍🦱	Mann: mitteldunkle Hautfarbe, lockiges Haar	Menschen & Körper	
👨🏿‍🦱	Mann: dunkle Hautfarbe, lockiges Haar	Menschen & Körper	
👨‍🦳	Mann: weißes Haar	Menschen & Körper	erwachsen Gesicht Mann weißes Haar
👨🏻‍🦳	Mann: helle Hautfarbe, weißes Haar	Menschen & Körper	
👨🏼‍🦳	Mann: mittelhelle Hautfarbe, weißes Haar	Menschen & Körper	
👨🏽‍🦳	Mann: mittlere Hautfarbe, weißes Haar	Menschen & Körper	
👨🏾‍🦳	Mann: mitteldunkle Hautfarbe, weißes Haar	Menschen & Körper	
👨🏿‍🦳	Mann: dunkle Hautfarbe, weißes Haar	Menschen & Körper	
👨‍🦲	Mann: Glatze	Menschen & Körper	erwachsen Gesicht Glatze Mann
👨🏻‍🦲	Mann: helle Hautfarbe, Glatze	Menschen & Körper	
👨🏼‍🦲	Mann: mittelhelle Hautfarbe, Glatze	Menschen & Körper	
👨🏽‍🦲	Mann: mittlere Hautfarbe, Glatze	Menschen & Körper	
👨🏾‍🦲	Mann: mitteldunkle Hautfarbe, Glatze	Menschen & Körper	
👨🏿‍🦲	Mann: dunkle Hautfarbe, Glatze	Menschen & Körper	
👩	Frau	Menschen & Körper	erwachsen Frau Gesicht
👩🏻	Frau: helle Hautfarbe	Menschen & Körper	
👩🏼	Frau: mittelhelle Hautfarbe	Menschen & Körper	
👩🏽	Frau: mittlere Hautfarbe	Menschen & Körper	
👩🏾	Frau: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿	Frau: dunkle Hautfarbe	Menschen & Körper	
👩‍🦰	Frau: rotes Haar	Menschen & Körper	erwachsen Frau Gesicht rotes Haar
👩🏻‍🦰	Frau: helle Hautfarbe, rotes Haar	Menschen & Körper	
👩🏼‍🦰	Frau: mittelhelle Hautfarbe, rotes Haar	Menschen & Körper	
👩🏽‍🦰	Frau: mittlere Hautfarbe, rotes Haar	Menschen & Körper	
👩🏾‍🦰	Frau: mitteldunkle Hautfarbe, rotes Haar	Menschen & Körper	
👩🏿‍🦰	Frau: dunkle Hautfarbe, rotes Haar	Menschen & Körper	
🧑‍🦰	Person: rotes Haar	Menschen & Körper	erwachsen erwachsene Person Mensch Person rotes Haar
🧑🏻‍🦰	Person: helle Hautfarbe, rotes Haar	Menschen & Körper	
🧑🏼‍🦰	Person: mittelhelle Hautfarbe, rotes Haar	Menschen & Körper	
🧑🏽‍🦰	Person: mittlere Hautfarbe, rotes Haar	Menschen & Körper	
🧑🏾‍🦰	Person: mitteldunkle Hautfarbe, rotes Haar	Menschen & Körper	
🧑🏿‍🦰	Person: dunkle Hautfarbe, rotes Haar	Menschen & Körper	
👩‍🦱	Frau: lockiges Haar	Menschen & Körper	erwachsen Frau Gesicht lockiges Haar
👩🏻‍🦱	Frau: helle Hautfarbe, lockiges Haar	Menschen & Körper	
👩🏼‍🦱	Frau: mittelhelle Hautfarbe, lockiges Haar	Menschen & Körper	
👩🏽‍🦱	Frau: mittlere Hautfarbe, lockiges Haar	Menschen & Körper	
👩🏾‍🦱	Frau: mitteldunkle Hautfarbe, lockiges Haar	Menschen & Körper	
👩🏿‍🦱	Frau: dunkle Hautfarbe, lockiges Haar	Menschen & Körper	
🧑‍🦱	Person: lockiges Haar	Menschen & Körper	erwachsen erwachsene Person lockiges Haar Mensch Person
🧑🏻‍🦱	Person: helle Hautfarbe, lockiges Haar	Menschen & Körper	
🧑🏼‍🦱	Person: mittelhelle Hautfarbe, lockiges Haar	Menschen & Körper	
🧑🏽‍🦱	Person: mittlere Hautfarbe, lockiges Haar	Menschen & Körper	
🧑🏾‍🦱	Person: mitteldunkle Hautfarbe, lockiges Haar	Menschen & Körper	
🧑🏿‍🦱	Person: dunkle Hautfarbe, lockiges Haar	Menschen & Körper	
👩‍🦳	Frau: weißes Haar	Menschen & Körper	erwachsen Frau Gesicht weißes Haar
👩🏻‍🦳	Frau: helle Hautfarbe, weißes Haar	Menschen & Körper	
👩🏼‍🦳	Frau: mittelhelle Hautfarbe, weißes Haar	Menschen & Körper	
👩🏽‍🦳	Frau: mittlere Hautfarbe, weißes Haar	Menschen & Körper	
👩🏾‍🦳	Frau: mitteldunkle Hautfarbe, weißes Haar	Menschen & Körper	
👩🏿‍🦳	Frau: dunkle Hautfarbe, weißes Haar	Menschen & Körper	
🧑‍🦳	Person: weißes Haar	Menschen & Körper	erwachsen erwachsene Person Mensch Person weißes Haar
🧑🏻‍🦳	Person: helle Hautfarbe, weißes Haar	Menschen & Körper	
🧑🏼‍🦳	Person: mittelhelle Hautfarbe, weißes Haar	Menschen & Körper	
🧑🏽‍🦳	Person: mittlere Hautfarbe, weißes Haar	Menschen & Körper	
🧑🏾‍🦳	Person: mitteldunkle Hautfarbe, weißes Haar	Menschen & Körper	
🧑🏿‍🦳	Person: dunkle Hautfarbe, weißes Haar	Menschen & Körper	
👩‍🦲	Frau: Glatze	Menschen & Körper	erwachsen Frau Gesicht Glatze
👩🏻‍🦲	Frau: helle Hautfarbe, Glatze	Menschen & Körper	
👩🏼‍🦲	Frau: mittelhelle Hautfarbe, Glatze	Menschen & Körper	
👩🏽‍🦲	Frau: mittlere Hautfarbe, Glatze	Menschen & Körper	
👩🏾‍🦲	Frau: mitteldunkle Hautfarbe, Glatze	Menschen & Körper	
👩🏿‍🦲	Frau: dunkle Hautfarbe, Glatze	Menschen & Körper	
🧑‍🦲	Person: Glatze	Menschen & Körper	erwachsen erwachsene Person Glatze Mensch Person
🧑🏻‍🦲	Person: helle Hautfarbe, Glatze	Menschen & Körper	
🧑🏼‍🦲	Person: mittelhelle Hautfarbe, Glatze	Menschen & Körper	
🧑🏽‍🦲	Person: mittlere Hautfarbe, Glatze	Menschen & Körper	
🧑🏾‍🦲	Person: mitteldunkle Hautfarbe, Glatze	Menschen & Körper	
🧑🏿‍🦲	Person: dunkle Hautfarbe, Glatze	Menschen & Körper	
👱‍♀️	Frau: blond	Menschen & Körper	blond blonde Frau Frau Frau: blond Gesicht Haar
👱🏻‍♀️	Frau: helle Hautfarbe, blond	Menschen & Körper	
👱🏼‍♀️	Frau: mittelhelle Hautfarbe, blond	Menschen & Körper	
👱🏽‍♀️	Frau: mittlere Hautfarbe, blond	Menschen & Körper	
👱🏾‍♀️	Frau: mitteldunkle Hautfarbe, blond	Menschen & Körper	
👱🏿‍♀️	Frau: dunkle Hautfarbe, blond	Menschen & Körper	
👱‍♂️	Mann: blond	Menschen & Körper	blond blonder Mann Gesicht Haar Mann Mann: blond
👱🏻‍♂️	Mann: helle Hautfarbe, blond	Menschen & Körper	
👱🏼‍♂️	Mann: mittelhelle Hautfarbe, blond	Menschen & Körper	
👱🏽‍♂️	Mann: mittlere Hautfarbe, blond	Menschen & Körper	
👱🏾‍♂️	Mann: mitteldunkle Hautfarbe, blond	Menschen & Körper	
👱🏿‍♂️	Mann: dunkle Hautfarbe, blond	Menschen & Körper	
🧓	ältere Person	Menschen & Körper	alt älter erwachsen Großeltern Mensch Person weise
🧓🏻	ältere Person: helle Hautfarbe	Menschen & Körper	
🧓🏼	ältere Person: mittelhelle Hautfarbe	Menschen & Körper	
🧓🏽	ältere Person: mittlere Hautfarbe	Menschen & Körper	
🧓🏾	ältere Person: mitteldunkle Hautfarbe	Menschen & Körper	
🧓🏿	ältere Person: dunkle Hautfarbe	Menschen & Körper	
👴	älterer Mann	Menschen & Körper	alt älter erwachsen Großeltern Großvater Mann Mensch Opa Senior weise
👴🏻	älterer Mann: helle Hautfarbe	Menschen & Körper	
👴🏼	älterer Mann: mittelhelle Hautfarbe	Menschen & Körper	
👴🏽	älterer Mann: mittlere Hautfarbe	Menschen & Körper	
👴🏾	älterer Mann: mitteldunkle Hautfarbe	Menschen & Körper	
👴🏿	älterer Mann: dunkle Hautfarbe	Menschen & Körper	
👵	ältere Frau	Menschen & Körper	alt älter erwachsen Frau Großeltern Großmutter Mensch Oma Seniorin weise
👵🏻	ältere Frau: helle Hautfarbe	Menschen & Körper	
👵🏼	ältere Frau: mittelhelle Hautfarbe	Menschen & Körper	
👵🏽	ältere Frau: mittlere Hautfarbe	Menschen & Körper	
👵🏾	ältere Frau: mitteldunkle Hautfarbe	Menschen & Körper	
👵🏿	ältere Frau: dunkle Hautfarbe	Menschen & Körper	
🙍	missmutige Person	Menschen & Körper	frustriert Gesicht missmutig Person runzeln stirnrunzelnd unzufrieden verärgert
🙍🏻	missmutige Person: helle Hautfarbe	Menschen & Körper	
🙍🏼	missmutige Person: mittelhelle Hautfarbe	Menschen & Körper	
🙍🏽	missmutige Person: mittlere Hautfarbe	Menschen & Körper	
🙍🏾	missmutige Person: mitteldunkle Hautfarbe	Menschen & Körper	
🙍🏿	missmutige Person: dunkle Hautfarbe	Menschen & Körper	
🙍‍♂️	missmutiger Mann	Menschen & Körper	frustriert Gesicht Mann missmutig runzeln stirnrunzelnd unzufrieden verärgert
🙍🏻‍♂️	missmutiger Mann: helle Hautfarbe	Menschen & Körper	
🙍🏼‍♂️	missmutiger Mann: mittelhelle Hautfarbe	Menschen & Körper	
🙍🏽‍♂️	missmutiger Mann: mittlere Hautfarbe	Menschen & Körper	
🙍🏾‍♂️	missmutiger Mann: mitteldunkle Hautfarbe	Menschen & Körper	
🙍🏿‍♂️	missmutiger Mann: dunkle Hautfarbe	Menschen & Körper	
🙍‍♀️	missmutige Frau	Menschen & Körper	Frau frustriert Gesicht missmutig runzeln stirnrunzelnd unzufrieden verärgert
🙍🏻‍♀️	missmutige Frau: helle Hautfarbe	Menschen & Körper	
🙍🏼‍♀️	missmutige Frau: mittelhelle Hautfarbe	Menschen & Körper	
🙍🏽‍♀️	missmutige Frau: mittlere Hautfarbe	Menschen & Körper	
🙍🏾‍♀️	missmutige Frau: mitteldunkle Hautfarbe	Menschen & Körper	
🙍🏿‍♀️	missmutige Frau: dunkle Hautfarbe	Menschen & Körper	
🙎	schmollende Person	Menschen & Körper	eingeschnappt enttäuscht jammerd jammern Person schmollen schmollend verärgert
🙎🏻	schmollende Person: helle Hautfarbe	Menschen & Körper	
🙎🏼	schmollende Person: mittelhelle Hautfarbe	Menschen & Körper	
🙎🏽	schmollende Person: mittlere Hautfarbe	Menschen & Körper	
🙎🏾	schmollende Person: mitteldunkle Hautfarbe	Menschen & Körper	
🙎🏿	schmollende Person: dunkle Hautfarbe	Menschen & Körper	
🙎‍♂️	schmollender Mann	Menschen & Körper	eingeschnappt enttäuscht jammerd jammern Mann schmollen schmollend verärgert
🙎🏻‍♂️	schmollender Mann: helle Hautfarbe	Menschen & Körper	
🙎🏼‍♂️	schmollender Mann: mittelhelle Hautfarbe	Menschen & Körper	
🙎🏽‍♂️	schmollender Mann: mittlere Hautfarbe	Menschen & Körper	
🙎🏾‍♂️	schmollender Mann: mitteldunkle Hautfarbe	Menschen & Körper	
🙎🏿‍♂️	schmollender Mann: dunkle Hautfarbe	Menschen & Körper	
🙎‍♀️	schmollende Frau	Menschen & Körper	eingeschnappt enttäuscht Frau jammerd jammern schmollen schmollend verärgert
🙎🏻‍♀️	schmollende Frau: helle Hautfarbe	Menschen & Körper	
🙎🏼‍♀️	schmollende Frau: mittelhelle Hautfarbe	Menschen & Körper	
🙎🏽‍♀️	schmollende Frau: mittlere Hautfarbe	Menschen & Körper	
🙎🏾‍♀️	schmollende Frau: mitteldunkle Hautfarbe	Menschen & Körper	
🙎🏿‍♀️	schmollende Frau: dunkle Hautfarbe	Menschen & Körper	
🙅	Person mit überkreuzten Armen	Menschen & Körper	Arme Gesicht NEIN nicht Person überkreuzt verbieten verboten
🙅🏻	Person mit überkreuzten Armen: helle Hautfarbe	Menschen & Körper	
🙅🏼	Person mit überkreuzten Armen: mittelhelle Hautfarbe	Menschen & Körper	
🙅🏽	Person mit überkreuzten Armen: mittlere Hautfarbe	Menschen & Körper	
🙅🏾	Person mit überkreuzten Armen: mitteldunkle Hautfarbe	Menschen & Körper	
🙅🏿	Person mit überkreuzten Armen: dunkle Hautfarbe	Menschen & Körper	
🙅‍♂️	Mann mit überkreuzten Armen	Menschen & Körper	Arme Gesicht Mann NEIN nicht überkreuzt verbieten verboten
🙅🏻‍♂️	Mann mit überkreuzten Armen: helle Hautfarbe	Menschen & Körper	
🙅🏼‍♂️	Mann mit überkreuzten Armen: mittelhelle Hautfarbe	Menschen & Körper	
🙅🏽‍♂️	Mann mit überkreuzten Armen: mittlere Hautfarbe	Menschen & Körper	
🙅🏾‍♂️	Mann mit überkreuzten Armen: mitteldunkle Hautfarbe	Menschen & Körper	
🙅🏿‍♂️	Mann mit überkreuzten Armen: dunkle Hautfarbe	Menschen & Körper	
🙅‍♀️	Frau mit überkreuzten Armen	Menschen & Körper	Arme Frau Frau mit überkreuzten Armen Gesicht
🙅🏻‍♀️	Frau mit überkreuzten Armen: helle Hautfarbe	Menschen & Körper	
🙅🏼‍♀️	Frau mit überkreuzten Armen: mittelhelle Hautfarbe	Menschen & Körper	
🙅🏽‍♀️	Frau mit überkreuzten Armen: mittlere Hautfarbe	Menschen & Körper	
🙅🏾‍♀️	Frau mit überkreuzten Armen: mitteldunkle Hautfarbe	Menschen & Körper	
🙅🏿‍♀️	Frau mit überkreuzten Armen: dunkle Hautfarbe	Menschen & Körper	
🙆	Person mit Händen auf dem Kopf	Menschen & Körper	Geste Hände oje OK omg Person über Kopf Übung
🙆🏻	Person mit Händen auf dem Kopf: helle Hautfarbe	Menschen & Körper	
🙆🏼	Person mit Händen auf dem Kopf: mittelhelle Hautfarbe	Menschen & Körper	
🙆🏽	Person mit Händen auf dem Kopf: mittlere Hautfarbe	Menschen & Körper	
🙆🏾	Person mit Händen auf dem Kopf: mitteldunkle Hautfarbe	Menschen & Körper	
🙆🏿	Person mit Händen auf dem Kopf: dunkle Hautfarbe	Menschen & Körper	
🙆‍♂️	Mann mit Händen auf dem Kopf	Menschen & Körper	Geste Hände Mann oje OK omg über Kopf Übung
🙆🏻‍♂️	Mann mit Händen auf dem Kopf: helle Hautfarbe	Menschen & Körper	
🙆🏼‍♂️	Mann mit Händen auf dem Kopf: mittelhelle Hautfarbe	Menschen & Körper	
🙆🏽‍♂️	Mann mit Händen auf dem Kopf: mittlere Hautfarbe	Menschen & Körper	
🙆🏾‍♂️	Mann mit Händen auf dem Kopf: mitteldunkle Hautfarbe	Menschen & Körper	
🙆🏿‍♂️	Mann mit Händen auf dem Kopf: dunkle Hautfarbe	Menschen & Körper	
🙆‍♀️	Frau mit Händen auf dem Kopf	Menschen & Körper	Frau Geste Hände oje OK omg über Kopf Übung
🙆🏻‍♀️	Frau mit Händen auf dem Kopf: helle Hautfarbe	Menschen & Körper	
🙆🏼‍♀️	Frau mit Händen auf dem Kopf: mittelhelle Hautfarbe	Menschen & Körper	
🙆🏽‍♀️	Frau mit Händen auf dem Kopf: mittlere Hautfarbe	Menschen & Körper	
🙆🏾‍♀️	Frau mit Händen auf dem Kopf: mitteldunkle Hautfarbe	Menschen & Körper	
🙆🏿‍♀️	Frau mit Händen auf dem Kopf: dunkle Hautfarbe	Menschen & Körper	
💁	Infoschalter-Mitarbeiter(in)	Menschen & Körper	abgekippt beleidigen Gerüchte Geste Hand Klatsch klatschen Person Sarkasmus sarkastisch Tratsch tratschen
💁🏻	Infoschalter-Mitarbeiter(in): helle Hautfarbe	Menschen & Körper	
💁🏼	Infoschalter-Mitarbeiter(in): mittelhelle Hautfarbe	Menschen & Körper	
💁🏽	Infoschalter-Mitarbeiter(in): mittlere Hautfarbe	Menschen & Körper	
💁🏾	Infoschalter-Mitarbeiter(in): mitteldunkle Hautfarbe	Menschen & Körper	
💁🏿	Infoschalter-Mitarbeiter(in): dunkle Hautfarbe	Menschen & Körper	
💁‍♂️	Infoschalter-Mitarbeiter	Menschen & Körper	abgekippt beleidigen Gerüchte Geste Hand Klatsch klatschen Mann Sarkasmus sarkastisch Tratsch tratschen
💁🏻‍♂️	Infoschalter-Mitarbeiter: helle Hautfarbe	Menschen & Körper	
💁🏼‍♂️	Infoschalter-Mitarbeiter: mittelhelle Hautfarbe	Menschen & Körper	
💁🏽‍♂️	Infoschalter-Mitarbeiter: mittlere Hautfarbe	Menschen & Körper	
💁🏾‍♂️	Infoschalter-Mitarbeiter: mitteldunkle Hautfarbe	Menschen & Körper	
💁🏿‍♂️	Infoschalter-Mitarbeiter: dunkle Hautfarbe	Menschen & Körper	
💁‍♀️	Infoschalter-Mitarbeiterin	Menschen & Körper	Auskunft Frau Informationen Infoschalter-Mitarbeiterin
💁🏻‍♀️	Infoschalter-Mitarbeiterin: helle Hautfarbe	Menschen & Körper	
💁🏼‍♀️	Infoschalter-Mitarbeiterin: mittelhelle Hautfarbe	Menschen & Körper	
💁🏽‍♀️	Infoschalter-Mitarbeiterin: mittlere Hautfarbe	Menschen & Körper	
💁🏾‍♀️	Infoschalter-Mitarbeiterin: mitteldunkle Hautfarbe	Menschen & Körper	
💁🏿‍♀️	Infoschalter-Mitarbeiterin: dunkle Hautfarbe	Menschen & Körper	
🙋	Person mit erhobenem Arm	Menschen & Körper	aufzeigen drankommen drannehmen Frage Geste Hand heben hier ich Person sich melden wissen
🙋🏻	Person mit erhobenem Arm: helle Hautfarbe	Menschen & Körper	
🙋🏼	Person mit erhobenem Arm: mittelhelle Hautfarbe	Menschen & Körper	
🙋🏽	Person mit erhobenem Arm: mittlere Hautfarbe	Menschen & Körper	
🙋🏾	Person mit erhobenem Arm: mitteldunkle Hautfarbe	Menschen & Körper	
🙋🏿	Person mit erhobenem Arm: dunkle Hautfarbe	Menschen & Körper	
🙋‍♂️	Mann mit erhobenem Arm	Menschen & Körper	aufzeigen drankommen drannehmen Frage Geste Hand heben hier ich Mann sich melden wissen
🙋🏻‍♂️	Mann mit erhobenem Arm: helle Hautfarbe	Menschen & Körper	
🙋🏼‍♂️	Mann mit erhobenem Arm: mittelhelle Hautfarbe	Menschen & Körper	
🙋🏽‍♂️	Mann mit erhobenem Arm: mittlere Hautfarbe	Menschen & Körper	
🙋🏾‍♂️	Mann mit erhobenem Arm: mitteldunkle Hautfarbe	Menschen & Körper	
🙋🏿‍♂️	Mann mit erhobenem Arm: dunkle Hautfarbe	Menschen & Körper	
🙋‍♀️	Frau mit erhobenem Arm	Menschen & Körper	aufzeigen drankommen drannehmen Frage Frau Geste Hand heben hier ich sich melden wissen
🙋🏻‍♀️	Frau mit erhobenem Arm: helle Hautfarbe	Menschen & Körper	
🙋🏼‍♀️	Frau mit erhobenem Arm: mittelhelle Hautfarbe	Menschen & Körper	
🙋🏽‍♀️	Frau mit erhobenem Arm: mittlere Hautfarbe	Menschen & Körper	
🙋🏾‍♀️	Frau mit erhobenem Arm: mitteldunkle Hautfarbe	Menschen & Körper	
🙋🏿‍♀️	Frau mit erhobenem Arm: dunkle Hautfarbe	Menschen & Körper	
🧏	gehörlose Person	Menschen & Körper	Barrierefreiheit gehörlos hören Ohr Person schwerhörig taub
🧏🏻	gehörlose Person: helle Hautfarbe	Menschen & Körper	
🧏🏼	gehörlose Person: mittelhelle Hautfarbe	Menschen & Körper	
🧏🏽	gehörlose Person: mittlere Hautfarbe	Menschen & Körper	
🧏🏾	gehörlose Person: mitteldunkle Hautfarbe	Menschen & Körper	
🧏🏿	gehörlose Person: dunkle Hautfarbe	Menschen & Körper	
🧏‍♂️	gehörloser Mann	Menschen & Körper	gehörlos gehörloser Mann Mann taub
🧏🏻‍♂️	gehörloser Mann: helle Hautfarbe	Menschen & Körper	
🧏🏼‍♂️	gehörloser Mann: mittelhelle Hautfarbe	Menschen & Körper	
🧏🏽‍♂️	gehörloser Mann: mittlere Hautfarbe	Menschen & Körper	
🧏🏾‍♂️	gehörloser Mann: mitteldunkle Hautfarbe	Menschen & Körper	
🧏🏿‍♂️	gehörloser Mann: dunkle Hautfarbe	Menschen & Körper	
🧏‍♀️	gehörlose Frau	Menschen & Körper	Frau gehörlos gehörlose Frau taub
🧏🏻‍♀️	gehörlose Frau: helle Hautfarbe	Menschen & Körper	
🧏🏼‍♀️	gehörlose Frau: mittelhelle Hautfarbe	Menschen & Körper	
🧏🏽‍♀️	gehörlose Frau: mittlere Hautfarbe	Menschen & Körper	
🧏🏾‍♀️	gehörlose Frau: mitteldunkle Hautfarbe	Menschen & Körper	
🧏🏿‍♀️	gehörlose Frau: dunkle Hautfarbe	Menschen & Körper	
🙇	sich verbeugende Person	Menschen & Körper	Bedauern bitten Demut Entschuldigung Geste Kniefall Meditation meditieren Person sorry unterwerfen verbeugen Verzeihung
🙇🏻	sich verbeugende Person: helle Hautfarbe	Menschen & Körper	
🙇🏼	sich verbeugende Person: mittelhelle Hautfarbe	Menschen & Körper	
🙇🏽	sich verbeugende Person: mittlere Hautfarbe	Menschen & Körper	
🙇🏾	sich verbeugende Person: mitteldunkle Hautfarbe	Menschen & Körper	
🙇🏿	sich verbeugende Person: dunkle Hautfarbe	Menschen & Körper	
🙇‍♂️	sich verbeugender Mann	Menschen & Körper	Demut Mann sich verbeugender Mann verbeugen
🙇🏻‍♂️	sich verbeugender Mann: helle Hautfarbe	Menschen & Körper	
🙇🏼‍♂️	sich verbeugender Mann: mittelhelle Hautfarbe	Menschen & Körper	
🙇🏽‍♂️	sich verbeugender Mann: mittlere Hautfarbe	Menschen & Körper	
🙇🏾‍♂️	sich verbeugender Mann: mitteldunkle Hautfarbe	Menschen & Körper	
🙇🏿‍♂️	sich verbeugender Mann: dunkle Hautfarbe	Menschen & Körper	
🙇‍♀️	sich verbeugende Frau	Menschen & Körper	Bedauern bitten Demut Entschuldigung Frau Geste Kniefall Meditation meditieren sorry unterwerfen verbeugen Verzeihung
🙇🏻‍♀️	sich verbeugende Frau: helle Hautfarbe	Menschen & Körper	
🙇🏼‍♀️	sich verbeugende Frau: mittelhelle Hautfarbe	Menschen & Körper	
🙇🏽‍♀️	sich verbeugende Frau: mittlere Hautfarbe	Menschen & Körper	
🙇🏾‍♀️	sich verbeugende Frau: mitteldunkle Hautfarbe	Menschen & Körper	
🙇🏿‍♀️	sich verbeugende Frau: dunkle Hautfarbe	Menschen & Körper	
🤦	sich an den Kopf fassende Person	Menschen & Körper	fassen frustriert genervt Gesicht Kopf oh nein OMG Person unfassbar unglaublich verzweifelt
🤦🏻	sich an den Kopf fassende Person: helle Hautfarbe	Menschen & Körper	
🤦🏼	sich an den Kopf fassende Person: mittelhelle Hautfarbe	Menschen & Körper	
🤦🏽	sich an den Kopf fassende Person: mittlere Hautfarbe	Menschen & Körper	
🤦🏾	sich an den Kopf fassende Person: mitteldunkle Hautfarbe	Menschen & Körper	
🤦🏿	sich an den Kopf fassende Person: dunkle Hautfarbe	Menschen & Körper	
🤦‍♂️	sich an den Kopf fassender Mann	Menschen & Körper	fassen frustriert genervt Gesicht Kopf Mann oh nein OMG unfassbar unglaublich verzweifelt
🤦🏻‍♂️	sich an den Kopf fassender Mann: helle Hautfarbe	Menschen & Körper	
🤦🏼‍♂️	sich an den Kopf fassender Mann: mittelhelle Hautfarbe	Menschen & Körper	
🤦🏽‍♂️	sich an den Kopf fassender Mann: mittlere Hautfarbe	Menschen & Körper	
🤦🏾‍♂️	sich an den Kopf fassender Mann: mitteldunkle Hautfarbe	Menschen & Körper	
🤦🏿‍♂️	sich an den Kopf fassender Mann: dunkle Hautfarbe	Menschen & Körper	
🤦‍♀️	sich an den Kopf fassende Frau	Menschen & Körper	fassen Frau frustriert genervt Gesicht Kopf oh nein OMG unfassbar unglaublich verzweifelt
🤦🏻‍♀️	sich an den Kopf fassende Frau: helle Hautfarbe	Menschen & Körper	
🤦🏼‍♀️	sich an den Kopf fassende Frau: mittelhelle Hautfarbe	Menschen & Körper	
🤦🏽‍♀️	sich an den Kopf fassende Frau: mittlere Hautfarbe	Menschen & Körper	
🤦🏾‍♀️	sich an den Kopf fassende Frau: mitteldunkle Hautfarbe	Menschen & Körper	
🤦🏿‍♀️	sich an den Kopf fassende Frau: dunkle Hautfarbe	Menschen & Körper	
🤷	schulterzuckende Person	Menschen & Körper	egal gleichgültig keine Ahnung Person Schultern zucken schulterzuckend weiß nicht Zweifel
🤷🏻	schulterzuckende Person: helle Hautfarbe	Menschen & Körper	
🤷🏼	schulterzuckende Person: mittelhelle Hautfarbe	Menschen & Körper	
🤷🏽	schulterzuckende Person: mittlere Hautfarbe	Menschen & Körper	
🤷🏾	schulterzuckende Person: mitteldunkle Hautfarbe	Menschen & Körper	
🤷🏿	schulterzuckende Person: dunkle Hautfarbe	Menschen & Körper	
🤷‍♂️	schulterzuckender Mann	Menschen & Körper	egal gleichgültig keine Ahnung Mann Schultern zucken schulterzuckend weiß nicht Zweifel
🤷🏻‍♂️	schulterzuckender Mann: helle Hautfarbe	Menschen & Körper	
🤷🏼‍♂️	schulterzuckender Mann: mittelhelle Hautfarbe	Menschen & Körper	
🤷🏽‍♂️	schulterzuckender Mann: mittlere Hautfarbe	Menschen & Körper	
🤷🏾‍♂️	schulterzuckender Mann: mitteldunkle Hautfarbe	Menschen & Körper	
🤷🏿‍♂️	schulterzuckender Mann: dunkle Hautfarbe	Menschen & Körper	
🤷‍♀️	schulterzuckende Frau	Menschen & Körper	egal Frau gleichgültig keine Ahnung Schultern zucken schulterzuckend weiß nicht Zweifel
🤷🏻‍♀️	schulterzuckende Frau: helle Hautfarbe	Menschen & Körper	
🤷🏼‍♀️	schulterzuckende Frau: mittelhelle Hautfarbe	Menschen & Körper	
🤷🏽‍♀️	schulterzuckende Frau: mittlere Hautfarbe	Menschen & Körper	
🤷🏾‍♀️	schulterzuckende Frau: mitteldunkle Hautfarbe	Menschen & Körper	
🤷🏿‍♀️	schulterzuckende Frau: dunkle Hautfarbe	Menschen & Körper	
🧑‍⚕️	Arzt/Ärztin	Menschen & Körper	Arzt/Ärztin Arztkittel Doktor(in)
🧑🏻‍⚕️	Arzt/Ärztin: helle Hautfarbe	Menschen & Körper	
🧑🏼‍⚕️	Arzt/Ärztin: mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍⚕️	Arzt/Ärztin: mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍⚕️	Arzt/Ärztin: mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍⚕️	Arzt/Ärztin: dunkle Hautfarbe	Menschen & Körper	
👨‍⚕️	Arzt	Menschen & Körper	Arzt Arztkittel Doktor Krankenpfleger Pfleger
👨🏻‍⚕️	Arzt: helle Hautfarbe	Menschen & Körper	
👨🏼‍⚕️	Arzt: mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍⚕️	Arzt: mittlere Hautfarbe	Menschen & Körper	
👨🏾‍⚕️	Arzt: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍⚕️	Arzt: dunkle Hautfarbe	Menschen & Körper	
👩‍⚕️	Ärztin	Menschen & Körper	Ärztin Arztkittel Doktor Krankenschwester Pflegerin
👩🏻‍⚕️	Ärztin: helle Hautfarbe	Menschen & Körper	
👩🏼‍⚕️	Ärztin: mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍⚕️	Ärztin: mittlere Hautfarbe	Menschen & Körper	
👩🏾‍⚕️	Ärztin: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍⚕️	Ärztin: dunkle Hautfarbe	Menschen & Körper	
🧑‍🎓	Student(in)	Menschen & Körper	Absolvent(in) Doktorhut Student(in) Uni
🧑🏻‍🎓	Student(in): helle Hautfarbe	Menschen & Körper	
🧑🏼‍🎓	Student(in): mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍🎓	Student(in): mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍🎓	Student(in): mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍🎓	Student(in): dunkle Hautfarbe	Menschen & Körper	
👨‍🎓	Student	Menschen & Körper	Absolvent Diplom Doktorhut Student Uni
👨🏻‍🎓	Student: helle Hautfarbe	Menschen & Körper	
👨🏼‍🎓	Student: mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍🎓	Student: mittlere Hautfarbe	Menschen & Körper	
👨🏾‍🎓	Student: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍🎓	Student: dunkle Hautfarbe	Menschen & Körper	
👩‍🎓	Studentin	Menschen & Körper	Abschluss Absolventin Diplom Doktorhut Studentin Uni
👩🏻‍🎓	Studentin: helle Hautfarbe	Menschen & Körper	
👩🏼‍🎓	Studentin: mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍🎓	Studentin: mittlere Hautfarbe	Menschen & Körper	
👩🏾‍🎓	Studentin: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍🎓	Studentin: dunkle Hautfarbe	Menschen & Körper	
🧑‍🏫	Lehrer(in)	Menschen & Körper	Dozent(in) Lehrer(in) Professor(in)
🧑🏻‍🏫	Lehrer(in): helle Hautfarbe	Menschen & Körper	
🧑🏼‍🏫	Lehrer(in): mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍🏫	Lehrer(in): mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍🏫	Lehrer(in): mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍🏫	Lehrer(in): dunkle Hautfarbe	Menschen & Körper	
👨‍🏫	Lehrer	Menschen & Körper	Dozent Lehrer Mann Professor Tafel
👨🏻‍🏫	Lehrer: helle Hautfarbe	Menschen & Körper	
👨🏼‍🏫	Lehrer: mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍🏫	Lehrer: mittlere Hautfarbe	Menschen & Körper	
👨🏾‍🏫	Lehrer: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍🏫	Lehrer: dunkle Hautfarbe	Menschen & Körper	
👩‍🏫	Lehrerin	Menschen & Körper	Dozentin Frau Lehrerin Professorin
👩🏻‍🏫	Lehrerin: helle Hautfarbe	Menschen & Körper	
👩🏼‍🏫	Lehrerin: mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍🏫	Lehrerin: mittlere Hautfarbe	Menschen & Körper	
👩🏾‍🏫	Lehrerin: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍🏫	Lehrerin: dunkle Hautfarbe	Menschen & Körper	
🧑‍⚖️	Richter(in)	Menschen & Körper	Richter(in) Waage
🧑🏻‍⚖️	Richter(in): helle Hautfarbe	Menschen & Körper	
🧑🏼‍⚖️	Richter(in): mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍⚖️	Richter(in): mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍⚖️	Richter(in): mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍⚖️	Richter(in): dunkle Hautfarbe	Menschen & Körper	
👨‍⚖️	Richter	Menschen & Körper	Gerechtigkeit Mann Recht Richter
👨🏻‍⚖️	Richter: helle Hautfarbe	Menschen & Körper	
👨🏼‍⚖️	Richter: mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍⚖️	Richter: mittlere Hautfarbe	Menschen & Körper	
👨🏾‍⚖️	Richter: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍⚖️	Richter: dunkle Hautfarbe	Menschen & Körper	
👩‍⚖️	Richterin	Menschen & Körper	Frau Gerechtigkeit Recht Richterin
👩🏻‍⚖️	Richterin: helle Hautfarbe	Menschen & Körper	
👩🏼‍⚖️	Richterin: mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍⚖️	Richterin: mittlere Hautfarbe	Menschen & Körper	
👩🏾‍⚖️	Richterin: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍⚖️	Richterin: dunkle Hautfarbe	Menschen & Körper	
🧑‍🌾	Bauer/Bäuerin	Menschen & Körper	Bauer/Bäuerin Farmer(in) Gärtner(in) Landwirt(in)
🧑🏻‍🌾	Bauer/Bäuerin: helle Hautfarbe	Menschen & Körper	
🧑🏼‍🌾	Bauer/Bäuerin: mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍🌾	Bauer/Bäuerin: mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍🌾	Bauer/Bäuerin: mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍🌾	Bauer/Bäuerin: dunkle Hautfarbe	Menschen & Körper	
👨‍🌾	Bauer	Menschen & Körper	Ähre Bauer Farmer Gärtner Landwirt Rancher
👨🏻‍🌾	Bauer: helle Hautfarbe	Menschen & Körper	
👨🏼‍🌾	Bauer: mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍🌾	Bauer: mittlere Hautfarbe	Menschen & Körper	
👨🏾‍🌾	Bauer: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍🌾	Bauer: dunkle Hautfarbe	Menschen & Körper	
👩‍🌾	Bäuerin	Menschen & Körper	Ähre Bäuerin Farmerin Gärtnerin Landwirtin
👩🏻‍🌾	Bäuerin: helle Hautfarbe	Menschen & Körper	
👩🏼‍🌾	Bäuerin: mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍🌾	Bäuerin: mittlere Hautfarbe	Menschen & Körper	
👩🏾‍🌾	Bäuerin: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍🌾	Bäuerin: dunkle Hautfarbe	Menschen & Körper	
🧑‍🍳	Koch/Köchin	Menschen & Körper	Koch/Köchin Kochen
🧑🏻‍🍳	Koch/Köchin: helle Hautfarbe	Menschen & Körper	
🧑🏼‍🍳	Koch/Köchin: mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍🍳	Koch/Köchin: mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍🍳	Koch/Köchin: mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍🍳	Koch/Köchin: dunkle Hautfarbe	Menschen & Körper	
👨‍🍳	Koch	Menschen & Körper	Koch Kochen Restaurant
👨🏻‍🍳	Koch: helle Hautfarbe	Menschen & Körper	
👨🏼‍🍳	Koch: mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍🍳	Koch: mittlere Hautfarbe	Menschen & Körper	
👨🏾‍🍳	Koch: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍🍳	Koch: dunkle Hautfarbe	Menschen & Körper	
👩‍🍳	Köchin	Menschen & Körper	kochen Köchin
👩🏻‍🍳	Köchin: helle Hautfarbe	Menschen & Körper	
👩🏼‍🍳	Köchin: mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍🍳	Köchin: mittlere Hautfarbe	Menschen & Körper	
👩🏾‍🍳	Köchin: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍🍳	Köchin: dunkle Hautfarbe	Menschen & Körper	
🧑‍🔧	Mechaniker(in)	Menschen & Körper	Elektriker(in) Klempner(in) Mechaniker(in)
🧑🏻‍🔧	Mechaniker(in): helle Hautfarbe	Menschen & Körper	
🧑🏼‍🔧	Mechaniker(in): mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍🔧	Mechaniker(in): mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍🔧	Mechaniker(in): mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍🔧	Mechaniker(in): dunkle Hautfarbe	Menschen & Körper	
👨‍🔧	Mechaniker	Menschen & Körper	Elektriker Handwerker Klempner Mann Mechaniker
👨🏻‍🔧	Mechaniker: helle Hautfarbe	Menschen & Körper	
👨🏼‍🔧	Mechaniker: mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍🔧	Mechaniker: mittlere Hautfarbe	Menschen & Körper	
👨🏾‍🔧	Mechaniker: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍🔧	Mechaniker: dunkle Hautfarbe	Menschen & Körper	
👩‍🔧	Mechanikerin	Menschen & Körper	Elektrikerin Frau Handwerkerin Klempnerin Mechanikerin
👩🏻‍🔧	Mechanikerin: helle Hautfarbe	Menschen & Körper	
👩🏼‍🔧	Mechanikerin: mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍🔧	Mechanikerin: mittlere Hautfarbe	Menschen & Körper	
👩🏾‍🔧	Mechanikerin: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍🔧	Mechanikerin: dunkle Hautfarbe	Menschen & Körper	
🧑‍🏭	Fabrikarbeiter(in)	Menschen & Körper	Arbeiter(in) Fabrik Fabrikarbeiter(in) industriell Montage
🧑🏻‍🏭	Fabrikarbeiter(in): helle Hautfarbe	Menschen & Körper	
🧑🏼‍🏭	Fabrikarbeiter(in): mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍🏭	Fabrikarbeiter(in): mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍🏭	Fabrikarbeiter(in): mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍🏭	Fabrikarbeiter(in): dunkle Hautfarbe	Menschen & Körper	
👨‍🏭	Fabrikarbeiter	Menschen & Körper	Fabrik Fabrikarbeiter Helm
👨🏻‍🏭	Fabrikarbeiter: helle Hautfarbe	Menschen & Körper	
👨🏼‍🏭	Fabrikarbeiter: mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍🏭	Fabrikarbeiter: mittlere Hautfarbe	Menschen & Körper	
👨🏾‍🏭	Fabrikarbeiter: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍🏭	Fabrikarbeiter: dunkle Hautfarbe	Menschen & Körper	
👩‍🏭	Fabrikarbeiterin	Menschen & Körper	Fabrik Fabrikarbeiterin Frau Helm
👩🏻‍🏭	Fabrikarbeiterin: helle Hautfarbe	Menschen & Körper	
👩🏼‍🏭	Fabrikarbeiterin: mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍🏭	Fabrikarbeiterin: mittlere Hautfarbe	Menschen & Körper	
👩🏾‍🏭	Fabrikarbeiterin: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍🏭	Fabrikarbeiterin: dunkle Hautfarbe	Menschen & Körper	
🧑‍💼	Büroangestellte(r)	Menschen & Körper	Architekt(in) Büroangestellte(r) Business Manager(in) Schlips und Kragen
🧑🏻‍💼	Büroangestellte(r): helle Hautfarbe	Menschen & Körper	
🧑🏼‍💼	Büroangestellte(r): mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍💼	Büroangestellte(r): mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍💼	Büroangestellte(r): mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍💼	Büroangestellte(r): dunkle Hautfarbe	Menschen & Körper	
👨‍💼	Büroangestellter	Menschen & Körper	Angestellter Büro Büroangestellter Manager Mann
👨🏻‍💼	Büroangestellter: helle Hautfarbe	Menschen & Körper	
👨🏼‍💼	Büroangestellter: mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍💼	Büroangestellter: mittlere Hautfarbe	Menschen & Körper	
👨🏾‍💼	Büroangestellter: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍💼	Büroangestellter: dunkle Hautfarbe	Menschen & Körper	
👩‍💼	Büroangestellte	Menschen & Körper	Angestellte Büro Büroangestellte Frau Managerin Mangerin
👩🏻‍💼	Büroangestellte: helle Hautfarbe	Menschen & Körper	
👩🏼‍💼	Büroangestellte: mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍💼	Büroangestellte: mittlere Hautfarbe	Menschen & Körper	
👩🏾‍💼	Büroangestellte: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍💼	Büroangestellte: dunkle Hautfarbe	Menschen & Körper	
🧑‍🔬	Wissenschaftler(in)	Menschen & Körper	Forscher(in) Labor Wissenschaftler(in)
🧑🏻‍🔬	Wissenschaftler(in): helle Hautfarbe	Menschen & Körper	
🧑🏼‍🔬	Wissenschaftler(in): mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍🔬	Wissenschaftler(in): mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍🔬	Wissenschaftler(in): mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍🔬	Wissenschaftler(in): dunkle Hautfarbe	Menschen & Körper	
👨‍🔬	Wissenschaftler	Menschen & Körper	Chemie Forscher Labor Wissenschaftler
👨🏻‍🔬	Wissenschaftler: helle Hautfarbe	Menschen & Körper	
👨🏼‍🔬	Wissenschaftler: mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍🔬	Wissenschaftler: mittlere Hautfarbe	Menschen & Körper	
👨🏾‍🔬	Wissenschaftler: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍🔬	Wissenschaftler: dunkle Hautfarbe	Menschen & Körper	
👩‍🔬	Wissenschaftlerin	Menschen & Körper	Forscherin Frau Labor Wissenschaftlerin
👩🏻‍🔬	Wissenschaftlerin: helle Hautfarbe	Menschen & Körper	
👩🏼‍🔬	Wissenschaftlerin: mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍🔬	Wissenschaftlerin: mittlere Hautfarbe	Menschen & Körper	
👩🏾‍🔬	Wissenschaftlerin: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍🔬	Wissenschaftlerin: dunkle Hautfarbe	Menschen & Körper	
🧑‍💻	IT-Experte/IT-Expertin	Menschen & Körper	Bildschirm Computer Entwickler(in) IT-Experte/IT-Expertin
🧑🏻‍💻	IT-Experte/IT-Expertin: helle Hautfarbe	Menschen & Körper	
🧑🏼‍💻	IT-Experte/IT-Expertin: mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍💻	IT-Experte/IT-Expertin: mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍💻	IT-Experte/IT-Expertin: mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍💻	IT-Experte/IT-Expertin: dunkle Hautfarbe	Menschen & Körper	
👨‍💻	IT-Experte	Menschen & Körper	Arbeit Bildschirm Büro Computer Entwickler IT-Experte Mann Office
👨🏻‍💻	IT-Experte: helle Hautfarbe	Menschen & Körper	
👨🏼‍💻	IT-Experte: mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍💻	IT-Experte: mittlere Hautfarbe	Menschen & Körper	
👨🏾‍💻	IT-Experte: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍💻	IT-Experte: dunkle Hautfarbe	Menschen & Körper	
👩‍💻	IT-Expertin	Menschen & Körper	Arbeit Bildschirm Büro Computer Entwickler Entwicklerin Frau IT-Expertin Laptop Office
👩🏻‍💻	IT-Expertin: helle Hautfarbe	Menschen & Körper	
👩🏼‍💻	IT-Expertin: mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍💻	IT-Expertin: mittlere Hautfarbe	Menschen & Körper	
👩🏾‍💻	IT-Expertin: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍💻	IT-Expertin: dunkle Hautfarbe	Menschen & Körper	
🧑‍🎤	Sänger(in)	Menschen & Körper	Entertainer(in) Rock Sänger(in) Star
🧑🏻‍🎤	Sänger(in): helle Hautfarbe	Menschen & Körper	
🧑🏼‍🎤	Sänger(in): mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍🎤	Sänger(in): mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍🎤	Sänger(in): mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍🎤	Sänger(in): dunkle Hautfarbe	Menschen & Körper	
👨‍🎤	Sänger	Menschen & Körper	Mann Mikrofon Popstar Sänger Schauspieler
👨🏻‍🎤	Sänger: helle Hautfarbe	Menschen & Körper	
👨🏼‍🎤	Sänger: mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍🎤	Sänger: mittlere Hautfarbe	Menschen & Körper	
👨🏾‍🎤	Sänger: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍🎤	Sänger: dunkle Hautfarbe	Menschen & Körper	
👩‍🎤	Sängerin	Menschen & Körper	Frau Mikrofon Popstar Sängerin Schauspielerin
👩🏻‍🎤	Sängerin: helle Hautfarbe	Menschen & Körper	
👩🏼‍🎤	Sängerin: mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍🎤	Sängerin: mittlere Hautfarbe	Menschen & Körper	
👩🏾‍🎤	Sängerin: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍🎤	Sängerin: dunkle Hautfarbe	Menschen & Körper	
🧑‍🎨	Künstler(in)	Menschen & Körper	Farbpalette Künstler(in) Maler(in)
🧑🏻‍🎨	Künstler(in): helle Hautfarbe	Menschen & Körper	
🧑🏼‍🎨	Künstler(in): mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍🎨	Künstler(in): mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍🎨	Künstler(in): mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍🎨	Künstler(in): dunkle Hautfarbe	Menschen & Körper	
👨‍🎨	Künstler	Menschen & Körper	Farbpalette Künstler Maler Mann
👨🏻‍🎨	Künstler: helle Hautfarbe	Menschen & Körper	
👨🏼‍🎨	Künstler: mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍🎨	Künstler: mittlere Hautfarbe	Menschen & Körper	
👨🏾‍🎨	Künstler: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍🎨	Künstler: dunkle Hautfarbe	Menschen & Körper	
👩‍🎨	Künstlerin	Menschen & Körper	Farbpalette Frau Künstlerin Malerin
👩🏻‍🎨	Künstlerin: helle Hautfarbe	Menschen & Körper	
👩🏼‍🎨	Künstlerin: mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍🎨	Künstlerin: mittlere Hautfarbe	Menschen & Körper	
👩🏾‍🎨	Künstlerin: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍🎨	Künstlerin: dunkle Hautfarbe	Menschen & Körper	
🧑‍✈️	Pilot(in)	Menschen & Körper	Flugzeug Pilot(in)
🧑🏻‍✈️	Pilot(in): helle Hautfarbe	Menschen & Körper	
🧑🏼‍✈️	Pilot(in): mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍✈️	Pilot(in): mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍✈️	Pilot(in): mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍✈️	Pilot(in): dunkle Hautfarbe	Menschen & Körper	
👨‍✈️	Pilot	Menschen & Körper	Flugzeug Mann Pilot
👨🏻‍✈️	Pilot: helle Hautfarbe	Menschen & Körper	
👨🏼‍✈️	Pilot: mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍✈️	Pilot: mittlere Hautfarbe	Menschen & Körper	
👨🏾‍✈️	Pilot: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍✈️	Pilot: dunkle Hautfarbe	Menschen & Körper	
👩‍✈️	Pilotin	Menschen & Körper	Flieger Flugzeug Frau Pilotin
👩🏻‍✈️	Pilotin: helle Hautfarbe	Menschen & Körper	
👩🏼‍✈️	Pilotin: mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍✈️	Pilotin: mittlere Hautfarbe	Menschen & Körper	
👩🏾‍✈️	Pilotin: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍✈️	Pilotin: dunkle Hautfarbe	Menschen & Körper	
🧑‍🚀	Astronaut(in)	Menschen & Körper	Astronaut(in) Raumfahrt Weltraum
🧑🏻‍🚀	Astronaut(in): helle Hautfarbe	Menschen & Körper	
🧑🏼‍🚀	Astronaut(in): mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍🚀	Astronaut(in): mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍🚀	Astronaut(in): mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍🚀	Astronaut(in): dunkle Hautfarbe	Menschen & Körper	
👨‍🚀	Astronaut	Menschen & Körper	Astronaut Mann Raumfahrt Weltraum
👨🏻‍🚀	Astronaut: helle Hautfarbe	Menschen & Körper	
👨🏼‍🚀	Astronaut: mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍🚀	Astronaut: mittlere Hautfarbe	Menschen & Körper	
👨🏾‍🚀	Astronaut: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍🚀	Astronaut: dunkle Hautfarbe	Menschen & Körper	
👩‍🚀	Astronautin	Menschen & Körper	Astronautin Frau Raumfahrt Weltraum
👩🏻‍🚀	Astronautin: helle Hautfarbe	Menschen & Körper	
👩🏼‍🚀	Astronautin: mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍🚀	Astronautin: mittlere Hautfarbe	Menschen & Körper	
👩🏾‍🚀	Astronautin: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍🚀	Astronautin: dunkle Hautfarbe	Menschen & Körper	
🧑‍🚒	Feuerwehrmann/-frau	Menschen & Körper	Feuerwehrhelm Feuerwehrmann/-frau
🧑🏻‍🚒	Feuerwehrmann/-frau: helle Hautfarbe	Menschen & Körper	
🧑🏼‍🚒	Feuerwehrmann/-frau: mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍🚒	Feuerwehrmann/-frau: mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍🚒	Feuerwehrmann/-frau: mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍🚒	Feuerwehrmann/-frau: dunkle Hautfarbe	Menschen & Körper	
👨‍🚒	Feuerwehrmann	Menschen & Körper	Feuerwehr Feuerwehrhelm Feuerwehrmann Mann
👨🏻‍🚒	Feuerwehrmann: helle Hautfarbe	Menschen & Körper	
👨🏼‍🚒	Feuerwehrmann: mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍🚒	Feuerwehrmann: mittlere Hautfarbe	Menschen & Körper	
👨🏾‍🚒	Feuerwehrmann: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍🚒	Feuerwehrmann: dunkle Hautfarbe	Menschen & Körper	
👩‍🚒	Feuerwehrfrau	Menschen & Körper	Feuerwehrfrau Feuerwehrhelm Frau
👩🏻‍🚒	Feuerwehrfrau: helle Hautfarbe	Menschen & Körper	
👩🏼‍🚒	Feuerwehrfrau: mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍🚒	Feuerwehrfrau: mittlere Hautfarbe	Menschen & Körper	
👩🏾‍🚒	Feuerwehrfrau: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍🚒	Feuerwehrfrau: dunkle Hautfarbe	Menschen & Körper	
👮	Polizist(in)	Menschen & Körper	Beruf festnehmen Gesetzeshüter Gesicht Person Polizei Polizist Polizist(in) Polizistin Uniform verhaften
👮🏻	Polizist(in): helle Hautfarbe	Menschen & Körper	
👮🏼	Polizist(in): mittelhelle Hautfarbe	Menschen & Körper	
👮🏽	Polizist(in): mittlere Hautfarbe	Menschen & Körper	
👮🏾	Polizist(in): mitteldunkle Hautfarbe	Menschen & Körper	
👮🏿	Polizist(in): dunkle Hautfarbe	Menschen & Körper	
👮‍♂️	Polizist	Menschen & Körper	Mann Polizei Polizist
👮🏻‍♂️	Polizist: helle Hautfarbe	Menschen & Körper	
👮🏼‍♂️	Polizist: mittelhelle Hautfarbe	Menschen & Körper	
👮🏽‍♂️	Polizist: mittlere Hautfarbe	Menschen & Körper	
👮🏾‍♂️	Polizist: mitteldunkle Hautfarbe	Menschen & Körper	
👮🏿‍♂️	Polizist: dunkle Hautfarbe	Menschen & Körper	
👮‍♀️	Polizistin	Menschen & Körper	Beruf festnehmen Frau Gesetzeshüterin Person Polizei Polizistin Uniform verhaften
👮🏻‍♀️	Polizistin: helle Hautfarbe	Menschen & Körper	
👮🏼‍♀️	Polizistin: mittelhelle Hautfarbe	Menschen & Körper	
👮🏽‍♀️	Polizistin: mittlere Hautfarbe	Menschen & Körper	
👮🏾‍♀️	Polizistin: mitteldunkle Hautfarbe	Menschen & Körper	
👮🏿‍♀️	Polizistin: dunkle Hautfarbe	Menschen & Körper	
🕵️	Detektiv(in)	Menschen & Körper	Detektiv Detektiv(in) Lupe Sherlock Spion
🕵🏻	Detektiv(in): helle Hautfarbe	Menschen & Körper	
🕵🏼	Detektiv(in): mittelhelle Hautfarbe	Menschen & Körper	
🕵🏽	Detektiv(in): mittlere Hautfarbe	Menschen & Körper	
🕵🏾	Detektiv(in): mitteldunkle Hautfarbe	Menschen & Körper	
🕵🏿	Detektiv(in): dunkle Hautfarbe	Menschen & Körper	
🕵️‍♂️	Detektiv	Menschen & Körper	Detektiv Mann Spion
🕵🏻‍♂️	Detektiv: helle Hautfarbe	Menschen & Körper	
🕵🏼‍♂️	Detektiv: mittelhelle Hautfarbe	Menschen & Körper	
🕵🏽‍♂️	Detektiv: mittlere Hautfarbe	Menschen & Körper	
🕵🏾‍♂️	Detektiv: mitteldunkle Hautfarbe	Menschen & Körper	
🕵🏿‍♂️	Detektiv: dunkle Hautfarbe	Menschen & Körper	
🕵️‍♀️	Detektivin	Menschen & Körper	Detektivin Frau Spionage Spionin
🕵🏻‍♀️	Detektivin: helle Hautfarbe	Menschen & Körper	
🕵🏼‍♀️	Detektivin: mittelhelle Hautfarbe	Menschen & Körper	
🕵🏽‍♀️	Detektivin: mittlere Hautfarbe	Menschen & Körper	
🕵🏾‍♀️	Detektivin: mitteldunkle Hautfarbe	Menschen & Körper	
🕵🏿‍♀️	Detektivin: dunkle Hautfarbe	Menschen & Körper	
💂	Wache	Menschen & Körper	Bärenfellmütze Buckingham Palace Gesicht London Wache Wachfrau Wachmann Wachsoldat Wachsoldatin Wächter
💂🏻	Wache: helle Hautfarbe	Menschen & Körper	
💂🏼	Wache: mittelhelle Hautfarbe	Menschen & Körper	
💂🏽	Wache: mittlere Hautfarbe	Menschen & Körper	
💂🏾	Wache: mitteldunkle Hautfarbe	Menschen & Körper	
💂🏿	Wache: dunkle Hautfarbe	Menschen & Körper	
💂‍♂️	Wachsoldat	Menschen & Körper	Buckingham Palace Wache Wachsoldat
💂🏻‍♂️	Wachsoldat: helle Hautfarbe	Menschen & Körper	
💂🏼‍♂️	Wachsoldat: mittelhelle Hautfarbe	Menschen & Körper	
💂🏽‍♂️	Wachsoldat: mittlere Hautfarbe	Menschen & Körper	
💂🏾‍♂️	Wachsoldat: mitteldunkle Hautfarbe	Menschen & Körper	
💂🏿‍♂️	Wachsoldat: dunkle Hautfarbe	Menschen & Körper	
💂‍♀️	Wachsoldatin	Menschen & Körper	Buckingham Buckingham Palace Guard Helm London Palast Wache Wachsoldatin Wächter
💂🏻‍♀️	Wachsoldatin: helle Hautfarbe	Menschen & Körper	
💂🏼‍♀️	Wachsoldatin: mittelhelle Hautfarbe	Menschen & Körper	
💂🏽‍♀️	Wachsoldatin: mittlere Hautfarbe	Menschen & Körper	
💂🏾‍♀️	Wachsoldatin: mitteldunkle Hautfarbe	Menschen & Körper	
💂🏿‍♀️	Wachsoldatin: dunkle Hautfarbe	Menschen & Körper	
🥷	Ninja	Menschen & Körper	Ausdauer Geheimmission Kämpfer Killer Krieger Kunoichi Mörder Ninja Person Shinobi Soldat vermummt
🥷🏻	Ninja: helle Hautfarbe	Menschen & Körper	
🥷🏼	Ninja: mittelhelle Hautfarbe	Menschen & Körper	
🥷🏽	Ninja: mittlere Hautfarbe	Menschen & Körper	
🥷🏾	Ninja: mitteldunkle Hautfarbe	Menschen & Körper	
🥷🏿	Ninja: dunkle Hautfarbe	Menschen & Körper	
👷	Bauarbeiter(in)	Menschen & Körper	Arbeit Bau Bauarbeiter Bauarbeiter(in) Bauarbeiterin Beruf Gesicht Helm Person Schutzhelm umbauen
👷🏻	Bauarbeiter(in): helle Hautfarbe	Menschen & Körper	
👷🏼	Bauarbeiter(in): mittelhelle Hautfarbe	Menschen & Körper	
👷🏽	Bauarbeiter(in): mittlere Hautfarbe	Menschen & Körper	
👷🏾	Bauarbeiter(in): mitteldunkle Hautfarbe	Menschen & Körper	
👷🏿	Bauarbeiter(in): dunkle Hautfarbe	Menschen & Körper	
👷‍♂️	Bauarbeiter	Menschen & Körper	Bauarbeiter Baustelle Helm
👷🏻‍♂️	Bauarbeiter: helle Hautfarbe	Menschen & Körper	
👷🏼‍♂️	Bauarbeiter: mittelhelle Hautfarbe	Menschen & Körper	
👷🏽‍♂️	Bauarbeiter: mittlere Hautfarbe	Menschen & Körper	
👷🏾‍♂️	Bauarbeiter: mitteldunkle Hautfarbe	Menschen & Körper	
👷🏿‍♂️	Bauarbeiter: dunkle Hautfarbe	Menschen & Körper	
👷‍♀️	Bauarbeiterin	Menschen & Körper	Bauarbeiter Bauarbeiterin Baustelle Frau Helm Mann
👷🏻‍♀️	Bauarbeiterin: helle Hautfarbe	Menschen & Körper	
👷🏼‍♀️	Bauarbeiterin: mittelhelle Hautfarbe	Menschen & Körper	
👷🏽‍♀️	Bauarbeiterin: mittlere Hautfarbe	Menschen & Körper	
👷🏾‍♀️	Bauarbeiterin: mitteldunkle Hautfarbe	Menschen & Körper	
👷🏿‍♀️	Bauarbeiterin: dunkle Hautfarbe	Menschen & Körper	
🫅	Person mit Krone	Menschen & Körper	adelig König Königin königlich königliche Hoheit Krönung Monarch Monarchin Person Person mit Krone Prinz Prinzessin
🫅🏻	Person mit Krone: helle Hautfarbe	Menschen & Körper	
🫅🏼	Person mit Krone: mittelhelle Hautfarbe	Menschen & Körper	
🫅🏽	Person mit Krone: mittlere Hautfarbe	Menschen & Körper	
🫅🏾	Person mit Krone: mitteldunkle Hautfarbe	Menschen & Körper	
🫅🏿	Person mit Krone: dunkle Hautfarbe	Menschen & Körper	
🤴	Prinz	Menschen & Körper	Krone Prinz
🤴🏻	Prinz: helle Hautfarbe	Menschen & Körper	
🤴🏼	Prinz: mittelhelle Hautfarbe	Menschen & Körper	
🤴🏽	Prinz: mittlere Hautfarbe	Menschen & Körper	
🤴🏾	Prinz: mitteldunkle Hautfarbe	Menschen & Körper	
🤴🏿	Prinz: dunkle Hautfarbe	Menschen & Körper	
👸	Prinzessin	Menschen & Körper	Gesicht Krone Märchen Prinzessin
👸🏻	Prinzessin: helle Hautfarbe	Menschen & Körper	
👸🏼	Prinzessin: mittelhelle Hautfarbe	Menschen & Körper	
👸🏽	Prinzessin: mittlere Hautfarbe	Menschen & Körper	
👸🏾	Prinzessin: mitteldunkle Hautfarbe	Menschen & Körper	
👸🏿	Prinzessin: dunkle Hautfarbe	Menschen & Körper	
👳	Person mit Turban	Menschen & Körper	Bart Dreitagebart Person Person mit Turban Turban
👳🏻	Person mit Turban: helle Hautfarbe	Menschen & Körper	
👳🏼	Person mit Turban: mittelhelle Hautfarbe	Menschen & Körper	
👳🏽	Person mit Turban: mittlere Hautfarbe	Menschen & Körper	
👳🏾	Person mit Turban: mitteldunkle Hautfarbe	Menschen & Körper	
👳🏿	Person mit Turban: dunkle Hautfarbe	Menschen & Körper	
👳‍♂️	Mann mit Turban	Menschen & Körper	Gesicht Mann Mann mit Turban Turban
👳🏻‍♂️	Mann mit Turban: helle Hautfarbe	Menschen & Körper	
👳🏼‍♂️	Mann mit Turban: mittelhelle Hautfarbe	Menschen & Körper	
👳🏽‍♂️	Mann mit Turban: mittlere Hautfarbe	Menschen & Körper	
👳🏾‍♂️	Mann mit Turban: mitteldunkle Hautfarbe	Menschen & Körper	
👳🏿‍♂️	Mann mit Turban: dunkle Hautfarbe	Menschen & Körper	
👳‍♀️	Frau mit Turban	Menschen & Körper	Frau Frau mit Turban Gesicht Turban
👳🏻‍♀️	Frau mit Turban: helle Hautfarbe	Menschen & Körper	
👳🏼‍♀️	Frau mit Turban: mittelhelle Hautfarbe	Menschen & Körper	
👳🏽‍♀️	Frau mit Turban: mittlere Hautfarbe	Menschen & Körper	
👳🏾‍♀️	Frau mit Turban: mitteldunkle Hautfarbe	Menschen & Körper	
👳🏿‍♀️	Frau mit Turban: dunkle Hautfarbe	Menschen & Körper	
👲	Mann mit chinesischem Hut	Menschen & Körper	China chinesisch Gesicht Hut Kappe Mütze Person
👲🏻	Mann mit chinesischem Hut: helle Hautfarbe	Menschen & Körper	
👲🏼	Mann mit chinesischem Hut: mittelhelle Hautfarbe	Menschen & Körper	
👲🏽	Mann mit chinesischem Hut: mittlere Hautfarbe	Menschen & Körper	
👲🏾	Mann mit chinesischem Hut: mitteldunkle Hautfarbe	Menschen & Körper	
👲🏿	Mann mit chinesischem Hut: dunkle Hautfarbe	Menschen & Körper	
🧕	Frau mit Kopftuch	Menschen & Körper	Frau Frau mit Kopftuch Hidschab Hijab Kopftuch Mantilla Person Tichel Tuch
🧕🏻	Frau mit Kopftuch: helle Hautfarbe	Menschen & Körper	
🧕🏼	Frau mit Kopftuch: mittelhelle Hautfarbe	Menschen & Körper	
🧕🏽	Frau mit Kopftuch: mittlere Hautfarbe	Menschen & Körper	
🧕🏾	Frau mit Kopftuch: mitteldunkle Hautfarbe	Menschen & Körper	
🧕🏿	Frau mit Kopftuch: dunkle Hautfarbe	Menschen & Körper	
🤵	Person im Smoking	Menschen & Körper	Anzug Bräutigam formell Mann Person Person im Smoking Smoking vornehm
🤵🏻	Person im Smoking: helle Hautfarbe	Menschen & Körper	
🤵🏼	Person im Smoking: mittelhelle Hautfarbe	Menschen & Körper	
🤵🏽	Person im Smoking: mittlere Hautfarbe	Menschen & Körper	
🤵🏾	Person im Smoking: mitteldunkle Hautfarbe	Menschen & Körper	
🤵🏿	Person im Smoking: dunkle Hautfarbe	Menschen & Körper	
🤵‍♂️	Mann im Smoking	Menschen & Körper	Mann Mann im Smoking Smoking
🤵🏻‍♂️	Mann im Smoking: helle Hautfarbe	Menschen & Körper	
🤵🏼‍♂️	Mann im Smoking: mittelhelle Hautfarbe	Menschen & Körper	
🤵🏽‍♂️	Mann im Smoking: mittlere Hautfarbe	Menschen & Körper	
🤵🏾‍♂️	Mann im Smoking: mitteldunkle Hautfarbe	Menschen & Körper	
🤵🏿‍♂️	Mann im Smoking: dunkle Hautfarbe	Menschen & Körper	
🤵‍♀️	Frau im Smoking	Menschen & Körper	Frau Frau im Smoking Smoking
🤵🏻‍♀️	Frau im Smoking: helle Hautfarbe	Menschen & Körper	
🤵🏼‍♀️	Frau im Smoking: mittelhelle Hautfarbe	Menschen & Körper	
🤵🏽‍♀️	Frau im Smoking: mittlere Hautfarbe	Menschen & Körper	
🤵🏾‍♀️	Frau im Smoking: mitteldunkle Hautfarbe	Menschen & Körper	
🤵🏿‍♀️	Frau im Smoking: dunkle Hautfarbe	Menschen & Körper	
👰	Person mit Schleier	Menschen & Körper	Braut Braut mit Schleier Gesicht Hochzeit Person Person mit Schleier Schleier
👰🏻	Person mit Schleier: helle Hautfarbe	Menschen & Körper	
👰🏼	Person mit Schleier: mittelhelle Hautfarbe	Menschen & Körper	
👰🏽	Person mit Schleier: mittlere Hautfarbe	Menschen & Körper	
👰🏾	Person mit Schleier: mitteldunkle Hautfarbe	Menschen & Körper	
👰🏿	Person mit Schleier: dunkle Hautfarbe	Menschen & Körper	
👰‍♂️	Mann mit Schleier	Menschen & Körper	Mann Mann mit Schleier Schleier
👰🏻‍♂️	Mann mit Schleier: helle Hautfarbe	Menschen & Körper	
👰🏼‍♂️	Mann mit Schleier: mittelhelle Hautfarbe	Menschen & Körper	
👰🏽‍♂️	Mann mit Schleier: mittlere Hautfarbe	Menschen & Körper	
👰🏾‍♂️	Mann mit Schleier: mitteldunkle Hautfarbe	Menschen & Körper	
👰🏿‍♂️	Mann mit Schleier: dunkle Hautfarbe	Menschen & Körper	
👰‍♀️	Frau mit Schleier	Menschen & Körper	Frau Frau mit Schleier Schleier
👰🏻‍♀️	Frau mit Schleier: helle Hautfarbe	Menschen & Körper	
👰🏼‍♀️	Frau mit Schleier: mittelhelle Hautfarbe	Menschen & Körper	
👰🏽‍♀️	Frau mit Schleier: mittlere Hautfarbe	Menschen & Körper	
👰🏾‍♀️	Frau mit Schleier: mitteldunkle Hautfarbe	Menschen & Körper	
👰🏿‍♀️	Frau mit Schleier: dunkle Hautfarbe	Menschen & Körper	
🤰	schwangere Frau	Menschen & Körper	Frau schwanger schwangere Frau
🤰🏻	schwangere Frau: helle Hautfarbe	Menschen & Körper	
🤰🏼	schwangere Frau: mittelhelle Hautfarbe	Menschen & Körper	
🤰🏽	schwangere Frau: mittlere Hautfarbe	Menschen & Körper	
🤰🏾	schwangere Frau: mitteldunkle Hautfarbe	Menschen & Körper	
🤰🏿	schwangere Frau: dunkle Hautfarbe	Menschen & Körper	
🫃	schwangerer Mann	Menschen & Körper	aufgebläht Bauch dick Person schwanger schwangerer Mann überfressen zu viel gegessen
🫃🏻	schwangerer Mann: helle Hautfarbe	Menschen & Körper	
🫃🏼	schwangerer Mann: mittelhelle Hautfarbe	Menschen & Körper	
🫃🏽	schwangerer Mann: mittlere Hautfarbe	Menschen & Körper	
🫃🏾	schwangerer Mann: mitteldunkle Hautfarbe	Menschen & Körper	
🫃🏿	schwangerer Mann: dunkle Hautfarbe	Menschen & Körper	
🫄	schwangere Person	Menschen & Körper	aufgebläht Bauch dick dicker Bauch Person schwanger schwangere Person Schwangerschaft überfressen zu viel gegessen
🫄🏻	schwangere Person: helle Hautfarbe	Menschen & Körper	
🫄🏼	schwangere Person: mittelhelle Hautfarbe	Menschen & Körper	
🫄🏽	schwangere Person: mittlere Hautfarbe	Menschen & Körper	
🫄🏾	schwangere Person: mitteldunkle Hautfarbe	Menschen & Körper	
🫄🏿	schwangere Person: dunkle Hautfarbe	Menschen & Körper	
🤱	Stillen	Menschen & Körper	Baby Brust Frau Person stillen Stillen
🤱🏻	Stillen: helle Hautfarbe	Menschen & Körper	
🤱🏼	Stillen: mittelhelle Hautfarbe	Menschen & Körper	
🤱🏽	Stillen: mittlere Hautfarbe	Menschen & Körper	
🤱🏾	Stillen: mitteldunkle Hautfarbe	Menschen & Körper	
🤱🏿	Stillen: dunkle Hautfarbe	Menschen & Körper	
👩‍🍼	Frau, die Baby die Flasche gibt	Menschen & Körper	Baby Eltern Flasche geben Flasche gebende Frau Frau füttern Mama Milch Mutter Neugeborenes Person Säugling
👩🏻‍🍼	Frau, die Baby die Flasche gibt: helle Hautfarbe	Menschen & Körper	
👩🏼‍🍼	Frau, die Baby die Flasche gibt: mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍🍼	Frau, die Baby die Flasche gibt: mittlere Hautfarbe	Menschen & Körper	
👩🏾‍🍼	Frau, die Baby die Flasche gibt: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍🍼	Frau, die Baby die Flasche gibt: dunkle Hautfarbe	Menschen & Körper	
👨‍🍼	Mann, der Baby die Flasche gibt	Menschen & Körper	Baby Flasche geben Flasche gebender Mann füttern Mann
👨🏻‍🍼	Mann, der Baby die Flasche gibt: helle Hautfarbe	Menschen & Körper	
👨🏼‍🍼	Mann, der Baby die Flasche gibt: mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍🍼	Mann, der Baby die Flasche gibt: mittlere Hautfarbe	Menschen & Körper	
👨🏾‍🍼	Mann, der Baby die Flasche gibt: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍🍼	Mann, der Baby die Flasche gibt: dunkle Hautfarbe	Menschen & Körper	
🧑‍🍼	Person, die Baby die Flasche gibt	Menschen & Körper	Baby Flasche geben Flasche gebende Person Person
🧑🏻‍🍼	Person, die Baby die Flasche gibt: helle Hautfarbe	Menschen & Körper	
🧑🏼‍🍼	Person, die Baby die Flasche gibt: mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍🍼	Person, die Baby die Flasche gibt: mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍🍼	Person, die Baby die Flasche gibt: mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍🍼	Person, die Baby die Flasche gibt: dunkle Hautfarbe	Menschen & Körper	
👼	Putte	Menschen & Körper	Engel Gesicht Kind Märchen Putte
👼🏻	Putte: helle Hautfarbe	Menschen & Körper	
👼🏼	Putte: mittelhelle Hautfarbe	Menschen & Körper	
👼🏽	Putte: mittlere Hautfarbe	Menschen & Körper	
👼🏾	Putte: mitteldunkle Hautfarbe	Menschen & Körper	
👼🏿	Putte: dunkle Hautfarbe	Menschen & Körper	
🎅	Weihnachtsmann	Menschen & Körper	Weihnachten Weihnachtsmann
🎅🏻	Weihnachtsmann: helle Hautfarbe	Menschen & Körper	
🎅🏼	Weihnachtsmann: mittelhelle Hautfarbe	Menschen & Körper	
🎅🏽	Weihnachtsmann: mittlere Hautfarbe	Menschen & Körper	
🎅🏾	Weihnachtsmann: mitteldunkle Hautfarbe	Menschen & Körper	
🎅🏿	Weihnachtsmann: dunkle Hautfarbe	Menschen & Körper	
🤶	Weihnachtsfrau	Menschen & Körper	Weihnachten Weihnachtsfrau
🤶🏻	Weihnachtsfrau: helle Hautfarbe	Menschen & Körper	
🤶🏼	Weihnachtsfrau: mittelhelle Hautfarbe	Menschen & Körper	
🤶🏽	Weihnachtsfrau: mittlere Hautfarbe	Menschen & Körper	
🤶🏾	Weihnachtsfrau: mitteldunkle Hautfarbe	Menschen & Körper	
🤶🏿	Weihnachtsfrau: dunkle Hautfarbe	Menschen & Körper	
🧑‍🎄	Weihnachtsperson	Menschen & Körper	Gesicht Gesicht mit Hut Person Santa Claus Weihnachten Weihnachtsfrau Weihnachtshut Weihnachtsmann Weihnachtsmütze Weihnachtsperson
🧑🏻‍🎄	Weihnachtsperson: helle Hautfarbe	Menschen & Körper	
🧑🏼‍🎄	Weihnachtsperson: mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍🎄	Weihnachtsperson: mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍🎄	Weihnachtsperson: mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍🎄	Weihnachtsperson: dunkle Hautfarbe	Menschen & Körper	
🦸	Superheld(in)	Menschen & Körper	Held Person Superheld Superheld(in) Superheldin Superkraft Superkräfte Superman Übermensch Umhang
🦸🏻	Superheld(in): helle Hautfarbe	Menschen & Körper	
🦸🏼	Superheld(in): mittelhelle Hautfarbe	Menschen & Körper	
🦸🏽	Superheld(in): mittlere Hautfarbe	Menschen & Körper	
🦸🏾	Superheld(in): mitteldunkle Hautfarbe	Menschen & Körper	
🦸🏿	Superheld(in): dunkle Hautfarbe	Menschen & Körper	
🦸‍♂️	Superheld	Menschen & Körper	Held Superheld
🦸🏻‍♂️	Superheld: helle Hautfarbe	Menschen & Körper	
🦸🏼‍♂️	Superheld: mittelhelle Hautfarbe	Menschen & Körper	
🦸🏽‍♂️	Superheld: mittlere Hautfarbe	Menschen & Körper	
🦸🏾‍♂️	Superheld: mitteldunkle Hautfarbe	Menschen & Körper	
🦸🏿‍♂️	Superheld: dunkle Hautfarbe	Menschen & Körper	
🦸‍♀️	Heldin	Menschen & Körper	Heldin Superheldin
🦸🏻‍♀️	Heldin: helle Hautfarbe	Menschen & Körper	
🦸🏼‍♀️	Heldin: mittelhelle Hautfarbe	Menschen & Körper	
🦸🏽‍♀️	Heldin: mittlere Hautfarbe	Menschen & Körper	
🦸🏾‍♀️	Heldin: mitteldunkle Hautfarbe	Menschen & Körper	
🦸🏿‍♀️	Heldin: dunkle Hautfarbe	Menschen & Körper	
🦹	Bösewicht	Menschen & Körper	böse Bösewicht Bösewichtin Krimineller Person Schurke Schurkin Superkräfte Superschurke Superschurkin Verbrecher
🦹🏻	Bösewicht: helle Hautfarbe	Menschen & Körper	
🦹🏼	Bösewicht: mittelhelle Hautfarbe	Menschen & Körper	
🦹🏽	Bösewicht: mittlere Hautfarbe	Menschen & Körper	
🦹🏾	Bösewicht: mitteldunkle Hautfarbe	Menschen & Körper	
🦹🏿	Bösewicht: dunkle Hautfarbe	Menschen & Körper	
🦹‍♂️	männlicher Bösewicht	Menschen & Körper	böse Bösewicht männlicher Bösewicht
🦹🏻‍♂️	männlicher Bösewicht: helle Hautfarbe	Menschen & Körper	
🦹🏼‍♂️	männlicher Bösewicht: mittelhelle Hautfarbe	Menschen & Körper	
🦹🏽‍♂️	männlicher Bösewicht: mittlere Hautfarbe	Menschen & Körper	
🦹🏾‍♂️	männlicher Bösewicht: mitteldunkle Hautfarbe	Menschen & Körper	
🦹🏿‍♂️	männlicher Bösewicht: dunkle Hautfarbe	Menschen & Körper	
🦹‍♀️	weiblicher Bösewicht	Menschen & Körper	böse Bösewicht weiblicher Bösewicht
🦹🏻‍♀️	weiblicher Bösewicht: helle Hautfarbe	Menschen & Körper	
🦹🏼‍♀️	weiblicher Bösewicht: mittelhelle Hautfarbe	Menschen & Körper	
🦹🏽‍♀️	weiblicher Bösewicht: mittlere Hautfarbe	Menschen & Körper	
🦹🏾‍♀️	weiblicher Bösewicht: mitteldunkle Hautfarbe	Menschen & Körper	
🦹🏿‍♀️	weiblicher Bösewicht: dunkle Hautfarbe	Menschen & Körper	
🧙	Magier(in)	Menschen & Körper	Hexe Hexenmeister Magier Magier(in) Magiker Person Zauberer Zauberin zaubern Zauberspruch Zauberstab
🧙🏻	Magier(in): helle Hautfarbe	Menschen & Körper	
🧙🏼	Magier(in): mittelhelle Hautfarbe	Menschen & Körper	
🧙🏽	Magier(in): mittlere Hautfarbe	Menschen & Körper	
🧙🏾	Magier(in): mitteldunkle Hautfarbe	Menschen & Körper	
🧙🏿	Magier(in): dunkle Hautfarbe	Menschen & Körper	
🧙‍♂️	Magier	Menschen & Körper	Hexenmeister Magier Zauberer
🧙🏻‍♂️	Magier: helle Hautfarbe	Menschen & Körper	
🧙🏼‍♂️	Magier: mittelhelle Hautfarbe	Menschen & Körper	
🧙🏽‍♂️	Magier: mittlere Hautfarbe	Menschen & Körper	
🧙🏾‍♂️	Magier: mitteldunkle Hautfarbe	Menschen & Körper	
🧙🏿‍♂️	Magier: dunkle Hautfarbe	Menschen & Körper	
🧙‍♀️	Magierin	Menschen & Körper	Hexe Magierin Zauberin
🧙🏻‍♀️	Magierin: helle Hautfarbe	Menschen & Körper	
🧙🏼‍♀️	Magierin: mittelhelle Hautfarbe	Menschen & Körper	
🧙🏽‍♀️	Magierin: mittlere Hautfarbe	Menschen & Körper	
🧙🏾‍♀️	Magierin: mitteldunkle Hautfarbe	Menschen & Körper	
🧙🏿‍♀️	Magierin: dunkle Hautfarbe	Menschen & Körper	
🧚	Märchenfee	Menschen & Körper	Elf Elfe Fantasy Fee Flügel geflügelt Märchen Märchenfee mystisch Person Wesen
🧚🏻	Märchenfee: helle Hautfarbe	Menschen & Körper	
🧚🏼	Märchenfee: mittelhelle Hautfarbe	Menschen & Körper	
🧚🏽	Märchenfee: mittlere Hautfarbe	Menschen & Körper	
🧚🏾	Märchenfee: mitteldunkle Hautfarbe	Menschen & Körper	
🧚🏿	Märchenfee: dunkle Hautfarbe	Menschen & Körper	
🧚‍♂️	männliche Fee	Menschen & Körper	männliche Fee Oberon Puck Zauberer
🧚🏻‍♂️	männliche Fee: helle Hautfarbe	Menschen & Körper	
🧚🏼‍♂️	männliche Fee: mittelhelle Hautfarbe	Menschen & Körper	
🧚🏽‍♂️	männliche Fee: mittlere Hautfarbe	Menschen & Körper	
🧚🏾‍♂️	männliche Fee: mitteldunkle Hautfarbe	Menschen & Körper	
🧚🏿‍♂️	männliche Fee: dunkle Hautfarbe	Menschen & Körper	
🧚‍♀️	Fee	Menschen & Körper	Fee Titania
🧚🏻‍♀️	Fee: helle Hautfarbe	Menschen & Körper	
🧚🏼‍♀️	Fee: mittelhelle Hautfarbe	Menschen & Körper	
🧚🏽‍♀️	Fee: mittlere Hautfarbe	Menschen & Körper	
🧚🏾‍♀️	Fee: mitteldunkle Hautfarbe	Menschen & Körper	
🧚🏿‍♀️	Fee: dunkle Hautfarbe	Menschen & Körper	
🧛	Vampir	Menschen & Körper	Blutsauger Dracula Halloween Person Reißzähne untot Untoter Vampir Zähne
🧛🏻	Vampir: helle Hautfarbe	Menschen & Körper	
🧛🏼	Vampir: mittelhelle Hautfarbe	Menschen & Körper	
🧛🏽	Vampir: mittlere Hautfarbe	Menschen & Körper	
🧛🏾	Vampir: mitteldunkle Hautfarbe	Menschen & Körper	
🧛🏿	Vampir: dunkle Hautfarbe	Menschen & Körper	
🧛‍♂️	männlicher Vampir	Menschen & Körper	Dracula männlicher Vampir Untoter
🧛🏻‍♂️	männlicher Vampir: helle Hautfarbe	Menschen & Körper	
🧛🏼‍♂️	männlicher Vampir: mittelhelle Hautfarbe	Menschen & Körper	
🧛🏽‍♂️	männlicher Vampir: mittlere Hautfarbe	Menschen & Körper	
🧛🏾‍♂️	männlicher Vampir: mitteldunkle Hautfarbe	Menschen & Körper	
🧛🏿‍♂️	männlicher Vampir: dunkle Hautfarbe	Menschen & Körper	
🧛‍♀️	weiblicher Vampir	Menschen & Körper	Untoter weiblicher Vampir
🧛🏻‍♀️	weiblicher Vampir: helle Hautfarbe	Menschen & Körper	
🧛🏼‍♀️	weiblicher Vampir: mittelhelle Hautfarbe	Menschen & Körper	
🧛🏽‍♀️	weiblicher Vampir: mittlere Hautfarbe	Menschen & Körper	
🧛🏾‍♀️	weiblicher Vampir: mitteldunkle Hautfarbe	Menschen & Körper	
🧛🏿‍♀️	weiblicher Vampir: dunkle Hautfarbe	Menschen & Körper	
🧜	Wassermensch	Menschen & Körper	Märchen Meerjungfrau Meermann Nixe Person Sirene Wasserfrau Wassermann Wassermensch
🧜🏻	Wassermensch: helle Hautfarbe	Menschen & Körper	
🧜🏼	Wassermensch: mittelhelle Hautfarbe	Menschen & Körper	
🧜🏽	Wassermensch: mittlere Hautfarbe	Menschen & Körper	
🧜🏾	Wassermensch: mitteldunkle Hautfarbe	Menschen & Körper	
🧜🏿	Wassermensch: dunkle Hautfarbe	Menschen & Körper	
🧜‍♂️	Wassermann	Menschen & Körper	Triton Wassermann
🧜🏻‍♂️	Wassermann: helle Hautfarbe	Menschen & Körper	
🧜🏼‍♂️	Wassermann: mittelhelle Hautfarbe	Menschen & Körper	
🧜🏽‍♂️	Wassermann: mittlere Hautfarbe	Menschen & Körper	
🧜🏾‍♂️	Wassermann: mitteldunkle Hautfarbe	Menschen & Körper	
🧜🏿‍♂️	Wassermann: dunkle Hautfarbe	Menschen & Körper	
🧜‍♀️	Meerjungfrau	Menschen & Körper	Meerjungfrau Nixe Wasserfrau
🧜🏻‍♀️	Meerjungfrau: helle Hautfarbe	Menschen & Körper	
🧜🏼‍♀️	Meerjungfrau: mittelhelle Hautfarbe	Menschen & Körper	
🧜🏽‍♀️	Meerjungfrau: mittlere Hautfarbe	Menschen & Körper	
🧜🏾‍♀️	Meerjungfrau: mitteldunkle Hautfarbe	Menschen & Körper	
🧜🏿‍♀️	Meerjungfrau: dunkle Hautfarbe	Menschen & Körper	
🧝	Elf(e)	Menschen & Körper	Elbe Elben Elbin Elf Elf(e) Elfe Fantasy Herr der Ringe Magie magisch Person
🧝🏻	Elf(e): helle Hautfarbe	Menschen & Körper	
🧝🏼	Elf(e): mittelhelle Hautfarbe	Menschen & Körper	
🧝🏽	Elf(e): mittlere Hautfarbe	Menschen & Körper	
🧝🏾	Elf(e): mitteldunkle Hautfarbe	Menschen & Körper	
🧝🏿	Elf(e): dunkle Hautfarbe	Menschen & Körper	
🧝‍♂️	Elf	Menschen & Körper	Alb Elbe Elf magisch
🧝🏻‍♂️	Elf: helle Hautfarbe	Menschen & Körper	
🧝🏼‍♂️	Elf: mittelhelle Hautfarbe	Menschen & Körper	
🧝🏽‍♂️	Elf: mittlere Hautfarbe	Menschen & Körper	
🧝🏾‍♂️	Elf: mitteldunkle Hautfarbe	Menschen & Körper	
🧝🏿‍♂️	Elf: dunkle Hautfarbe	Menschen & Körper	
🧝‍♀️	Elfe	Menschen & Körper	Elbin Elfe magisch
🧝🏻‍♀️	Elfe: helle Hautfarbe	Menschen & Körper	
🧝🏼‍♀️	Elfe: mittelhelle Hautfarbe	Menschen & Körper	
🧝🏽‍♀️	Elfe: mittlere Hautfarbe	Menschen & Körper	
🧝🏾‍♀️	Elfe: mitteldunkle Hautfarbe	Menschen & Körper	
🧝🏿‍♀️	Elfe: dunkle Hautfarbe	Menschen & Körper	
🧞	Flaschengeist	Menschen & Körper	Aladdin Aladin Dschinn Flaschengeist Lampe Person Wunderlampe Wünsche
🧞‍♂️	männlicher Flaschengeist	Menschen & Körper	Dschinn männlicher Flaschengeist
🧞‍♀️	weiblicher Flaschengeist	Menschen & Körper	Dschinn weiblicher Flaschengeist
🧟	Zombie	Menschen & Körper	Apokalypse Halloween Horror Person untot Untoter Walking Dead wandelnder Toter Zombie
🧟‍♂️	männlicher Zombie	Menschen & Körper	männlicher Zombie Untoter wandelnder Toter
🧟‍♀️	weiblicher Zombie	Menschen & Körper	Untote wandelnde Tote weiblicher Zombie
🧌	Troll	Menschen & Körper	Fantasy gruslig Kobold Märchen Monster Ork Troll Ungeheuer
🫈	haariges Wesen	Menschen & Körper	Bigfoot Fabelwesen Gigant haarig Kryptid Riese Sasquatch Wald wilder Mann Woodwose Yeti
💆	Person, die eine Kopfmassage bekommt	Menschen & Körper	Behandlung die eine Kopfmassage bekommt entspannen Kopfmassage Kopfschmerzen Massage Migräne Person Person, die eine Kopfmassage bekommt Salon Spa Therapie
💆🏻	Person, die eine Kopfmassage bekommt: helle Hautfarbe	Menschen & Körper	
💆🏼	Person, die eine Kopfmassage bekommt: mittelhelle Hautfarbe	Menschen & Körper	
💆🏽	Person, die eine Kopfmassage bekommt: mittlere Hautfarbe	Menschen & Körper	
💆🏾	Person, die eine Kopfmassage bekommt: mitteldunkle Hautfarbe	Menschen & Körper	
💆🏿	Person, die eine Kopfmassage bekommt: dunkle Hautfarbe	Menschen & Körper	
💆‍♂️	Mann, der eine Kopfmassage bekommt	Menschen & Körper	der eine Kopfmassage bekommt entspannen Kopfmassage Kopfschmerzen Mann Mann, der eine Kopfmassage bekommt Massage Salon
💆🏻‍♂️	Mann, der eine Kopfmassage bekommt: helle Hautfarbe	Menschen & Körper	
💆🏼‍♂️	Mann, der eine Kopfmassage bekommt: mittelhelle Hautfarbe	Menschen & Körper	
💆🏽‍♂️	Mann, der eine Kopfmassage bekommt: mittlere Hautfarbe	Menschen & Körper	
💆🏾‍♂️	Mann, der eine Kopfmassage bekommt: mitteldunkle Hautfarbe	Menschen & Körper	
💆🏿‍♂️	Mann, der eine Kopfmassage bekommt: dunkle Hautfarbe	Menschen & Körper	
💆‍♀️	Frau, die eine Kopfmassage bekommt	Menschen & Körper	Behandlung entspannen entspannend Frau Gesicht Kopf Kopfmassage Kopfschmerzen Kopfweh lindern Massage relaxen Salon Spa Therapie Verspannung
💆🏻‍♀️	Frau, die eine Kopfmassage bekommt: helle Hautfarbe	Menschen & Körper	
💆🏼‍♀️	Frau, die eine Kopfmassage bekommt: mittelhelle Hautfarbe	Menschen & Körper	
💆🏽‍♀️	Frau, die eine Kopfmassage bekommt: mittlere Hautfarbe	Menschen & Körper	
💆🏾‍♀️	Frau, die eine Kopfmassage bekommt: mitteldunkle Hautfarbe	Menschen & Körper	
💆🏿‍♀️	Frau, die eine Kopfmassage bekommt: dunkle Hautfarbe	Menschen & Körper	
💇	Person beim Haareschneiden	Menschen & Körper	Friseur Friseurin Friseuse Frisör Frisörin Frisur Haare Haarschnitt Person Person beim Haareschneiden Schere
💇🏻	Person beim Haareschneiden: helle Hautfarbe	Menschen & Körper	
💇🏼	Person beim Haareschneiden: mittelhelle Hautfarbe	Menschen & Körper	
💇🏽	Person beim Haareschneiden: mittlere Hautfarbe	Menschen & Körper	
💇🏾	Person beim Haareschneiden: mitteldunkle Hautfarbe	Menschen & Körper	
💇🏿	Person beim Haareschneiden: dunkle Hautfarbe	Menschen & Körper	
💇‍♂️	Mann beim Haareschneiden	Menschen & Körper	Friseur Frisur Haarschnitt Mann Mann beim Haareschneiden Salon Schere
💇🏻‍♂️	Mann beim Haareschneiden: helle Hautfarbe	Menschen & Körper	
💇🏼‍♂️	Mann beim Haareschneiden: mittelhelle Hautfarbe	Menschen & Körper	
💇🏽‍♂️	Mann beim Haareschneiden: mittlere Hautfarbe	Menschen & Körper	
💇🏾‍♂️	Mann beim Haareschneiden: mitteldunkle Hautfarbe	Menschen & Körper	
💇🏿‍♂️	Mann beim Haareschneiden: dunkle Hautfarbe	Menschen & Körper	
💇‍♀️	Frau beim Haareschneiden	Menschen & Körper	Frau Frau beim Haareschneiden Friseur Haarschnitt Schere
💇🏻‍♀️	Frau beim Haareschneiden: helle Hautfarbe	Menschen & Körper	
💇🏼‍♀️	Frau beim Haareschneiden: mittelhelle Hautfarbe	Menschen & Körper	
💇🏽‍♀️	Frau beim Haareschneiden: mittlere Hautfarbe	Menschen & Körper	
💇🏾‍♀️	Frau beim Haareschneiden: mitteldunkle Hautfarbe	Menschen & Körper	
💇🏿‍♀️	Frau beim Haareschneiden: dunkle Hautfarbe	Menschen & Körper	
🚶	Fußgänger(in)	Menschen & Körper	Fußgänger Fußgänger(in) Fußgängerin gehen gehend Person schlendern schlurfen wandern
🚶🏻	Fußgänger(in): helle Hautfarbe	Menschen & Körper	
🚶🏼	Fußgänger(in): mittelhelle Hautfarbe	Menschen & Körper	
🚶🏽	Fußgänger(in): mittlere Hautfarbe	Menschen & Körper	
🚶🏾	Fußgänger(in): mitteldunkle Hautfarbe	Menschen & Körper	
🚶🏿	Fußgänger(in): dunkle Hautfarbe	Menschen & Körper	
🚶‍♂️	Fußgänger	Menschen & Körper	Fußgänger gehen Mann Spaziergang
🚶🏻‍♂️	Fußgänger: helle Hautfarbe	Menschen & Körper	
🚶🏼‍♂️	Fußgänger: mittelhelle Hautfarbe	Menschen & Körper	
🚶🏽‍♂️	Fußgänger: mittlere Hautfarbe	Menschen & Körper	
🚶🏾‍♂️	Fußgänger: mitteldunkle Hautfarbe	Menschen & Körper	
🚶🏿‍♂️	Fußgänger: dunkle Hautfarbe	Menschen & Körper	
🚶‍♀️	Fußgängerin	Menschen & Körper	Frau Fußgängerin gehen Gehen Schlendern Spazieren Spaziergang
🚶🏻‍♀️	Fußgängerin: helle Hautfarbe	Menschen & Körper	
🚶🏼‍♀️	Fußgängerin: mittelhelle Hautfarbe	Menschen & Körper	
🚶🏽‍♀️	Fußgängerin: mittlere Hautfarbe	Menschen & Körper	
🚶🏾‍♀️	Fußgängerin: mitteldunkle Hautfarbe	Menschen & Körper	
🚶🏿‍♀️	Fußgängerin: dunkle Hautfarbe	Menschen & Körper	
🚶‍➡️	Fußgänger(in): nach rechts	Menschen & Körper	Fußgänger Fußgänger(in) Fußgängerin gehen gehend nach Person rechts schlendern schlurfen wandern
🚶🏻‍➡️	Fußgänger(in): helle Hautfarbe, nach rechts	Menschen & Körper	
🚶🏼‍➡️	Fußgänger(in): mittelhelle Hautfarbe, nach rechts	Menschen & Körper	
🚶🏽‍➡️	Fußgänger(in): mittlere Hautfarbe, nach rechts	Menschen & Körper	
🚶🏾‍➡️	Fußgänger(in): mitteldunkle Hautfarbe, nach rechts	Menschen & Körper	
🚶🏿‍➡️	Fußgänger(in): dunkle Hautfarbe, nach rechts	Menschen & Körper	
🚶‍♀️‍➡️	Fußgängerin: nach rechts	Menschen & Körper	Frau Fußgängerin gehen Gehen nach rechts Schlendern Spazieren Spaziergang
🚶🏻‍♀️‍➡️	Fußgängerin: helle Hautfarbe, nach rechts	Menschen & Körper	
🚶🏼‍♀️‍➡️	Fußgängerin: mittelhelle Hautfarbe, nach rechts	Menschen & Körper	
🚶🏽‍♀️‍➡️	Fußgängerin: mittlere Hautfarbe, nach rechts	Menschen & Körper	
🚶🏾‍♀️‍➡️	Fußgängerin: mitteldunkle Hautfarbe, nach rechts	Menschen & Körper	
🚶🏿‍♀️‍➡️	Fußgängerin: dunkle Hautfarbe, nach rechts	Menschen & Körper	
🚶‍♂️‍➡️	Fußgänger: nach rechts	Menschen & Körper	Fußgänger gehen Mann nach rechts Spaziergang
🚶🏻‍♂️‍➡️	Fußgänger: helle Hautfarbe, nach rechts	Menschen & Körper	
🚶🏼‍♂️‍➡️	Fußgänger: mittelhelle Hautfarbe, nach rechts	Menschen & Körper	
🚶🏽‍♂️‍➡️	Fußgänger: mittlere Hautfarbe, nach rechts	Menschen & Körper	
🚶🏾‍♂️‍➡️	Fußgänger: mitteldunkle Hautfarbe, nach rechts	Menschen & Körper	
🚶🏿‍♂️‍➡️	Fußgänger: dunkle Hautfarbe, nach rechts	Menschen & Körper	
🧍	stehende Person	Menschen & Körper	Mensch Person Stand stehen stehende Person
🧍🏻	stehende Person: helle Hautfarbe	Menschen & Körper	
🧍🏼	stehende Person: mittelhelle Hautfarbe	Menschen & Körper	
🧍🏽	stehende Person: mittlere Hautfarbe	Menschen & Körper	
🧍🏾	stehende Person: mitteldunkle Hautfarbe	Menschen & Körper	
🧍🏿	stehende Person: dunkle Hautfarbe	Menschen & Körper	
🧍‍♂️	stehender Mann	Menschen & Körper	Mann stehen stehender Mann
🧍🏻‍♂️	stehender Mann: helle Hautfarbe	Menschen & Körper	
🧍🏼‍♂️	stehender Mann: mittelhelle Hautfarbe	Menschen & Körper	
🧍🏽‍♂️	stehender Mann: mittlere Hautfarbe	Menschen & Körper	
🧍🏾‍♂️	stehender Mann: mitteldunkle Hautfarbe	Menschen & Körper	
🧍🏿‍♂️	stehender Mann: dunkle Hautfarbe	Menschen & Körper	
🧍‍♀️	stehende Frau	Menschen & Körper	Frau stehen stehende Frau
🧍🏻‍♀️	stehende Frau: helle Hautfarbe	Menschen & Körper	
🧍🏼‍♀️	stehende Frau: mittelhelle Hautfarbe	Menschen & Körper	
🧍🏽‍♀️	stehende Frau: mittlere Hautfarbe	Menschen & Körper	
🧍🏾‍♀️	stehende Frau: mitteldunkle Hautfarbe	Menschen & Körper	
🧍🏿‍♀️	stehende Frau: dunkle Hautfarbe	Menschen & Körper	
🧎	kniende Person	Menschen & Körper	Fersensitz knien kniend kniende Person Meditation meditieren Mensch Person Seiza Zazen
🧎🏻	kniende Person: helle Hautfarbe	Menschen & Körper	
🧎🏼	kniende Person: mittelhelle Hautfarbe	Menschen & Körper	
🧎🏽	kniende Person: mittlere Hautfarbe	Menschen & Körper	
🧎🏾	kniende Person: mitteldunkle Hautfarbe	Menschen & Körper	
🧎🏿	kniende Person: dunkle Hautfarbe	Menschen & Körper	
🧎‍♂️	kniender Mann	Menschen & Körper	kniend kniender Mann Mann
🧎🏻‍♂️	kniender Mann: helle Hautfarbe	Menschen & Körper	
🧎🏼‍♂️	kniender Mann: mittelhelle Hautfarbe	Menschen & Körper	
🧎🏽‍♂️	kniender Mann: mittlere Hautfarbe	Menschen & Körper	
🧎🏾‍♂️	kniender Mann: mitteldunkle Hautfarbe	Menschen & Körper	
🧎🏿‍♂️	kniender Mann: dunkle Hautfarbe	Menschen & Körper	
🧎‍♀️	kniende Frau	Menschen & Körper	Frau kniend kniende Frau
🧎🏻‍♀️	kniende Frau: helle Hautfarbe	Menschen & Körper	
🧎🏼‍♀️	kniende Frau: mittelhelle Hautfarbe	Menschen & Körper	
🧎🏽‍♀️	kniende Frau: mittlere Hautfarbe	Menschen & Körper	
🧎🏾‍♀️	kniende Frau: mitteldunkle Hautfarbe	Menschen & Körper	
🧎🏿‍♀️	kniende Frau: dunkle Hautfarbe	Menschen & Körper	
🧎‍➡️	kniende Person: nach rechts	Menschen & Körper	Fersensitz knien kniend kniende Person Meditation meditieren Mensch nach Person rechts Seiza Zazen
🧎🏻‍➡️	kniende Person: helle Hautfarbe, nach rechts	Menschen & Körper	
🧎🏼‍➡️	kniende Person: mittelhelle Hautfarbe, nach rechts	Menschen & Körper	
🧎🏽‍➡️	kniende Person: mittlere Hautfarbe, nach rechts	Menschen & Körper	
🧎🏾‍➡️	kniende Person: mitteldunkle Hautfarbe, nach rechts	Menschen & Körper	
🧎🏿‍➡️	kniende Person: dunkle Hautfarbe, nach rechts	Menschen & Körper	
🧎‍♀️‍➡️	kniende Frau: nach rechts	Menschen & Körper	Frau kniend kniende Frau nach rechts
🧎🏻‍♀️‍➡️	kniende Frau: helle Hautfarbe, nach rechts	Menschen & Körper	
🧎🏼‍♀️‍➡️	kniende Frau: mittelhelle Hautfarbe, nach rechts	Menschen & Körper	
🧎🏽‍♀️‍➡️	kniende Frau: mittlere Hautfarbe, nach rechts	Menschen & Körper	
🧎🏾‍♀️‍➡️	kniende Frau: mitteldunkle Hautfarbe, nach rechts	Menschen & Körper	
🧎🏿‍♀️‍➡️	kniende Frau: dunkle Hautfarbe, nach rechts	Menschen & Körper	
🧎‍♂️‍➡️	kniender Mann: nach rechts	Menschen & Körper	kniend kniender Mann Mann nach rechts
🧎🏻‍♂️‍➡️	kniender Mann: helle Hautfarbe, nach rechts	Menschen & Körper	
🧎🏼‍♂️‍➡️	kniender Mann: mittelhelle Hautfarbe, nach rechts	Menschen & Körper	
🧎🏽‍♂️‍➡️	kniender Mann: mittlere Hautfarbe, nach rechts	Menschen & Körper	
🧎🏾‍♂️‍➡️	kniender Mann: mitteldunkle Hautfarbe, nach rechts	Menschen & Körper	
🧎🏿‍♂️‍➡️	kniender Mann: dunkle Hautfarbe, nach rechts	Menschen & Körper	
🧑‍🦯	Person mit Langstock	Menschen & Körper	Barrierefreiheit blind Person mit Blindenstock Person mit Langstock
🧑🏻‍🦯	Person mit Langstock: helle Hautfarbe	Menschen & Körper	
🧑🏼‍🦯	Person mit Langstock: mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍🦯	Person mit Langstock: mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍🦯	Person mit Langstock: mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍🦯	Person mit Langstock: dunkle Hautfarbe	Menschen & Körper	
🧑‍🦯‍➡️	Person mit Langstock: nach rechts	Menschen & Körper	Barrierefreiheit blind nach Person mit Blindenstock Person mit Langstock rechts
🧑🏻‍🦯‍➡️	Person mit Langstock: helle Hautfarbe, nach rechts	Menschen & Körper	
🧑🏼‍🦯‍➡️	Person mit Langstock: mittelhelle Hautfarbe, nach rechts	Menschen & Körper	
🧑🏽‍🦯‍➡️	Person mit Langstock: mittlere Hautfarbe, nach rechts	Menschen & Körper	
🧑🏾‍🦯‍➡️	Person mit Langstock: mitteldunkle Hautfarbe, nach rechts	Menschen & Körper	
🧑🏿‍🦯‍➡️	Person mit Langstock: dunkle Hautfarbe, nach rechts	Menschen & Körper	
👨‍🦯	Mann mit Langstock	Menschen & Körper	Barrierefreiheit Behinderung blind Mann Mann mit Blindenstock Mann mit Gehstock Mann mit Langstock Mensch Person sehbehindert
👨🏻‍🦯	Mann mit Langstock: helle Hautfarbe	Menschen & Körper	
👨🏼‍🦯	Mann mit Langstock: mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍🦯	Mann mit Langstock: mittlere Hautfarbe	Menschen & Körper	
👨🏾‍🦯	Mann mit Langstock: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍🦯	Mann mit Langstock: dunkle Hautfarbe	Menschen & Körper	
👨‍🦯‍➡️	Mann mit Langstock: nach rechts	Menschen & Körper	Barrierefreiheit Behinderung blind Mann Mann mit Blindenstock Mann mit Gehstock Mann mit Langstock Mensch nach Person rechts sehbehindert
👨🏻‍🦯‍➡️	Mann mit Langstock: helle Hautfarbe, nach rechts	Menschen & Körper	
👨🏼‍🦯‍➡️	Mann mit Langstock: mittelhelle Hautfarbe, nach rechts	Menschen & Körper	
👨🏽‍🦯‍➡️	Mann mit Langstock: mittlere Hautfarbe, nach rechts	Menschen & Körper	
👨🏾‍🦯‍➡️	Mann mit Langstock: mitteldunkle Hautfarbe, nach rechts	Menschen & Körper	
👨🏿‍🦯‍➡️	Mann mit Langstock: dunkle Hautfarbe, nach rechts	Menschen & Körper	
👩‍🦯	Frau mit Langstock	Menschen & Körper	Barrierefreiheit Behinderung blind Frau Frau mit Blindenstock Frau mit Gehstock Frau mit Langstock Mensch Person
👩🏻‍🦯	Frau mit Langstock: helle Hautfarbe	Menschen & Körper	
👩🏼‍🦯	Frau mit Langstock: mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍🦯	Frau mit Langstock: mittlere Hautfarbe	Menschen & Körper	
👩🏾‍🦯	Frau mit Langstock: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍🦯	Frau mit Langstock: dunkle Hautfarbe	Menschen & Körper	
👩‍🦯‍➡️	Frau mit Langstock: nach rechts	Menschen & Körper	Barrierefreiheit Behinderung blind Frau Frau mit Blindenstock Frau mit Gehstock Frau mit Langstock Mensch nach Person rechts
👩🏻‍🦯‍➡️	Frau mit Langstock: helle Hautfarbe, nach rechts	Menschen & Körper	
👩🏼‍🦯‍➡️	Frau mit Langstock: mittelhelle Hautfarbe, nach rechts	Menschen & Körper	
👩🏽‍🦯‍➡️	Frau mit Langstock: mittlere Hautfarbe, nach rechts	Menschen & Körper	
👩🏾‍🦯‍➡️	Frau mit Langstock: mitteldunkle Hautfarbe, nach rechts	Menschen & Körper	
👩🏿‍🦯‍➡️	Frau mit Langstock: dunkle Hautfarbe, nach rechts	Menschen & Körper	
🧑‍🦼	Person in elektrischem Rollstuhl	Menschen & Körper	Barrierefreiheit Person in elektrischem Rollstuhl Rollstuhl
🧑🏻‍🦼	Person in elektrischem Rollstuhl: helle Hautfarbe	Menschen & Körper	
🧑🏼‍🦼	Person in elektrischem Rollstuhl: mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍🦼	Person in elektrischem Rollstuhl: mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍🦼	Person in elektrischem Rollstuhl: mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍🦼	Person in elektrischem Rollstuhl: dunkle Hautfarbe	Menschen & Körper	
🧑‍🦼‍➡️	Person in elektrischem Rollstuhl: nach rechts	Menschen & Körper	Barrierefreiheit nach Person in elektrischem Rollstuhl rechts Rollstuhl
🧑🏻‍🦼‍➡️	Person in elektrischem Rollstuhl: helle Hautfarbe, nach rechts	Menschen & Körper	
🧑🏼‍🦼‍➡️	Person in elektrischem Rollstuhl: mittelhelle Hautfarbe, nach rechts	Menschen & Körper	
🧑🏽‍🦼‍➡️	Person in elektrischem Rollstuhl: mittlere Hautfarbe, nach rechts	Menschen & Körper	
🧑🏾‍🦼‍➡️	Person in elektrischem Rollstuhl: mitteldunkle Hautfarbe, nach rechts	Menschen & Körper	
🧑🏿‍🦼‍➡️	Person in elektrischem Rollstuhl: dunkle Hautfarbe, nach rechts	Menschen & Körper	
👨‍🦼	Mann in elektrischem Rollstuhl	Menschen & Körper	Barrierefreiheit Behinderung Mann Mann in elektrischem Rollstuhl Mann in Rollstuhl Mensch Person Rollstuhl
👨🏻‍🦼	Mann in elektrischem Rollstuhl: helle Hautfarbe	Menschen & Körper	
👨🏼‍🦼	Mann in elektrischem Rollstuhl: mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍🦼	Mann in elektrischem Rollstuhl: mittlere Hautfarbe	Menschen & Körper	
👨🏾‍🦼	Mann in elektrischem Rollstuhl: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍🦼	Mann in elektrischem Rollstuhl: dunkle Hautfarbe	Menschen & Körper	
👨‍🦼‍➡️	Mann in elektrischem Rollstuhl: nach rechts	Menschen & Körper	Barrierefreiheit Behinderung Mann Mann in elektrischem Rollstuhl Mann in Rollstuhl Mensch nach Person rechts Rollstuhl
👨🏻‍🦼‍➡️	Mann in elektrischem Rollstuhl: helle Hautfarbe, nach rechts	Menschen & Körper	
👨🏼‍🦼‍➡️	Mann in elektrischem Rollstuhl: mittelhelle Hautfarbe, nach rechts	Menschen & Körper	
👨🏽‍🦼‍➡️	Mann in elektrischem Rollstuhl: mittlere Hautfarbe, nach rechts	Menschen & Körper	
👨🏾‍🦼‍➡️	Mann in elektrischem Rollstuhl: mitteldunkle Hautfarbe, nach rechts	Menschen & Körper	
👨🏿‍🦼‍➡️	Mann in elektrischem Rollstuhl: dunkle Hautfarbe, nach rechts	Menschen & Körper	
👩‍🦼	Frau in elektrischem Rollstuhl	Menschen & Körper	Barrierefreiheit Behinderung Frau Frau in elektrischem Rollstuhl Frau in Rollstuhl Mensch Person Rollstuhl
👩🏻‍🦼	Frau in elektrischem Rollstuhl: helle Hautfarbe	Menschen & Körper	
👩🏼‍🦼	Frau in elektrischem Rollstuhl: mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍🦼	Frau in elektrischem Rollstuhl: mittlere Hautfarbe	Menschen & Körper	
👩🏾‍🦼	Frau in elektrischem Rollstuhl: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍🦼	Frau in elektrischem Rollstuhl: dunkle Hautfarbe	Menschen & Körper	
👩‍🦼‍➡️	Frau in elektrischem Rollstuhl: nach rechts	Menschen & Körper	Barrierefreiheit Behinderung Frau Frau in elektrischem Rollstuhl Frau in Rollstuhl Mensch nach Person rechts Rollstuhl
👩🏻‍🦼‍➡️	Frau in elektrischem Rollstuhl: helle Hautfarbe, nach rechts	Menschen & Körper	
👩🏼‍🦼‍➡️	Frau in elektrischem Rollstuhl: mittelhelle Hautfarbe, nach rechts	Menschen & Körper	
👩🏽‍🦼‍➡️	Frau in elektrischem Rollstuhl: mittlere Hautfarbe, nach rechts	Menschen & Körper	
👩🏾‍🦼‍➡️	Frau in elektrischem Rollstuhl: mitteldunkle Hautfarbe, nach rechts	Menschen & Körper	
👩🏿‍🦼‍➡️	Frau in elektrischem Rollstuhl: dunkle Hautfarbe, nach rechts	Menschen & Körper	
🧑‍🦽	Person in manuellem Rollstuhl	Menschen & Körper	Barrierefreiheit Person in manuellem Rollstuhl Rollstuhl
🧑🏻‍🦽	Person in manuellem Rollstuhl: helle Hautfarbe	Menschen & Körper	
🧑🏼‍🦽	Person in manuellem Rollstuhl: mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍🦽	Person in manuellem Rollstuhl: mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍🦽	Person in manuellem Rollstuhl: mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍🦽	Person in manuellem Rollstuhl: dunkle Hautfarbe	Menschen & Körper	
🧑‍🦽‍➡️	Person in manuellem Rollstuhl: nach rechts	Menschen & Körper	Barrierefreiheit nach Person in manuellem Rollstuhl rechts Rollstuhl
🧑🏻‍🦽‍➡️	Person in manuellem Rollstuhl: helle Hautfarbe, nach rechts	Menschen & Körper	
🧑🏼‍🦽‍➡️	Person in manuellem Rollstuhl: mittelhelle Hautfarbe, nach rechts	Menschen & Körper	
🧑🏽‍🦽‍➡️	Person in manuellem Rollstuhl: mittlere Hautfarbe, nach rechts	Menschen & Körper	
🧑🏾‍🦽‍➡️	Person in manuellem Rollstuhl: mitteldunkle Hautfarbe, nach rechts	Menschen & Körper	
🧑🏿‍🦽‍➡️	Person in manuellem Rollstuhl: dunkle Hautfarbe, nach rechts	Menschen & Körper	
👨‍🦽	Mann in manuellem Rollstuhl	Menschen & Körper	Barrierefreiheit Behinderung Mann Mann in manuellem Rollstuhl Mann in Rollstuhl Mensch Person Rollstuhl
👨🏻‍🦽	Mann in manuellem Rollstuhl: helle Hautfarbe	Menschen & Körper	
👨🏼‍🦽	Mann in manuellem Rollstuhl: mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍🦽	Mann in manuellem Rollstuhl: mittlere Hautfarbe	Menschen & Körper	
👨🏾‍🦽	Mann in manuellem Rollstuhl: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍🦽	Mann in manuellem Rollstuhl: dunkle Hautfarbe	Menschen & Körper	
👨‍🦽‍➡️	Mann in manuellem Rollstuhl: nach rechts	Menschen & Körper	Barrierefreiheit Behinderung Mann Mann in manuellem Rollstuhl Mann in Rollstuhl Mensch nach Person rechts Rollstuhl
👨🏻‍🦽‍➡️	Mann in manuellem Rollstuhl: helle Hautfarbe, nach rechts	Menschen & Körper	
👨🏼‍🦽‍➡️	Mann in manuellem Rollstuhl: mittelhelle Hautfarbe, nach rechts	Menschen & Körper	
👨🏽‍🦽‍➡️	Mann in manuellem Rollstuhl: mittlere Hautfarbe, nach rechts	Menschen & Körper	
👨🏾‍🦽‍➡️	Mann in manuellem Rollstuhl: mitteldunkle Hautfarbe, nach rechts	Menschen & Körper	
👨🏿‍🦽‍➡️	Mann in manuellem Rollstuhl: dunkle Hautfarbe, nach rechts	Menschen & Körper	
👩‍🦽	Frau in manuellem Rollstuhl	Menschen & Körper	Barrierefreiheit Behinderung Frau Frau in manuellem Rollstuhl Frau in Rollstuhl Mensch Person Rollstuhl
👩🏻‍🦽	Frau in manuellem Rollstuhl: helle Hautfarbe	Menschen & Körper	
👩🏼‍🦽	Frau in manuellem Rollstuhl: mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍🦽	Frau in manuellem Rollstuhl: mittlere Hautfarbe	Menschen & Körper	
👩🏾‍🦽	Frau in manuellem Rollstuhl: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍🦽	Frau in manuellem Rollstuhl: dunkle Hautfarbe	Menschen & Körper	
👩‍🦽‍➡️	Frau in manuellem Rollstuhl: nach rechts	Menschen & Körper	Barrierefreiheit Behinderung Frau Frau in manuellem Rollstuhl Frau in Rollstuhl Mensch nach Person rechts Rollstuhl
👩🏻‍🦽‍➡️	Frau in manuellem Rollstuhl: helle Hautfarbe, nach rechts	Menschen & Körper	
👩🏼‍🦽‍➡️	Frau in manuellem Rollstuhl: mittelhelle Hautfarbe, nach rechts	Menschen & Körper	
👩🏽‍🦽‍➡️	Frau in manuellem Rollstuhl: mittlere Hautfarbe, nach rechts	Menschen & Körper	
👩🏾‍🦽‍➡️	Frau in manuellem Rollstuhl: mitteldunkle Hautfarbe, nach rechts	Menschen & Körper	
👩🏿‍🦽‍➡️	Frau in manuellem Rollstuhl: dunkle Hautfarbe, nach rechts	Menschen & Körper	
🏃	laufende Person	Menschen & Körper	eilig joggen laufen Laufen laufende Person Läufer Läuferin Marathon Person rennen schnell Sport
🏃🏻	laufende Person: helle Hautfarbe	Menschen & Körper	
🏃🏼	laufende Person: mittelhelle Hautfarbe	Menschen & Körper	
🏃🏽	laufende Person: mittlere Hautfarbe	Menschen & Körper	
🏃🏾	laufende Person: mitteldunkle Hautfarbe	Menschen & Körper	
🏃🏿	laufende Person: dunkle Hautfarbe	Menschen & Körper	
🏃‍♂️	laufender Mann	Menschen & Körper	joggen Jogger laufen laufender Mann Marathon
🏃🏻‍♂️	laufender Mann: helle Hautfarbe	Menschen & Körper	
🏃🏼‍♂️	laufender Mann: mittelhelle Hautfarbe	Menschen & Körper	
🏃🏽‍♂️	laufender Mann: mittlere Hautfarbe	Menschen & Körper	
🏃🏾‍♂️	laufender Mann: mitteldunkle Hautfarbe	Menschen & Körper	
🏃🏿‍♂️	laufender Mann: dunkle Hautfarbe	Menschen & Körper	
🏃‍♀️	laufende Frau	Menschen & Körper	Athlet Athletin Frau joggen Joggerin laufen Laufen laufende Frau Läufer Läuferin Marathon rennen Renner Rennerin rennt schell
🏃🏻‍♀️	laufende Frau: helle Hautfarbe	Menschen & Körper	
🏃🏼‍♀️	laufende Frau: mittelhelle Hautfarbe	Menschen & Körper	
🏃🏽‍♀️	laufende Frau: mittlere Hautfarbe	Menschen & Körper	
🏃🏾‍♀️	laufende Frau: mitteldunkle Hautfarbe	Menschen & Körper	
🏃🏿‍♀️	laufende Frau: dunkle Hautfarbe	Menschen & Körper	
🏃‍➡️	laufende Person: nach rechts	Menschen & Körper	eilig joggen laufen Laufen laufende Person Läufer Läuferin Marathon nach Person rechts rennen schnell Sport
🏃🏻‍➡️	laufende Person: helle Hautfarbe, nach rechts	Menschen & Körper	
🏃🏼‍➡️	laufende Person: mittelhelle Hautfarbe, nach rechts	Menschen & Körper	
🏃🏽‍➡️	laufende Person: mittlere Hautfarbe, nach rechts	Menschen & Körper	
🏃🏾‍➡️	laufende Person: mitteldunkle Hautfarbe, nach rechts	Menschen & Körper	
🏃🏿‍➡️	laufende Person: dunkle Hautfarbe, nach rechts	Menschen & Körper	
🏃‍♀️‍➡️	laufende Frau: nach rechts	Menschen & Körper	Athlet Athletin Frau joggen Joggerin laufen Laufen laufende Frau Läufer Läuferin Marathon nach rechts rennen Renner Rennerin rennt schell
🏃🏻‍♀️‍➡️	laufende Frau: helle Hautfarbe, nach rechts	Menschen & Körper	
🏃🏼‍♀️‍➡️	laufende Frau: mittelhelle Hautfarbe, nach rechts	Menschen & Körper	
🏃🏽‍♀️‍➡️	laufende Frau: mittlere Hautfarbe, nach rechts	Menschen & Körper	
🏃🏾‍♀️‍➡️	laufende Frau: mitteldunkle Hautfarbe, nach rechts	Menschen & Körper	
🏃🏿‍♀️‍➡️	laufende Frau: dunkle Hautfarbe, nach rechts	Menschen & Körper	
🏃‍♂️‍➡️	laufender Mann: nach rechts	Menschen & Körper	joggen Jogger laufen laufender Mann Marathon nach rechts
🏃🏻‍♂️‍➡️	laufender Mann: helle Hautfarbe, nach rechts	Menschen & Körper	
🏃🏼‍♂️‍➡️	laufender Mann: mittelhelle Hautfarbe, nach rechts	Menschen & Körper	
🏃🏽‍♂️‍➡️	laufender Mann: mittlere Hautfarbe, nach rechts	Menschen & Körper	
🏃🏾‍♂️‍➡️	laufender Mann: mitteldunkle Hautfarbe, nach rechts	Menschen & Körper	
🏃🏿‍♂️‍➡️	laufender Mann: dunkle Hautfarbe, nach rechts	Menschen & Körper	
🧑‍🩰	Balletttänzerin	Menschen & Körper	Ballett Tänzerin
🧑🏻‍🩰	Balletttänzerin: helle Hautfarbe	Menschen & Körper	
🧑🏼‍🩰	Balletttänzerin: mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍🩰	Balletttänzerin: mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍🩰	Balletttänzerin: mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍🩰	Balletttänzerin: dunkle Hautfarbe	Menschen & Körper	
💃	tanzende Frau	Menschen & Körper	elegant festlich Flair Flamenco Frau Salsa Schwung Tango Tanz Tanzen Tänzerin
💃🏻	tanzende Frau: helle Hautfarbe	Menschen & Körper	
💃🏼	tanzende Frau: mittelhelle Hautfarbe	Menschen & Körper	
💃🏽	tanzende Frau: mittlere Hautfarbe	Menschen & Körper	
💃🏾	tanzende Frau: mitteldunkle Hautfarbe	Menschen & Körper	
💃🏿	tanzende Frau: dunkle Hautfarbe	Menschen & Körper	
🕺	tanzender Mann	Menschen & Körper	elegant festlich Flair Flamenco Mann Salsa Schwung Tango Tanz Tanzen Tänzer
🕺🏻	tanzender Mann: helle Hautfarbe	Menschen & Körper	
🕺🏼	tanzender Mann: mittelhelle Hautfarbe	Menschen & Körper	
🕺🏽	tanzender Mann: mittlere Hautfarbe	Menschen & Körper	
🕺🏾	tanzender Mann: mitteldunkle Hautfarbe	Menschen & Körper	
🕺🏿	tanzender Mann: dunkle Hautfarbe	Menschen & Körper	
🕴️	schwebender Mann im Anzug	Menschen & Körper	Anzug geschäftlich Mann schwebender Mann im Anzug Schwebender Mann im Anzug
🕴🏻	schwebender Mann im Anzug: helle Hautfarbe	Menschen & Körper	
🕴🏼	schwebender Mann im Anzug: mittelhelle Hautfarbe	Menschen & Körper	
🕴🏽	schwebender Mann im Anzug: mittlere Hautfarbe	Menschen & Körper	
🕴🏾	schwebender Mann im Anzug: mitteldunkle Hautfarbe	Menschen & Körper	
🕴🏿	schwebender Mann im Anzug: dunkle Hautfarbe	Menschen & Körper	
👯	Personen mit Hasenohren	Menschen & Körper	Bunny Bunnys doppelt Hasenohren Leute Party Person Personen mit Hasenohren seelenverwandt Tanzen Tänzerinnen Zwillinge
👯🏻	Personen mit Hasenohren: helle Hautfarbe	Menschen & Körper	
👯🏼	Personen mit Hasenohren: mittelhelle Hautfarbe	Menschen & Körper	
👯🏽	Personen mit Hasenohren: mittlere Hautfarbe	Menschen & Körper	
👯🏾	Personen mit Hasenohren: mitteldunkle Hautfarbe	Menschen & Körper	
👯🏿	Personen mit Hasenohren: dunkle Hautfarbe	Menschen & Körper	
👯‍♂️	Männer mit Hasenohren	Menschen & Körper	Bunnys Hasenohren Männer Männer mit Hasenohren Party tanzen Zwillinge
👯🏻‍♂️	Männer mit Hasenohren: helle Hautfarbe	Menschen & Körper	
👯🏼‍♂️	Männer mit Hasenohren: mittelhelle Hautfarbe	Menschen & Körper	
👯🏽‍♂️	Männer mit Hasenohren: mittlere Hautfarbe	Menschen & Körper	
👯🏾‍♂️	Männer mit Hasenohren: mitteldunkle Hautfarbe	Menschen & Körper	
👯🏿‍♂️	Männer mit Hasenohren: dunkle Hautfarbe	Menschen & Körper	
👯‍♀️	Frauen mit Hasenohren	Menschen & Körper	Bunnys Frauen Frauen mit Hasenohren Hasenohren Party
👯🏻‍♀️	Frauen mit Hasenohren: helle Hautfarbe	Menschen & Körper	
👯🏼‍♀️	Frauen mit Hasenohren: mittelhelle Hautfarbe	Menschen & Körper	
👯🏽‍♀️	Frauen mit Hasenohren: mittlere Hautfarbe	Menschen & Körper	
👯🏾‍♀️	Frauen mit Hasenohren: mitteldunkle Hautfarbe	Menschen & Körper	
👯🏿‍♀️	Frauen mit Hasenohren: dunkle Hautfarbe	Menschen & Körper	
🧑🏻‍🐰‍🧑🏼	Personen mit Hasenohren: helle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
🧑🏻‍🐰‍🧑🏽	Personen mit Hasenohren: helle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
🧑🏻‍🐰‍🧑🏾	Personen mit Hasenohren: helle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏻‍🐰‍🧑🏿	Personen mit Hasenohren: helle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
🧑🏼‍🐰‍🧑🏻	Personen mit Hasenohren: mittelhelle Hautfarbe, helle Hautfarbe	Menschen & Körper	
🧑🏼‍🐰‍🧑🏽	Personen mit Hasenohren: mittelhelle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
🧑🏼‍🐰‍🧑🏾	Personen mit Hasenohren: mittelhelle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏼‍🐰‍🧑🏿	Personen mit Hasenohren: mittelhelle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
🧑🏽‍🐰‍🧑🏻	Personen mit Hasenohren: mittlere Hautfarbe, helle Hautfarbe	Menschen & Körper	
🧑🏽‍🐰‍🧑🏼	Personen mit Hasenohren: mittlere Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍🐰‍🧑🏾	Personen mit Hasenohren: mittlere Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏽‍🐰‍🧑🏿	Personen mit Hasenohren: mittlere Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
🧑🏾‍🐰‍🧑🏻	Personen mit Hasenohren: mitteldunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
🧑🏾‍🐰‍🧑🏼	Personen mit Hasenohren: mitteldunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
🧑🏾‍🐰‍🧑🏽	Personen mit Hasenohren: mitteldunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍🐰‍🧑🏿	Personen mit Hasenohren: mitteldunkle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
🧑🏿‍🐰‍🧑🏻	Personen mit Hasenohren: dunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
🧑🏿‍🐰‍🧑🏼	Personen mit Hasenohren: dunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
🧑🏿‍🐰‍🧑🏽	Personen mit Hasenohren: dunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
🧑🏿‍🐰‍🧑🏾	Personen mit Hasenohren: dunkle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👨🏻‍🐰‍👨🏼	Männer mit Hasenohren: helle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👨🏻‍🐰‍👨🏽	Männer mit Hasenohren: helle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👨🏻‍🐰‍👨🏾	Männer mit Hasenohren: helle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👨🏻‍🐰‍👨🏿	Männer mit Hasenohren: helle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👨🏼‍🐰‍👨🏻	Männer mit Hasenohren: mittelhelle Hautfarbe, helle Hautfarbe	Menschen & Körper	
👨🏼‍🐰‍👨🏽	Männer mit Hasenohren: mittelhelle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👨🏼‍🐰‍👨🏾	Männer mit Hasenohren: mittelhelle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👨🏼‍🐰‍👨🏿	Männer mit Hasenohren: mittelhelle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👨🏽‍🐰‍👨🏻	Männer mit Hasenohren: mittlere Hautfarbe, helle Hautfarbe	Menschen & Körper	
👨🏽‍🐰‍👨🏼	Männer mit Hasenohren: mittlere Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍🐰‍👨🏾	Männer mit Hasenohren: mittlere Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👨🏽‍🐰‍👨🏿	Männer mit Hasenohren: mittlere Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👨🏾‍🐰‍👨🏻	Männer mit Hasenohren: mitteldunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
👨🏾‍🐰‍👨🏼	Männer mit Hasenohren: mitteldunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👨🏾‍🐰‍👨🏽	Männer mit Hasenohren: mitteldunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👨🏾‍🐰‍👨🏿	Männer mit Hasenohren: mitteldunkle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👨🏿‍🐰‍👨🏻	Männer mit Hasenohren: dunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
👨🏿‍🐰‍👨🏼	Männer mit Hasenohren: dunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👨🏿‍🐰‍👨🏽	Männer mit Hasenohren: dunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👨🏿‍🐰‍👨🏾	Männer mit Hasenohren: dunkle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👩🏻‍🐰‍👩🏼	Frauen mit Hasenohren: helle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👩🏻‍🐰‍👩🏽	Frauen mit Hasenohren: helle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👩🏻‍🐰‍👩🏾	Frauen mit Hasenohren: helle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👩🏻‍🐰‍👩🏿	Frauen mit Hasenohren: helle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👩🏼‍🐰‍👩🏻	Frauen mit Hasenohren: mittelhelle Hautfarbe, helle Hautfarbe	Menschen & Körper	
👩🏼‍🐰‍👩🏽	Frauen mit Hasenohren: mittelhelle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👩🏼‍🐰‍👩🏾	Frauen mit Hasenohren: mittelhelle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👩🏼‍🐰‍👩🏿	Frauen mit Hasenohren: mittelhelle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👩🏽‍🐰‍👩🏻	Frauen mit Hasenohren: mittlere Hautfarbe, helle Hautfarbe	Menschen & Körper	
👩🏽‍🐰‍👩🏼	Frauen mit Hasenohren: mittlere Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍🐰‍👩🏾	Frauen mit Hasenohren: mittlere Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👩🏽‍🐰‍👩🏿	Frauen mit Hasenohren: mittlere Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👩🏾‍🐰‍👩🏻	Frauen mit Hasenohren: mitteldunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
👩🏾‍🐰‍👩🏼	Frauen mit Hasenohren: mitteldunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👩🏾‍🐰‍👩🏽	Frauen mit Hasenohren: mitteldunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👩🏾‍🐰‍👩🏿	Frauen mit Hasenohren: mitteldunkle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👩🏿‍🐰‍👩🏻	Frauen mit Hasenohren: dunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
👩🏿‍🐰‍👩🏼	Frauen mit Hasenohren: dunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👩🏿‍🐰‍👩🏽	Frauen mit Hasenohren: dunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👩🏿‍🐰‍👩🏾	Frauen mit Hasenohren: dunkle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
🧖	Person in Dampfsauna	Menschen & Körper	abschalten Dampfbad Dampfsauna entspannen Frau luxuriös Person Person in Dampfsauna Relaxen Sauna Spa
🧖🏻	Person in Dampfsauna: helle Hautfarbe	Menschen & Körper	
🧖🏼	Person in Dampfsauna: mittelhelle Hautfarbe	Menschen & Körper	
🧖🏽	Person in Dampfsauna: mittlere Hautfarbe	Menschen & Körper	
🧖🏾	Person in Dampfsauna: mitteldunkle Hautfarbe	Menschen & Körper	
🧖🏿	Person in Dampfsauna: dunkle Hautfarbe	Menschen & Körper	
🧖‍♂️	Mann in Dampfsauna	Menschen & Körper	Dampfsauna Mann in Dampfsauna Sauna
🧖🏻‍♂️	Mann in Dampfsauna: helle Hautfarbe	Menschen & Körper	
🧖🏼‍♂️	Mann in Dampfsauna: mittelhelle Hautfarbe	Menschen & Körper	
🧖🏽‍♂️	Mann in Dampfsauna: mittlere Hautfarbe	Menschen & Körper	
🧖🏾‍♂️	Mann in Dampfsauna: mitteldunkle Hautfarbe	Menschen & Körper	
🧖🏿‍♂️	Mann in Dampfsauna: dunkle Hautfarbe	Menschen & Körper	
🧖‍♀️	Frau in Dampfsauna	Menschen & Körper	Dampfsauna Frau in Dampfsauna Sauna
🧖🏻‍♀️	Frau in Dampfsauna: helle Hautfarbe	Menschen & Körper	
🧖🏼‍♀️	Frau in Dampfsauna: mittelhelle Hautfarbe	Menschen & Körper	
🧖🏽‍♀️	Frau in Dampfsauna: mittlere Hautfarbe	Menschen & Körper	
🧖🏾‍♀️	Frau in Dampfsauna: mitteldunkle Hautfarbe	Menschen & Körper	
🧖🏿‍♀️	Frau in Dampfsauna: dunkle Hautfarbe	Menschen & Körper	
🧗	Bergsteiger(in)	Menschen & Körper	Bergsteiger Bergsteiger(in) Fels Kletterer klettern Person Sport
🧗🏻	Bergsteiger(in): helle Hautfarbe	Menschen & Körper	
🧗🏼	Bergsteiger(in): mittelhelle Hautfarbe	Menschen & Körper	
🧗🏽	Bergsteiger(in): mittlere Hautfarbe	Menschen & Körper	
🧗🏾	Bergsteiger(in): mitteldunkle Hautfarbe	Menschen & Körper	
🧗🏿	Bergsteiger(in): dunkle Hautfarbe	Menschen & Körper	
🧗‍♂️	Bergsteiger	Menschen & Körper	Bergsteiger
🧗🏻‍♂️	Bergsteiger: helle Hautfarbe	Menschen & Körper	
🧗🏼‍♂️	Bergsteiger: mittelhelle Hautfarbe	Menschen & Körper	
🧗🏽‍♂️	Bergsteiger: mittlere Hautfarbe	Menschen & Körper	
🧗🏾‍♂️	Bergsteiger: mitteldunkle Hautfarbe	Menschen & Körper	
🧗🏿‍♂️	Bergsteiger: dunkle Hautfarbe	Menschen & Körper	
🧗‍♀️	Bergsteigerin	Menschen & Körper	Bergsteiger Bergsteigerin
🧗🏻‍♀️	Bergsteigerin: helle Hautfarbe	Menschen & Körper	
🧗🏼‍♀️	Bergsteigerin: mittelhelle Hautfarbe	Menschen & Körper	
🧗🏽‍♀️	Bergsteigerin: mittlere Hautfarbe	Menschen & Körper	
🧗🏾‍♀️	Bergsteigerin: mitteldunkle Hautfarbe	Menschen & Körper	
🧗🏿‍♀️	Bergsteigerin: dunkle Hautfarbe	Menschen & Körper	
🤺	Fechter(in)	Menschen & Körper	fechten Fechter Fechter(in) Schwert Sport
🏇	Pferderennen	Menschen & Körper	Jockey auf Pferd Pferderennen schnell Sport um die Wette wetten
🏇🏻	Pferderennen: helle Hautfarbe	Menschen & Körper	
🏇🏼	Pferderennen: mittelhelle Hautfarbe	Menschen & Körper	
🏇🏽	Pferderennen: mittlere Hautfarbe	Menschen & Körper	
🏇🏾	Pferderennen: mitteldunkle Hautfarbe	Menschen & Körper	
🏇🏿	Pferderennen: dunkle Hautfarbe	Menschen & Körper	
⛷️	Skifahrer(in)	Menschen & Körper	Schnee Ski Skifahrer Skifahrer(in) Skifahrerin Sport
🏂	Snowboarder(in)	Menschen & Körper	Snowboard Snowboarden Snowboarder Snowboarder(in) Snowboarderin Sport
🏂🏻	Snowboarder(in): helle Hautfarbe	Menschen & Körper	
🏂🏼	Snowboarder(in): mittelhelle Hautfarbe	Menschen & Körper	
🏂🏽	Snowboarder(in): mittlere Hautfarbe	Menschen & Körper	
🏂🏾	Snowboarder(in): mitteldunkle Hautfarbe	Menschen & Körper	
🏂🏿	Snowboarder(in): dunkle Hautfarbe	Menschen & Körper	
🏌️	Golfer(in)	Menschen & Körper	Abschlagplatz Golf Golfer Golfer(in) Golferin Golfspieler Golfspielerin Person Sport Sportler Sportlerin
🏌🏻	Golfer(in): helle Hautfarbe	Menschen & Körper	
🏌🏼	Golfer(in): mittelhelle Hautfarbe	Menschen & Körper	
🏌🏽	Golfer(in): mittlere Hautfarbe	Menschen & Körper	
🏌🏾	Golfer(in): mitteldunkle Hautfarbe	Menschen & Körper	
🏌🏿	Golfer(in): dunkle Hautfarbe	Menschen & Körper	
🏌️‍♂️	Golfer	Menschen & Körper	Golf golfen Golfer Golfspieler Mann
🏌🏻‍♂️	Golfer: helle Hautfarbe	Menschen & Körper	
🏌🏼‍♂️	Golfer: mittelhelle Hautfarbe	Menschen & Körper	
🏌🏽‍♂️	Golfer: mittlere Hautfarbe	Menschen & Körper	
🏌🏾‍♂️	Golfer: mitteldunkle Hautfarbe	Menschen & Körper	
🏌🏿‍♂️	Golfer: dunkle Hautfarbe	Menschen & Körper	
🏌️‍♀️	Golferin	Menschen & Körper	Frau Golf golfen Golferin Golfspielerin
🏌🏻‍♀️	Golferin: helle Hautfarbe	Menschen & Körper	
🏌🏼‍♀️	Golferin: mittelhelle Hautfarbe	Menschen & Körper	
🏌🏽‍♀️	Golferin: mittlere Hautfarbe	Menschen & Körper	
🏌🏾‍♀️	Golferin: mitteldunkle Hautfarbe	Menschen & Körper	
🏌🏿‍♀️	Golferin: dunkle Hautfarbe	Menschen & Körper	
🏄	Surfer(in)	Menschen & Körper	Person Sport Surfboard Surfbrett Surfen Surfer Surfer(in) Surferin Wassersport Wellenreiten Wellenreiter Wellenreiterin
🏄🏻	Surfer(in): helle Hautfarbe	Menschen & Körper	
🏄🏼	Surfer(in): mittelhelle Hautfarbe	Menschen & Körper	
🏄🏽	Surfer(in): mittlere Hautfarbe	Menschen & Körper	
🏄🏾	Surfer(in): mitteldunkle Hautfarbe	Menschen & Körper	
🏄🏿	Surfer(in): dunkle Hautfarbe	Menschen & Körper	
🏄‍♂️	Surfer	Menschen & Körper	Mann Surfer Wellenreiten
🏄🏻‍♂️	Surfer: helle Hautfarbe	Menschen & Körper	
🏄🏼‍♂️	Surfer: mittelhelle Hautfarbe	Menschen & Körper	
🏄🏽‍♂️	Surfer: mittlere Hautfarbe	Menschen & Körper	
🏄🏾‍♂️	Surfer: mitteldunkle Hautfarbe	Menschen & Körper	
🏄🏿‍♂️	Surfer: dunkle Hautfarbe	Menschen & Körper	
🏄‍♀️	Surferin	Menschen & Körper	Frau Sport Strand Surf Surfbrett Surferin Wellen Wellenreiten
🏄🏻‍♀️	Surferin: helle Hautfarbe	Menschen & Körper	
🏄🏼‍♀️	Surferin: mittelhelle Hautfarbe	Menschen & Körper	
🏄🏽‍♀️	Surferin: mittlere Hautfarbe	Menschen & Körper	
🏄🏾‍♀️	Surferin: mitteldunkle Hautfarbe	Menschen & Körper	
🏄🏿‍♀️	Surferin: dunkle Hautfarbe	Menschen & Körper	
🚣	Person im Ruderboot	Menschen & Körper	Angeln Boot Kanu Paddel Person Person im Ruderboot Ruderboot Rudern Sport
🚣🏻	Person im Ruderboot: helle Hautfarbe	Menschen & Körper	
🚣🏼	Person im Ruderboot: mittelhelle Hautfarbe	Menschen & Körper	
🚣🏽	Person im Ruderboot: mittlere Hautfarbe	Menschen & Körper	
🚣🏾	Person im Ruderboot: mitteldunkle Hautfarbe	Menschen & Körper	
🚣🏿	Person im Ruderboot: dunkle Hautfarbe	Menschen & Körper	
🚣‍♂️	Mann im Ruderboot	Menschen & Körper	Boot Mann Mann im Ruderboot rudern
🚣🏻‍♂️	Mann im Ruderboot: helle Hautfarbe	Menschen & Körper	
🚣🏼‍♂️	Mann im Ruderboot: mittelhelle Hautfarbe	Menschen & Körper	
🚣🏽‍♂️	Mann im Ruderboot: mittlere Hautfarbe	Menschen & Körper	
🚣🏾‍♂️	Mann im Ruderboot: mitteldunkle Hautfarbe	Menschen & Körper	
🚣🏿‍♂️	Mann im Ruderboot: dunkle Hautfarbe	Menschen & Körper	
🚣‍♀️	Frau im Ruderboot	Menschen & Körper	Boot Bootfahrerin Frau Frau im Ruderboot Ruder Ruderin rudern Rudern See
🚣🏻‍♀️	Frau im Ruderboot: helle Hautfarbe	Menschen & Körper	
🚣🏼‍♀️	Frau im Ruderboot: mittelhelle Hautfarbe	Menschen & Körper	
🚣🏽‍♀️	Frau im Ruderboot: mittlere Hautfarbe	Menschen & Körper	
🚣🏾‍♀️	Frau im Ruderboot: mitteldunkle Hautfarbe	Menschen & Körper	
🚣🏿‍♀️	Frau im Ruderboot: dunkle Hautfarbe	Menschen & Körper	
🏊	Schwimmer(in)	Menschen & Körper	Kraulen Person Pool Schwimmbecken Schwimmen Schwimmer Schwimmer(in) Schwimmerin Sport Triathlon Wasser
🏊🏻	Schwimmer(in): helle Hautfarbe	Menschen & Körper	
🏊🏼	Schwimmer(in): mittelhelle Hautfarbe	Menschen & Körper	
🏊🏽	Schwimmer(in): mittlere Hautfarbe	Menschen & Körper	
🏊🏾	Schwimmer(in): mitteldunkle Hautfarbe	Menschen & Körper	
🏊🏿	Schwimmer(in): dunkle Hautfarbe	Menschen & Körper	
🏊‍♂️	Schwimmer	Menschen & Körper	kraulen Pool Schwimmbad schwimmen Schwimmer
🏊🏻‍♂️	Schwimmer: helle Hautfarbe	Menschen & Körper	
🏊🏼‍♂️	Schwimmer: mittelhelle Hautfarbe	Menschen & Körper	
🏊🏽‍♂️	Schwimmer: mittlere Hautfarbe	Menschen & Körper	
🏊🏾‍♂️	Schwimmer: mitteldunkle Hautfarbe	Menschen & Körper	
🏊🏿‍♂️	Schwimmer: dunkle Hautfarbe	Menschen & Körper	
🏊‍♀️	Schwimmerin	Menschen & Körper	Frau kraulen Pool Schwimmbad schwimmen Schwimmerin Sport
🏊🏻‍♀️	Schwimmerin: helle Hautfarbe	Menschen & Körper	
🏊🏼‍♀️	Schwimmerin: mittelhelle Hautfarbe	Menschen & Körper	
🏊🏽‍♀️	Schwimmerin: mittlere Hautfarbe	Menschen & Körper	
🏊🏾‍♀️	Schwimmerin: mitteldunkle Hautfarbe	Menschen & Körper	
🏊🏿‍♀️	Schwimmerin: dunkle Hautfarbe	Menschen & Körper	
⛹️	Person mit Ball	Menschen & Körper	Ball Basketball Basketballer Basketballspieler Basketballspielerin Dribbeln Person Person mit Ball Sport Sportler Sportlerin
⛹🏻	Person mit Ball: helle Hautfarbe	Menschen & Körper	
⛹🏼	Person mit Ball: mittelhelle Hautfarbe	Menschen & Körper	
⛹🏽	Person mit Ball: mittlere Hautfarbe	Menschen & Körper	
⛹🏾	Person mit Ball: mitteldunkle Hautfarbe	Menschen & Körper	
⛹🏿	Person mit Ball: dunkle Hautfarbe	Menschen & Körper	
⛹️‍♂️	Mann mit Ball	Menschen & Körper	Ballsport Handball Mann Mann mit Ball
⛹🏻‍♂️	Mann mit Ball: helle Hautfarbe	Menschen & Körper	
⛹🏼‍♂️	Mann mit Ball: mittelhelle Hautfarbe	Menschen & Körper	
⛹🏽‍♂️	Mann mit Ball: mittlere Hautfarbe	Menschen & Körper	
⛹🏾‍♂️	Mann mit Ball: mitteldunkle Hautfarbe	Menschen & Körper	
⛹🏿‍♂️	Mann mit Ball: dunkle Hautfarbe	Menschen & Körper	
⛹️‍♀️	Frau mit Ball	Menschen & Körper	Ball Ballsport Basketball Basketballspieler Frau Frau mit Ball Handball Sport
⛹🏻‍♀️	Frau mit Ball: helle Hautfarbe	Menschen & Körper	
⛹🏼‍♀️	Frau mit Ball: mittelhelle Hautfarbe	Menschen & Körper	
⛹🏽‍♀️	Frau mit Ball: mittlere Hautfarbe	Menschen & Körper	
⛹🏾‍♀️	Frau mit Ball: mitteldunkle Hautfarbe	Menschen & Körper	
⛹🏿‍♀️	Frau mit Ball: dunkle Hautfarbe	Menschen & Körper	
🏋️	Gewichtheber(in)	Menschen & Körper	Gewicht Gewichtheber Gewichtheber(in) Gewichtheberin Hantel Muskeln Person schwer Sport stark Training
🏋🏻	Gewichtheber(in): helle Hautfarbe	Menschen & Körper	
🏋🏼	Gewichtheber(in): mittelhelle Hautfarbe	Menschen & Körper	
🏋🏽	Gewichtheber(in): mittlere Hautfarbe	Menschen & Körper	
🏋🏾	Gewichtheber(in): mitteldunkle Hautfarbe	Menschen & Körper	
🏋🏿	Gewichtheber(in): dunkle Hautfarbe	Menschen & Körper	
🏋️‍♂️	Gewichtheber	Menschen & Körper	Gewicht heben Gewichtheber Mann
🏋🏻‍♂️	Gewichtheber: helle Hautfarbe	Menschen & Körper	
🏋🏼‍♂️	Gewichtheber: mittelhelle Hautfarbe	Menschen & Körper	
🏋🏽‍♂️	Gewichtheber: mittlere Hautfarbe	Menschen & Körper	
🏋🏾‍♂️	Gewichtheber: mitteldunkle Hautfarbe	Menschen & Körper	
🏋🏿‍♂️	Gewichtheber: dunkle Hautfarbe	Menschen & Körper	
🏋️‍♀️	Gewichtheberin	Menschen & Körper	Frau Gewicht heben Gewichte heben Gewichteheberin Gewichtheberin
🏋🏻‍♀️	Gewichtheberin: helle Hautfarbe	Menschen & Körper	
🏋🏼‍♀️	Gewichtheberin: mittelhelle Hautfarbe	Menschen & Körper	
🏋🏽‍♀️	Gewichtheberin: mittlere Hautfarbe	Menschen & Körper	
🏋🏾‍♀️	Gewichtheberin: mitteldunkle Hautfarbe	Menschen & Körper	
🏋🏿‍♀️	Gewichtheberin: dunkle Hautfarbe	Menschen & Körper	
🚴	Radfahrer(in)	Menschen & Körper	Fahrrad Person Rad radeln Radfahren Radfahrer Radfahrer(in) Radfahrerin Sport Tour de France
🚴🏻	Radfahrer(in): helle Hautfarbe	Menschen & Körper	
🚴🏼	Radfahrer(in): mittelhelle Hautfarbe	Menschen & Körper	
🚴🏽	Radfahrer(in): mittlere Hautfarbe	Menschen & Körper	
🚴🏾	Radfahrer(in): mitteldunkle Hautfarbe	Menschen & Körper	
🚴🏿	Radfahrer(in): dunkle Hautfarbe	Menschen & Körper	
🚴‍♂️	Radfahrer	Menschen & Körper	Fahrrad Mann Rad Radfahrer
🚴🏻‍♂️	Radfahrer: helle Hautfarbe	Menschen & Körper	
🚴🏼‍♂️	Radfahrer: mittelhelle Hautfarbe	Menschen & Körper	
🚴🏽‍♂️	Radfahrer: mittlere Hautfarbe	Menschen & Körper	
🚴🏾‍♂️	Radfahrer: mitteldunkle Hautfarbe	Menschen & Körper	
🚴🏿‍♂️	Radfahrer: dunkle Hautfarbe	Menschen & Körper	
🚴‍♀️	Radfahrerin	Menschen & Körper	Fahrrad Fahrradfahrerin Frau Frauen Rad Radeln Radfahrerin Radlerin
🚴🏻‍♀️	Radfahrerin: helle Hautfarbe	Menschen & Körper	
🚴🏼‍♀️	Radfahrerin: mittelhelle Hautfarbe	Menschen & Körper	
🚴🏽‍♀️	Radfahrerin: mittlere Hautfarbe	Menschen & Körper	
🚴🏾‍♀️	Radfahrerin: mitteldunkle Hautfarbe	Menschen & Körper	
🚴🏿‍♀️	Radfahrerin: dunkle Hautfarbe	Menschen & Körper	
🚵	Mountainbiker(in)	Menschen & Körper	Fahrrad Mountainbiker Mountainbiker(in) Mountainbikerin Mountainbiking Person Rad Radfahren Radfahrer Radfahrerin Sport Tour de France
🚵🏻	Mountainbiker(in): helle Hautfarbe	Menschen & Körper	
🚵🏼	Mountainbiker(in): mittelhelle Hautfarbe	Menschen & Körper	
🚵🏽	Mountainbiker(in): mittlere Hautfarbe	Menschen & Körper	
🚵🏾	Mountainbiker(in): mitteldunkle Hautfarbe	Menschen & Körper	
🚵🏿	Mountainbiker(in): dunkle Hautfarbe	Menschen & Körper	
🚵‍♂️	Mountainbiker	Menschen & Körper	Fahrrad Mann Mountainbike Mountainbiker Rad
🚵🏻‍♂️	Mountainbiker: helle Hautfarbe	Menschen & Körper	
🚵🏼‍♂️	Mountainbiker: mittelhelle Hautfarbe	Menschen & Körper	
🚵🏽‍♂️	Mountainbiker: mittlere Hautfarbe	Menschen & Körper	
🚵🏾‍♂️	Mountainbiker: mitteldunkle Hautfarbe	Menschen & Körper	
🚵🏿‍♂️	Mountainbiker: dunkle Hautfarbe	Menschen & Körper	
🚵‍♀️	Mountainbikerin	Menschen & Körper	Fahrrad Fahrradfahrerin Frau Mountain Bike Mountain Bikerin Mountainbike Mountainbikerin Rad radeln Radfahrerin Sport
🚵🏻‍♀️	Mountainbikerin: helle Hautfarbe	Menschen & Körper	
🚵🏼‍♀️	Mountainbikerin: mittelhelle Hautfarbe	Menschen & Körper	
🚵🏽‍♀️	Mountainbikerin: mittlere Hautfarbe	Menschen & Körper	
🚵🏾‍♀️	Mountainbikerin: mitteldunkle Hautfarbe	Menschen & Körper	
🚵🏿‍♀️	Mountainbikerin: dunkle Hautfarbe	Menschen & Körper	
🤸	Rad schlagende Person	Menschen & Körper	Akrobatik Bodenturnen Gymnastik Person Rad Rad schlagen Rad schlagende Person Radschlag Sport Turner Turnerin
🤸🏻	Rad schlagende Person: helle Hautfarbe	Menschen & Körper	
🤸🏼	Rad schlagende Person: mittelhelle Hautfarbe	Menschen & Körper	
🤸🏽	Rad schlagende Person: mittlere Hautfarbe	Menschen & Körper	
🤸🏾	Rad schlagende Person: mitteldunkle Hautfarbe	Menschen & Körper	
🤸🏿	Rad schlagende Person: dunkle Hautfarbe	Menschen & Körper	
🤸‍♂️	Rad schlagender Mann	Menschen & Körper	Akrobatik Bodenturnen Gymnastik Mann Person Rad Rad schlagen Rad schlagender Mann Radschlag Sport Turner
🤸🏻‍♂️	Rad schlagender Mann: helle Hautfarbe	Menschen & Körper	
🤸🏼‍♂️	Rad schlagender Mann: mittelhelle Hautfarbe	Menschen & Körper	
🤸🏽‍♂️	Rad schlagender Mann: mittlere Hautfarbe	Menschen & Körper	
🤸🏾‍♂️	Rad schlagender Mann: mitteldunkle Hautfarbe	Menschen & Körper	
🤸🏿‍♂️	Rad schlagender Mann: dunkle Hautfarbe	Menschen & Körper	
🤸‍♀️	Rad schlagende Frau	Menschen & Körper	Akrobatik Bodenturnen Frau Gymnastik Person Rad Rad schlagen Rad schlagende Frau Radschlag Sport Turnerin
🤸🏻‍♀️	Rad schlagende Frau: helle Hautfarbe	Menschen & Körper	
🤸🏼‍♀️	Rad schlagende Frau: mittelhelle Hautfarbe	Menschen & Körper	
🤸🏽‍♀️	Rad schlagende Frau: mittlere Hautfarbe	Menschen & Körper	
🤸🏾‍♀️	Rad schlagende Frau: mitteldunkle Hautfarbe	Menschen & Körper	
🤸🏿‍♀️	Rad schlagende Frau: dunkle Hautfarbe	Menschen & Körper	
🤼	Ringer(in)	Menschen & Körper	Catchen Catcher Person ringen Ringer Ringer(in) Ringkampf Sport Sportler Wrestler Wrestling
🤼🏻	Ringer(in): helle Hautfarbe	Menschen & Körper	
🤼🏼	Ringer(in): mittelhelle Hautfarbe	Menschen & Körper	
🤼🏽	Ringer(in): mittlere Hautfarbe	Menschen & Körper	
🤼🏾	Ringer(in): mitteldunkle Hautfarbe	Menschen & Körper	
🤼🏿	Ringer(in): dunkle Hautfarbe	Menschen & Körper	
🤼‍♂️	ringende Männer	Menschen & Körper	Catchen Catcher Männer ringen Ringer Ringkampf Sport Wrestler Wrestling
🤼🏻‍♂️	ringende Männer: helle Hautfarbe	Menschen & Körper	
🤼🏼‍♂️	ringende Männer: mittelhelle Hautfarbe	Menschen & Körper	
🤼🏽‍♂️	ringende Männer: mittlere Hautfarbe	Menschen & Körper	
🤼🏾‍♂️	ringende Männer: mitteldunkle Hautfarbe	Menschen & Körper	
🤼🏿‍♂️	ringende Männer: dunkle Hautfarbe	Menschen & Körper	
🤼‍♀️	ringende Frauen	Menschen & Körper	catchen Catcherin Person ringen ringende Frauen Ringer Ringerin Ringkampf Sport Wrestlerin Wrestling
🤼🏻‍♀️	ringende Frauen: helle Hautfarbe	Menschen & Körper	
🤼🏼‍♀️	ringende Frauen: mittelhelle Hautfarbe	Menschen & Körper	
🤼🏽‍♀️	ringende Frauen: mittlere Hautfarbe	Menschen & Körper	
🤼🏾‍♀️	ringende Frauen: mitteldunkle Hautfarbe	Menschen & Körper	
🤼🏿‍♀️	ringende Frauen: dunkle Hautfarbe	Menschen & Körper	
🧑🏻‍🫯‍🧑🏼	Ringer(in): helle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
🧑🏻‍🫯‍🧑🏽	Ringer(in): helle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
🧑🏻‍🫯‍🧑🏾	Ringer(in): helle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏻‍🫯‍🧑🏿	Ringer(in): helle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
🧑🏼‍🫯‍🧑🏻	Ringer(in): mittelhelle Hautfarbe, helle Hautfarbe	Menschen & Körper	
🧑🏼‍🫯‍🧑🏽	Ringer(in): mittelhelle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
🧑🏼‍🫯‍🧑🏾	Ringer(in): mittelhelle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏼‍🫯‍🧑🏿	Ringer(in): mittelhelle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
🧑🏽‍🫯‍🧑🏻	Ringer(in): mittlere Hautfarbe, helle Hautfarbe	Menschen & Körper	
🧑🏽‍🫯‍🧑🏼	Ringer(in): mittlere Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍🫯‍🧑🏾	Ringer(in): mittlere Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏽‍🫯‍🧑🏿	Ringer(in): mittlere Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
🧑🏾‍🫯‍🧑🏻	Ringer(in): mitteldunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
🧑🏾‍🫯‍🧑🏼	Ringer(in): mitteldunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
🧑🏾‍🫯‍🧑🏽	Ringer(in): mitteldunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍🫯‍🧑🏿	Ringer(in): mitteldunkle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
🧑🏿‍🫯‍🧑🏻	Ringer(in): dunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
🧑🏿‍🫯‍🧑🏼	Ringer(in): dunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
🧑🏿‍🫯‍🧑🏽	Ringer(in): dunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
🧑🏿‍🫯‍🧑🏾	Ringer(in): dunkle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👨🏻‍🫯‍👨🏼	ringende Männer: helle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👨🏻‍🫯‍👨🏽	ringende Männer: helle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👨🏻‍🫯‍👨🏾	ringende Männer: helle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👨🏻‍🫯‍👨🏿	ringende Männer: helle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👨🏼‍🫯‍👨🏻	ringende Männer: mittelhelle Hautfarbe, helle Hautfarbe	Menschen & Körper	
👨🏼‍🫯‍👨🏽	ringende Männer: mittelhelle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👨🏼‍🫯‍👨🏾	ringende Männer: mittelhelle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👨🏼‍🫯‍👨🏿	ringende Männer: mittelhelle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👨🏽‍🫯‍👨🏻	ringende Männer: mittlere Hautfarbe, helle Hautfarbe	Menschen & Körper	
👨🏽‍🫯‍👨🏼	ringende Männer: mittlere Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍🫯‍👨🏾	ringende Männer: mittlere Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👨🏽‍🫯‍👨🏿	ringende Männer: mittlere Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👨🏾‍🫯‍👨🏻	ringende Männer: mitteldunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
👨🏾‍🫯‍👨🏼	ringende Männer: mitteldunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👨🏾‍🫯‍👨🏽	ringende Männer: mitteldunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👨🏾‍🫯‍👨🏿	ringende Männer: mitteldunkle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👨🏿‍🫯‍👨🏻	ringende Männer: dunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
👨🏿‍🫯‍👨🏼	ringende Männer: dunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👨🏿‍🫯‍👨🏽	ringende Männer: dunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👨🏿‍🫯‍👨🏾	ringende Männer: dunkle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👩🏻‍🫯‍👩🏼	ringende Frauen: helle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👩🏻‍🫯‍👩🏽	ringende Frauen: helle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👩🏻‍🫯‍👩🏾	ringende Frauen: helle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👩🏻‍🫯‍👩🏿	ringende Frauen: helle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👩🏼‍🫯‍👩🏻	ringende Frauen: mittelhelle Hautfarbe, helle Hautfarbe	Menschen & Körper	
👩🏼‍🫯‍👩🏽	ringende Frauen: mittelhelle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👩🏼‍🫯‍👩🏾	ringende Frauen: mittelhelle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👩🏼‍🫯‍👩🏿	ringende Frauen: mittelhelle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👩🏽‍🫯‍👩🏻	ringende Frauen: mittlere Hautfarbe, helle Hautfarbe	Menschen & Körper	
👩🏽‍🫯‍👩🏼	ringende Frauen: mittlere Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍🫯‍👩🏾	ringende Frauen: mittlere Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👩🏽‍🫯‍👩🏿	ringende Frauen: mittlere Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👩🏾‍🫯‍👩🏻	ringende Frauen: mitteldunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
👩🏾‍🫯‍👩🏼	ringende Frauen: mitteldunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👩🏾‍🫯‍👩🏽	ringende Frauen: mitteldunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👩🏾‍🫯‍👩🏿	ringende Frauen: mitteldunkle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👩🏿‍🫯‍👩🏻	ringende Frauen: dunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
👩🏿‍🫯‍👩🏼	ringende Frauen: dunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👩🏿‍🫯‍👩🏽	ringende Frauen: dunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👩🏿‍🫯‍👩🏾	ringende Frauen: dunkle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
🤽	Wasserballspieler(in)	Menschen & Körper	Person Schwimmsport Sport Sportler Sportlerin Wasser Wasserball Wasserballspieler Wasserballspieler(in) Wasserballspielerin Wassersport
🤽🏻	Wasserballspieler(in): helle Hautfarbe	Menschen & Körper	
🤽🏼	Wasserballspieler(in): mittelhelle Hautfarbe	Menschen & Körper	
🤽🏽	Wasserballspieler(in): mittlere Hautfarbe	Menschen & Körper	
🤽🏾	Wasserballspieler(in): mitteldunkle Hautfarbe	Menschen & Körper	
🤽🏿	Wasserballspieler(in): dunkle Hautfarbe	Menschen & Körper	
🤽‍♂️	Wasserballspieler	Menschen & Körper	Mann Person Schwimmsport Sport Sportler Wasser Wasserball Wasserballspieler Wassersport
🤽🏻‍♂️	Wasserballspieler: helle Hautfarbe	Menschen & Körper	
🤽🏼‍♂️	Wasserballspieler: mittelhelle Hautfarbe	Menschen & Körper	
🤽🏽‍♂️	Wasserballspieler: mittlere Hautfarbe	Menschen & Körper	
🤽🏾‍♂️	Wasserballspieler: mitteldunkle Hautfarbe	Menschen & Körper	
🤽🏿‍♂️	Wasserballspieler: dunkle Hautfarbe	Menschen & Körper	
🤽‍♀️	Wasserballspielerin	Menschen & Körper	Ballspiele Frau Person Schwimmsport Sport Sportlerin Wasser Wasserball Wasserballspielerin Wassersport
🤽🏻‍♀️	Wasserballspielerin: helle Hautfarbe	Menschen & Körper	
🤽🏼‍♀️	Wasserballspielerin: mittelhelle Hautfarbe	Menschen & Körper	
🤽🏽‍♀️	Wasserballspielerin: mittlere Hautfarbe	Menschen & Körper	
🤽🏾‍♀️	Wasserballspielerin: mitteldunkle Hautfarbe	Menschen & Körper	
🤽🏿‍♀️	Wasserballspielerin: dunkle Hautfarbe	Menschen & Körper	
🤾	Handballspieler(in)	Menschen & Körper	Handball Handballer Handballerin Handballspieler Handballspieler(in) Handballspielerin Person schleudern Sport Sportler werfen
🤾🏻	Handballspieler(in): helle Hautfarbe	Menschen & Körper	
🤾🏼	Handballspieler(in): mittelhelle Hautfarbe	Menschen & Körper	
🤾🏽	Handballspieler(in): mittlere Hautfarbe	Menschen & Körper	
🤾🏾	Handballspieler(in): mitteldunkle Hautfarbe	Menschen & Körper	
🤾🏿	Handballspieler(in): dunkle Hautfarbe	Menschen & Körper	
🤾‍♂️	Handballspieler	Menschen & Körper	Handball Handballspieler Mann Sport
🤾🏻‍♂️	Handballspieler: helle Hautfarbe	Menschen & Körper	
🤾🏼‍♂️	Handballspieler: mittelhelle Hautfarbe	Menschen & Körper	
🤾🏽‍♂️	Handballspieler: mittlere Hautfarbe	Menschen & Körper	
🤾🏾‍♂️	Handballspieler: mitteldunkle Hautfarbe	Menschen & Körper	
🤾🏿‍♂️	Handballspieler: dunkle Hautfarbe	Menschen & Körper	
🤾‍♀️	Handballspielerin	Menschen & Körper	Frau Handball Handballerin Handballspielerin Person schleudern Sport Sportlerin werfen
🤾🏻‍♀️	Handballspielerin: helle Hautfarbe	Menschen & Körper	
🤾🏼‍♀️	Handballspielerin: mittelhelle Hautfarbe	Menschen & Körper	
🤾🏽‍♀️	Handballspielerin: mittlere Hautfarbe	Menschen & Körper	
🤾🏾‍♀️	Handballspielerin: mitteldunkle Hautfarbe	Menschen & Körper	
🤾🏿‍♀️	Handballspielerin: dunkle Hautfarbe	Menschen & Körper	
🤹	Jongleur(in)	Menschen & Körper	Artist Artistin geschickt Jongleur Jongleur(in) Jongleurin Jongleuse jonglieren Multitasking Person Zirkus
🤹🏻	Jongleur(in): helle Hautfarbe	Menschen & Körper	
🤹🏼	Jongleur(in): mittelhelle Hautfarbe	Menschen & Körper	
🤹🏽	Jongleur(in): mittlere Hautfarbe	Menschen & Körper	
🤹🏾	Jongleur(in): mitteldunkle Hautfarbe	Menschen & Körper	
🤹🏿	Jongleur(in): dunkle Hautfarbe	Menschen & Körper	
🤹‍♂️	Jongleur	Menschen & Körper	Artist Entertainer geschickt Jongleur jonglieren Jonglieren Mann Multitasking Person Unterhalter Zirkus
🤹🏻‍♂️	Jongleur: helle Hautfarbe	Menschen & Körper	
🤹🏼‍♂️	Jongleur: mittelhelle Hautfarbe	Menschen & Körper	
🤹🏽‍♂️	Jongleur: mittlere Hautfarbe	Menschen & Körper	
🤹🏾‍♂️	Jongleur: mitteldunkle Hautfarbe	Menschen & Körper	
🤹🏿‍♂️	Jongleur: dunkle Hautfarbe	Menschen & Körper	
🤹‍♀️	Jongleurin	Menschen & Körper	Frau geschickt Jongleurin jonglieren Jonglieren multitasking Multitasking
🤹🏻‍♀️	Jongleurin: helle Hautfarbe	Menschen & Körper	
🤹🏼‍♀️	Jongleurin: mittelhelle Hautfarbe	Menschen & Körper	
🤹🏽‍♀️	Jongleurin: mittlere Hautfarbe	Menschen & Körper	
🤹🏾‍♀️	Jongleurin: mitteldunkle Hautfarbe	Menschen & Körper	
🤹🏿‍♀️	Jongleurin: dunkle Hautfarbe	Menschen & Körper	
🧘	Person im Lotossitz	Menschen & Körper	burmesischer Sitz Frau Lotussitz Meditation Person Person im Lotossitz Person in Lotussitz Schneidersitz Yoga Zen
🧘🏻	Person im Lotossitz: helle Hautfarbe	Menschen & Körper	
🧘🏼	Person im Lotossitz: mittelhelle Hautfarbe	Menschen & Körper	
🧘🏽	Person im Lotossitz: mittlere Hautfarbe	Menschen & Körper	
🧘🏾	Person im Lotossitz: mitteldunkle Hautfarbe	Menschen & Körper	
🧘🏿	Person im Lotossitz: dunkle Hautfarbe	Menschen & Körper	
🧘‍♂️	Mann im Lotossitz	Menschen & Körper	Mann im Lotossitz Meditation Yoga
🧘🏻‍♂️	Mann im Lotossitz: helle Hautfarbe	Menschen & Körper	
🧘🏼‍♂️	Mann im Lotossitz: mittelhelle Hautfarbe	Menschen & Körper	
🧘🏽‍♂️	Mann im Lotossitz: mittlere Hautfarbe	Menschen & Körper	
🧘🏾‍♂️	Mann im Lotossitz: mitteldunkle Hautfarbe	Menschen & Körper	
🧘🏿‍♂️	Mann im Lotossitz: dunkle Hautfarbe	Menschen & Körper	
🧘‍♀️	Frau im Lotossitz	Menschen & Körper	Frau im Lotossitz Meditation Yoga
🧘🏻‍♀️	Frau im Lotossitz: helle Hautfarbe	Menschen & Körper	
🧘🏼‍♀️	Frau im Lotossitz: mittelhelle Hautfarbe	Menschen & Körper	
🧘🏽‍♀️	Frau im Lotossitz: mittlere Hautfarbe	Menschen & Körper	
🧘🏾‍♀️	Frau im Lotossitz: mitteldunkle Hautfarbe	Menschen & Körper	
🧘🏿‍♀️	Frau im Lotossitz: dunkle Hautfarbe	Menschen & Körper	
🛀	badende Person	Menschen & Körper	Bad baden badende Person Badewanne Badezimmer Dusche entspannen
🛀🏻	badende Person: helle Hautfarbe	Menschen & Körper	
🛀🏼	badende Person: mittelhelle Hautfarbe	Menschen & Körper	
🛀🏽	badende Person: mittlere Hautfarbe	Menschen & Körper	
🛀🏾	badende Person: mitteldunkle Hautfarbe	Menschen & Körper	
🛀🏿	badende Person: dunkle Hautfarbe	Menschen & Körper	
🛌	im Bett liegende Person	Menschen & Körper	Bett gute Nacht Heia im Bett liegende Person Im Bett liegende Person müde Nachtruhe schlaf schön schlafen zzz
🛌🏻	im Bett liegende Person: helle Hautfarbe	Menschen & Körper	
🛌🏼	im Bett liegende Person: mittelhelle Hautfarbe	Menschen & Körper	
🛌🏽	im Bett liegende Person: mittlere Hautfarbe	Menschen & Körper	
🛌🏾	im Bett liegende Person: mitteldunkle Hautfarbe	Menschen & Körper	
🛌🏿	im Bett liegende Person: dunkle Hautfarbe	Menschen & Körper	
🧑‍🤝‍🧑	sich an den Händen haltende Personen	Menschen & Körper	Händchen halten Hände Hände halten Menschen Paar Pärchen Personen sich an den Händen haltende Personen
🧑🏻‍🤝‍🧑🏻	sich an den Händen haltende Personen: helle Hautfarbe	Menschen & Körper	
🧑🏻‍🤝‍🧑🏼	sich an den Händen haltende Personen: helle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
🧑🏻‍🤝‍🧑🏽	sich an den Händen haltende Personen: helle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
🧑🏻‍🤝‍🧑🏾	sich an den Händen haltende Personen: helle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏻‍🤝‍🧑🏿	sich an den Händen haltende Personen: helle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
🧑🏼‍🤝‍🧑🏻	sich an den Händen haltende Personen: mittelhelle Hautfarbe, helle Hautfarbe	Menschen & Körper	
🧑🏼‍🤝‍🧑🏼	sich an den Händen haltende Personen: mittelhelle Hautfarbe	Menschen & Körper	
🧑🏼‍🤝‍🧑🏽	sich an den Händen haltende Personen: mittelhelle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
🧑🏼‍🤝‍🧑🏾	sich an den Händen haltende Personen: mittelhelle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏼‍🤝‍🧑🏿	sich an den Händen haltende Personen: mittelhelle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
🧑🏽‍🤝‍🧑🏻	sich an den Händen haltende Personen: mittlere Hautfarbe, helle Hautfarbe	Menschen & Körper	
🧑🏽‍🤝‍🧑🏼	sich an den Händen haltende Personen: mittlere Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍🤝‍🧑🏽	sich an den Händen haltende Personen: mittlere Hautfarbe	Menschen & Körper	
🧑🏽‍🤝‍🧑🏾	sich an den Händen haltende Personen: mittlere Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏽‍🤝‍🧑🏿	sich an den Händen haltende Personen: mittlere Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
🧑🏾‍🤝‍🧑🏻	sich an den Händen haltende Personen: mitteldunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
🧑🏾‍🤝‍🧑🏼	sich an den Händen haltende Personen: mitteldunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
🧑🏾‍🤝‍🧑🏽	sich an den Händen haltende Personen: mitteldunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍🤝‍🧑🏾	sich an den Händen haltende Personen: mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏾‍🤝‍🧑🏿	sich an den Händen haltende Personen: mitteldunkle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
🧑🏿‍🤝‍🧑🏻	sich an den Händen haltende Personen: dunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
🧑🏿‍🤝‍🧑🏼	sich an den Händen haltende Personen: dunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
🧑🏿‍🤝‍🧑🏽	sich an den Händen haltende Personen: dunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
🧑🏿‍🤝‍🧑🏾	sich an den Händen haltende Personen: dunkle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏿‍🤝‍🧑🏿	sich an den Händen haltende Personen: dunkle Hautfarbe	Menschen & Körper	
👭	Händchen haltende Frauen	Menschen & Körper	Frauen Händchen halten Händchen haltende Frauen Paar Pärchen aus Frau und Frau
👭🏻	Händchen haltende Frauen: helle Hautfarbe	Menschen & Körper	
👩🏻‍🤝‍👩🏼	Händchen haltende Frauen: helle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👩🏻‍🤝‍👩🏽	Händchen haltende Frauen: helle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👩🏻‍🤝‍👩🏾	Händchen haltende Frauen: helle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👩🏻‍🤝‍👩🏿	Händchen haltende Frauen: helle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👩🏼‍🤝‍👩🏻	Händchen haltende Frauen: mittelhelle Hautfarbe, helle Hautfarbe	Menschen & Körper	
👭🏼	Händchen haltende Frauen: mittelhelle Hautfarbe	Menschen & Körper	
👩🏼‍🤝‍👩🏽	Händchen haltende Frauen: mittelhelle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👩🏼‍🤝‍👩🏾	Händchen haltende Frauen: mittelhelle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👩🏼‍🤝‍👩🏿	Händchen haltende Frauen: mittelhelle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👩🏽‍🤝‍👩🏻	Händchen haltende Frauen: mittlere Hautfarbe, helle Hautfarbe	Menschen & Körper	
👩🏽‍🤝‍👩🏼	Händchen haltende Frauen: mittlere Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👭🏽	Händchen haltende Frauen: mittlere Hautfarbe	Menschen & Körper	
👩🏽‍🤝‍👩🏾	Händchen haltende Frauen: mittlere Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👩🏽‍🤝‍👩🏿	Händchen haltende Frauen: mittlere Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👩🏾‍🤝‍👩🏻	Händchen haltende Frauen: mitteldunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
👩🏾‍🤝‍👩🏼	Händchen haltende Frauen: mitteldunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👩🏾‍🤝‍👩🏽	Händchen haltende Frauen: mitteldunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👭🏾	Händchen haltende Frauen: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏾‍🤝‍👩🏿	Händchen haltende Frauen: mitteldunkle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👩🏿‍🤝‍👩🏻	Händchen haltende Frauen: dunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
👩🏿‍🤝‍👩🏼	Händchen haltende Frauen: dunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👩🏿‍🤝‍👩🏽	Händchen haltende Frauen: dunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👩🏿‍🤝‍👩🏾	Händchen haltende Frauen: dunkle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👭🏿	Händchen haltende Frauen: dunkle Hautfarbe	Menschen & Körper	
👫	Mann und Frau halten Hände	Menschen & Körper	Frau Händchen halten Mann Mann und Frau halten Hände Paar Pärchen aus Frau und Mann
👫🏻	Mann und Frau halten Hände: helle Hautfarbe	Menschen & Körper	
👩🏻‍🤝‍👨🏼	Mann und Frau halten Hände: helle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👩🏻‍🤝‍👨🏽	Mann und Frau halten Hände: helle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👩🏻‍🤝‍👨🏾	Mann und Frau halten Hände: helle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👩🏻‍🤝‍👨🏿	Mann und Frau halten Hände: helle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👩🏼‍🤝‍👨🏻	Mann und Frau halten Hände: mittelhelle Hautfarbe, helle Hautfarbe	Menschen & Körper	
👫🏼	Mann und Frau halten Hände: mittelhelle Hautfarbe	Menschen & Körper	
👩🏼‍🤝‍👨🏽	Mann und Frau halten Hände: mittelhelle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👩🏼‍🤝‍👨🏾	Mann und Frau halten Hände: mittelhelle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👩🏼‍🤝‍👨🏿	Mann und Frau halten Hände: mittelhelle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👩🏽‍🤝‍👨🏻	Mann und Frau halten Hände: mittlere Hautfarbe, helle Hautfarbe	Menschen & Körper	
👩🏽‍🤝‍👨🏼	Mann und Frau halten Hände: mittlere Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👫🏽	Mann und Frau halten Hände: mittlere Hautfarbe	Menschen & Körper	
👩🏽‍🤝‍👨🏾	Mann und Frau halten Hände: mittlere Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👩🏽‍🤝‍👨🏿	Mann und Frau halten Hände: mittlere Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👩🏾‍🤝‍👨🏻	Mann und Frau halten Hände: mitteldunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
👩🏾‍🤝‍👨🏼	Mann und Frau halten Hände: mitteldunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👩🏾‍🤝‍👨🏽	Mann und Frau halten Hände: mitteldunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👫🏾	Mann und Frau halten Hände: mitteldunkle Hautfarbe	Menschen & Körper	
👩🏾‍🤝‍👨🏿	Mann und Frau halten Hände: mitteldunkle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👩🏿‍🤝‍👨🏻	Mann und Frau halten Hände: dunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
👩🏿‍🤝‍👨🏼	Mann und Frau halten Hände: dunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👩🏿‍🤝‍👨🏽	Mann und Frau halten Hände: dunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👩🏿‍🤝‍👨🏾	Mann und Frau halten Hände: dunkle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👫🏿	Mann und Frau halten Hände: dunkle Hautfarbe	Menschen & Körper	
👬	Händchen haltende Männer	Menschen & Körper	Händchen halten Händchen haltende Männer Männer Paar Pärchen aus Mann und Mann Zwillinge
👬🏻	Händchen haltende Männer: helle Hautfarbe	Menschen & Körper	
👨🏻‍🤝‍👨🏼	Händchen haltende Männer: helle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👨🏻‍🤝‍👨🏽	Händchen haltende Männer: helle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👨🏻‍🤝‍👨🏾	Händchen haltende Männer: helle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👨🏻‍🤝‍👨🏿	Händchen haltende Männer: helle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👨🏼‍🤝‍👨🏻	Händchen haltende Männer: mittelhelle Hautfarbe, helle Hautfarbe	Menschen & Körper	
👬🏼	Händchen haltende Männer: mittelhelle Hautfarbe	Menschen & Körper	
👨🏼‍🤝‍👨🏽	Händchen haltende Männer: mittelhelle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👨🏼‍🤝‍👨🏾	Händchen haltende Männer: mittelhelle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👨🏼‍🤝‍👨🏿	Händchen haltende Männer: mittelhelle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👨🏽‍🤝‍👨🏻	Händchen haltende Männer: mittlere Hautfarbe, helle Hautfarbe	Menschen & Körper	
👨🏽‍🤝‍👨🏼	Händchen haltende Männer: mittlere Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👬🏽	Händchen haltende Männer: mittlere Hautfarbe	Menschen & Körper	
👨🏽‍🤝‍👨🏾	Händchen haltende Männer: mittlere Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👨🏽‍🤝‍👨🏿	Händchen haltende Männer: mittlere Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👨🏾‍🤝‍👨🏻	Händchen haltende Männer: mitteldunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
👨🏾‍🤝‍👨🏼	Händchen haltende Männer: mitteldunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👨🏾‍🤝‍👨🏽	Händchen haltende Männer: mitteldunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👬🏾	Händchen haltende Männer: mitteldunkle Hautfarbe	Menschen & Körper	
👨🏾‍🤝‍👨🏿	Händchen haltende Männer: mitteldunkle Hautfarbe, dunkle Hautfarbe	Menschen & Körper	
👨🏿‍🤝‍👨🏻	Händchen haltende Männer: dunkle Hautfarbe, helle Hautfarbe	Menschen & Körper	
👨🏿‍🤝‍👨🏼	Händchen haltende Männer: dunkle Hautfarbe, mittelhelle Hautfarbe	Menschen & Körper	
👨🏿‍🤝‍👨🏽	Händchen haltende Männer: dunkle Hautfarbe, mittlere Hautfarbe	Menschen & Körper	
👨🏿‍🤝‍👨🏾	Händchen haltende Männer: dunkle Hautfarbe, mitteldunkle Hautfarbe	Menschen & Körper	
👬🏿	Händchen haltende Männer: dunkle Hautfarbe	Menschen & Körper	
💏	sich küssendes Paar	Menschen & Körper	Frau Herz Kuss küssen Küssendes Paar Mann sich küssendes Paar
💏🏻	sich küssendes Paar: helle Hautfarbe	Menschen & Körper	
💏🏼	sich küssendes Paar: mittelhelle Hautfarbe	Menschen & Körper	
💏🏽	sich küssendes Paar: mittlere Hautfarbe	Menschen & Körper	
💏🏾	sich küssendes Paar: mitteldunkle Hautfarbe	Menschen & Körper	
💏🏿	sich küssendes Paar: dunkle Hautfarbe	Menschen & Körper	
🧑🏻‍❤️‍💋‍🧑🏼	sich küssendes Paar: Person, Person, helle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
🧑🏻‍❤️‍💋‍🧑🏽	sich küssendes Paar: Person, Person, helle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
🧑🏻‍❤️‍💋‍🧑🏾	sich küssendes Paar: Person, Person, helle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏻‍❤️‍💋‍🧑🏿	sich küssendes Paar: Person, Person, helle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
🧑🏼‍❤️‍💋‍🧑🏻	sich küssendes Paar: Person, Person, mittelhelle Hautfarbe und helle Hautfarbe	Menschen & Körper	
🧑🏼‍❤️‍💋‍🧑🏽	sich küssendes Paar: Person, Person, mittelhelle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
🧑🏼‍❤️‍💋‍🧑🏾	sich küssendes Paar: Person, Person, mittelhelle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏼‍❤️‍💋‍🧑🏿	sich küssendes Paar: Person, Person, mittelhelle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
🧑🏽‍❤️‍💋‍🧑🏻	sich küssendes Paar: Person, Person, mittlere Hautfarbe und helle Hautfarbe	Menschen & Körper	
🧑🏽‍❤️‍💋‍🧑🏼	sich küssendes Paar: Person, Person, mittlere Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍❤️‍💋‍🧑🏾	sich küssendes Paar: Person, Person, mittlere Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏽‍❤️‍💋‍🧑🏿	sich küssendes Paar: Person, Person, mittlere Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
🧑🏾‍❤️‍💋‍🧑🏻	sich küssendes Paar: Person, Person, mitteldunkle Hautfarbe und helle Hautfarbe	Menschen & Körper	
🧑🏾‍❤️‍💋‍🧑🏼	sich küssendes Paar: Person, Person, mitteldunkle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
🧑🏾‍❤️‍💋‍🧑🏽	sich küssendes Paar: Person, Person, mitteldunkle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍❤️‍💋‍🧑🏿	sich küssendes Paar: Person, Person, mitteldunkle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
🧑🏿‍❤️‍💋‍🧑🏻	sich küssendes Paar: Person, Person, dunkle Hautfarbe und helle Hautfarbe	Menschen & Körper	
🧑🏿‍❤️‍💋‍🧑🏼	sich küssendes Paar: Person, Person, dunkle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
🧑🏿‍❤️‍💋‍🧑🏽	sich küssendes Paar: Person, Person, dunkle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
🧑🏿‍❤️‍💋‍🧑🏾	sich küssendes Paar: Person, Person, dunkle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👩‍❤️‍💋‍👨	sich küssendes Paar: Frau, Mann	Menschen & Körper	Frau Herz Kuss küssen Küssendes Paar Mann sich küssendes Paar
👩🏻‍❤️‍💋‍👨🏻	sich küssendes Paar: Frau, Mann und helle Hautfarbe	Menschen & Körper	
👩🏻‍❤️‍💋‍👨🏼	sich küssendes Paar: Frau, Mann, helle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👩🏻‍❤️‍💋‍👨🏽	sich küssendes Paar: Frau, Mann, helle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👩🏻‍❤️‍💋‍👨🏾	sich küssendes Paar: Frau, Mann, helle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👩🏻‍❤️‍💋‍👨🏿	sich küssendes Paar: Frau, Mann, helle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👩🏼‍❤️‍💋‍👨🏻	sich küssendes Paar: Frau, Mann, mittelhelle Hautfarbe und helle Hautfarbe	Menschen & Körper	
👩🏼‍❤️‍💋‍👨🏼	sich küssendes Paar: Frau, Mann und mittelhelle Hautfarbe	Menschen & Körper	
👩🏼‍❤️‍💋‍👨🏽	sich küssendes Paar: Frau, Mann, mittelhelle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👩🏼‍❤️‍💋‍👨🏾	sich küssendes Paar: Frau, Mann, mittelhelle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👩🏼‍❤️‍💋‍👨🏿	sich küssendes Paar: Frau, Mann, mittelhelle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👩🏽‍❤️‍💋‍👨🏻	sich küssendes Paar: Frau, Mann, mittlere Hautfarbe und helle Hautfarbe	Menschen & Körper	
👩🏽‍❤️‍💋‍👨🏼	sich küssendes Paar: Frau, Mann, mittlere Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍❤️‍💋‍👨🏽	sich küssendes Paar: Frau, Mann und mittlere Hautfarbe	Menschen & Körper	
👩🏽‍❤️‍💋‍👨🏾	sich küssendes Paar: Frau, Mann, mittlere Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👩🏽‍❤️‍💋‍👨🏿	sich küssendes Paar: Frau, Mann, mittlere Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👩🏾‍❤️‍💋‍👨🏻	sich küssendes Paar: Frau, Mann, mitteldunkle Hautfarbe und helle Hautfarbe	Menschen & Körper	
👩🏾‍❤️‍💋‍👨🏼	sich küssendes Paar: Frau, Mann, mitteldunkle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👩🏾‍❤️‍💋‍👨🏽	sich küssendes Paar: Frau, Mann, mitteldunkle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👩🏾‍❤️‍💋‍👨🏾	sich küssendes Paar: Frau, Mann und mitteldunkle Hautfarbe	Menschen & Körper	
👩🏾‍❤️‍💋‍👨🏿	sich küssendes Paar: Frau, Mann, mitteldunkle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👩🏿‍❤️‍💋‍👨🏻	sich küssendes Paar: Frau, Mann, dunkle Hautfarbe und helle Hautfarbe	Menschen & Körper	
👩🏿‍❤️‍💋‍👨🏼	sich küssendes Paar: Frau, Mann, dunkle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👩🏿‍❤️‍💋‍👨🏽	sich küssendes Paar: Frau, Mann, dunkle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👩🏿‍❤️‍💋‍👨🏾	sich küssendes Paar: Frau, Mann, dunkle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍❤️‍💋‍👨🏿	sich küssendes Paar: Frau, Mann und dunkle Hautfarbe	Menschen & Körper	
👨‍❤️‍💋‍👨	sich küssendes Paar: Mann, Mann	Menschen & Körper	Frau Herz Kuss küssen Küssendes Paar Mann sich küssendes Paar
👨🏻‍❤️‍💋‍👨🏻	sich küssendes Paar: Mann, Mann und helle Hautfarbe	Menschen & Körper	
👨🏻‍❤️‍💋‍👨🏼	sich küssendes Paar: Mann, Mann, helle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👨🏻‍❤️‍💋‍👨🏽	sich küssendes Paar: Mann, Mann, helle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👨🏻‍❤️‍💋‍👨🏾	sich küssendes Paar: Mann, Mann, helle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👨🏻‍❤️‍💋‍👨🏿	sich küssendes Paar: Mann, Mann, helle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👨🏼‍❤️‍💋‍👨🏻	sich küssendes Paar: Mann, Mann, mittelhelle Hautfarbe und helle Hautfarbe	Menschen & Körper	
👨🏼‍❤️‍💋‍👨🏼	sich küssendes Paar: Mann, Mann und mittelhelle Hautfarbe	Menschen & Körper	
👨🏼‍❤️‍💋‍👨🏽	sich küssendes Paar: Mann, Mann, mittelhelle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👨🏼‍❤️‍💋‍👨🏾	sich küssendes Paar: Mann, Mann, mittelhelle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👨🏼‍❤️‍💋‍👨🏿	sich küssendes Paar: Mann, Mann, mittelhelle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👨🏽‍❤️‍💋‍👨🏻	sich küssendes Paar: Mann, Mann, mittlere Hautfarbe und helle Hautfarbe	Menschen & Körper	
👨🏽‍❤️‍💋‍👨🏼	sich küssendes Paar: Mann, Mann, mittlere Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍❤️‍💋‍👨🏽	sich küssendes Paar: Mann, Mann und mittlere Hautfarbe	Menschen & Körper	
👨🏽‍❤️‍💋‍👨🏾	sich küssendes Paar: Mann, Mann, mittlere Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👨🏽‍❤️‍💋‍👨🏿	sich küssendes Paar: Mann, Mann, mittlere Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👨🏾‍❤️‍💋‍👨🏻	sich küssendes Paar: Mann, Mann, mitteldunkle Hautfarbe und helle Hautfarbe	Menschen & Körper	
👨🏾‍❤️‍💋‍👨🏼	sich küssendes Paar: Mann, Mann, mitteldunkle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👨🏾‍❤️‍💋‍👨🏽	sich küssendes Paar: Mann, Mann, mitteldunkle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👨🏾‍❤️‍💋‍👨🏾	sich küssendes Paar: Mann, Mann und mitteldunkle Hautfarbe	Menschen & Körper	
👨🏾‍❤️‍💋‍👨🏿	sich küssendes Paar: Mann, Mann, mitteldunkle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👨🏿‍❤️‍💋‍👨🏻	sich küssendes Paar: Mann, Mann, dunkle Hautfarbe und helle Hautfarbe	Menschen & Körper	
👨🏿‍❤️‍💋‍👨🏼	sich küssendes Paar: Mann, Mann, dunkle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👨🏿‍❤️‍💋‍👨🏽	sich küssendes Paar: Mann, Mann, dunkle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👨🏿‍❤️‍💋‍👨🏾	sich küssendes Paar: Mann, Mann, dunkle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍❤️‍💋‍👨🏿	sich küssendes Paar: Mann, Mann und dunkle Hautfarbe	Menschen & Körper	
👩‍❤️‍💋‍👩	sich küssendes Paar: Frau, Frau	Menschen & Körper	Frau Herz Kuss küssen Küssendes Paar Mann sich küssendes Paar
👩🏻‍❤️‍💋‍👩🏻	sich küssendes Paar: Frau, Frau und helle Hautfarbe	Menschen & Körper	
👩🏻‍❤️‍💋‍👩🏼	sich küssendes Paar: Frau, Frau, helle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👩🏻‍❤️‍💋‍👩🏽	sich küssendes Paar: Frau, Frau, helle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👩🏻‍❤️‍💋‍👩🏾	sich küssendes Paar: Frau, Frau, helle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👩🏻‍❤️‍💋‍👩🏿	sich küssendes Paar: Frau, Frau, helle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👩🏼‍❤️‍💋‍👩🏻	sich küssendes Paar: Frau, Frau, mittelhelle Hautfarbe und helle Hautfarbe	Menschen & Körper	
👩🏼‍❤️‍💋‍👩🏼	sich küssendes Paar: Frau, Frau und mittelhelle Hautfarbe	Menschen & Körper	
👩🏼‍❤️‍💋‍👩🏽	sich küssendes Paar: Frau, Frau, mittelhelle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👩🏼‍❤️‍💋‍👩🏾	sich küssendes Paar: Frau, Frau, mittelhelle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👩🏼‍❤️‍💋‍👩🏿	sich küssendes Paar: Frau, Frau, mittelhelle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👩🏽‍❤️‍💋‍👩🏻	sich küssendes Paar: Frau, Frau, mittlere Hautfarbe und helle Hautfarbe	Menschen & Körper	
👩🏽‍❤️‍💋‍👩🏼	sich küssendes Paar: Frau, Frau, mittlere Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍❤️‍💋‍👩🏽	sich küssendes Paar: Frau, Frau und mittlere Hautfarbe	Menschen & Körper	
👩🏽‍❤️‍💋‍👩🏾	sich küssendes Paar: Frau, Frau, mittlere Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👩🏽‍❤️‍💋‍👩🏿	sich küssendes Paar: Frau, Frau, mittlere Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👩🏾‍❤️‍💋‍👩🏻	sich küssendes Paar: Frau, Frau, mitteldunkle Hautfarbe und helle Hautfarbe	Menschen & Körper	
👩🏾‍❤️‍💋‍👩🏼	sich küssendes Paar: Frau, Frau, mitteldunkle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👩🏾‍❤️‍💋‍👩🏽	sich küssendes Paar: Frau, Frau, mitteldunkle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👩🏾‍❤️‍💋‍👩🏾	sich küssendes Paar: Frau, Frau und mitteldunkle Hautfarbe	Menschen & Körper	
👩🏾‍❤️‍💋‍👩🏿	sich küssendes Paar: Frau, Frau, mitteldunkle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👩🏿‍❤️‍💋‍👩🏻	sich küssendes Paar: Frau, Frau, dunkle Hautfarbe und helle Hautfarbe	Menschen & Körper	
👩🏿‍❤️‍💋‍👩🏼	sich küssendes Paar: Frau, Frau, dunkle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👩🏿‍❤️‍💋‍👩🏽	sich küssendes Paar: Frau, Frau, dunkle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👩🏿‍❤️‍💋‍👩🏾	sich küssendes Paar: Frau, Frau, dunkle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍❤️‍💋‍👩🏿	sich küssendes Paar: Frau, Frau und dunkle Hautfarbe	Menschen & Körper	
💑	Liebespaar	Menschen & Körper	Frau Herz Liebe Liebespaar Mann Paar
💑🏻	Liebespaar: helle Hautfarbe	Menschen & Körper	
💑🏼	Liebespaar: mittelhelle Hautfarbe	Menschen & Körper	
💑🏽	Liebespaar: mittlere Hautfarbe	Menschen & Körper	
💑🏾	Liebespaar: mitteldunkle Hautfarbe	Menschen & Körper	
💑🏿	Liebespaar: dunkle Hautfarbe	Menschen & Körper	
🧑🏻‍❤️‍🧑🏼	Liebespaar: Person, Person, helle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
🧑🏻‍❤️‍🧑🏽	Liebespaar: Person, Person, helle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
🧑🏻‍❤️‍🧑🏾	Liebespaar: Person, Person, helle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏻‍❤️‍🧑🏿	Liebespaar: Person, Person, helle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
🧑🏼‍❤️‍🧑🏻	Liebespaar: Person, Person, mittelhelle Hautfarbe und helle Hautfarbe	Menschen & Körper	
🧑🏼‍❤️‍🧑🏽	Liebespaar: Person, Person, mittelhelle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
🧑🏼‍❤️‍🧑🏾	Liebespaar: Person, Person, mittelhelle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏼‍❤️‍🧑🏿	Liebespaar: Person, Person, mittelhelle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
🧑🏽‍❤️‍🧑🏻	Liebespaar: Person, Person, mittlere Hautfarbe und helle Hautfarbe	Menschen & Körper	
🧑🏽‍❤️‍🧑🏼	Liebespaar: Person, Person, mittlere Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
🧑🏽‍❤️‍🧑🏾	Liebespaar: Person, Person, mittlere Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
🧑🏽‍❤️‍🧑🏿	Liebespaar: Person, Person, mittlere Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
🧑🏾‍❤️‍🧑🏻	Liebespaar: Person, Person, mitteldunkle Hautfarbe und helle Hautfarbe	Menschen & Körper	
🧑🏾‍❤️‍🧑🏼	Liebespaar: Person, Person, mitteldunkle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
🧑🏾‍❤️‍🧑🏽	Liebespaar: Person, Person, mitteldunkle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
🧑🏾‍❤️‍🧑🏿	Liebespaar: Person, Person, mitteldunkle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
🧑🏿‍❤️‍🧑🏻	Liebespaar: Person, Person, dunkle Hautfarbe und helle Hautfarbe	Menschen & Körper	
🧑🏿‍❤️‍🧑🏼	Liebespaar: Person, Person, dunkle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
🧑🏿‍❤️‍🧑🏽	Liebespaar: Person, Person, dunkle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
🧑🏿‍❤️‍🧑🏾	Liebespaar: Person, Person, dunkle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👩‍❤️‍👨	Liebespaar: Frau, Mann	Menschen & Körper	Frau Herz Liebe Liebespaar Mann Paar
👩🏻‍❤️‍👨🏻	Liebespaar: Frau, Mann und helle Hautfarbe	Menschen & Körper	
👩🏻‍❤️‍👨🏼	Liebespaar: Frau, Mann, helle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👩🏻‍❤️‍👨🏽	Liebespaar: Frau, Mann, helle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👩🏻‍❤️‍👨🏾	Liebespaar: Frau, Mann, helle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👩🏻‍❤️‍👨🏿	Liebespaar: Frau, Mann, helle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👩🏼‍❤️‍👨🏻	Liebespaar: Frau, Mann, mittelhelle Hautfarbe und helle Hautfarbe	Menschen & Körper	
👩🏼‍❤️‍👨🏼	Liebespaar: Frau, Mann und mittelhelle Hautfarbe	Menschen & Körper	
👩🏼‍❤️‍👨🏽	Liebespaar: Frau, Mann, mittelhelle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👩🏼‍❤️‍👨🏾	Liebespaar: Frau, Mann, mittelhelle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👩🏼‍❤️‍👨🏿	Liebespaar: Frau, Mann, mittelhelle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👩🏽‍❤️‍👨🏻	Liebespaar: Frau, Mann, mittlere Hautfarbe und helle Hautfarbe	Menschen & Körper	
👩🏽‍❤️‍👨🏼	Liebespaar: Frau, Mann, mittlere Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍❤️‍👨🏽	Liebespaar: Frau, Mann und mittlere Hautfarbe	Menschen & Körper	
👩🏽‍❤️‍👨🏾	Liebespaar: Frau, Mann, mittlere Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👩🏽‍❤️‍👨🏿	Liebespaar: Frau, Mann, mittlere Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👩🏾‍❤️‍👨🏻	Liebespaar: Frau, Mann, mitteldunkle Hautfarbe und helle Hautfarbe	Menschen & Körper	
👩🏾‍❤️‍👨🏼	Liebespaar: Frau, Mann, mitteldunkle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👩🏾‍❤️‍👨🏽	Liebespaar: Frau, Mann, mitteldunkle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👩🏾‍❤️‍👨🏾	Liebespaar: Frau, Mann und mitteldunkle Hautfarbe	Menschen & Körper	
👩🏾‍❤️‍👨🏿	Liebespaar: Frau, Mann, mitteldunkle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👩🏿‍❤️‍👨🏻	Liebespaar: Frau, Mann, dunkle Hautfarbe und helle Hautfarbe	Menschen & Körper	
👩🏿‍❤️‍👨🏼	Liebespaar: Frau, Mann, dunkle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👩🏿‍❤️‍👨🏽	Liebespaar: Frau, Mann, dunkle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👩🏿‍❤️‍👨🏾	Liebespaar: Frau, Mann, dunkle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍❤️‍👨🏿	Liebespaar: Frau, Mann und dunkle Hautfarbe	Menschen & Körper	
👨‍❤️‍👨	Liebespaar: Mann, Mann	Menschen & Körper	Frau Herz Liebe Liebespaar Mann Paar
👨🏻‍❤️‍👨🏻	Liebespaar: Mann, Mann und helle Hautfarbe	Menschen & Körper	
👨🏻‍❤️‍👨🏼	Liebespaar: Mann, Mann, helle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👨🏻‍❤️‍👨🏽	Liebespaar: Mann, Mann, helle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👨🏻‍❤️‍👨🏾	Liebespaar: Mann, Mann, helle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👨🏻‍❤️‍👨🏿	Liebespaar: Mann, Mann, helle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👨🏼‍❤️‍👨🏻	Liebespaar: Mann, Mann, mittelhelle Hautfarbe und helle Hautfarbe	Menschen & Körper	
👨🏼‍❤️‍👨🏼	Liebespaar: Mann, Mann und mittelhelle Hautfarbe	Menschen & Körper	
👨🏼‍❤️‍👨🏽	Liebespaar: Mann, Mann, mittelhelle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👨🏼‍❤️‍👨🏾	Liebespaar: Mann, Mann, mittelhelle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👨🏼‍❤️‍👨🏿	Liebespaar: Mann, Mann, mittelhelle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👨🏽‍❤️‍👨🏻	Liebespaar: Mann, Mann, mittlere Hautfarbe und helle Hautfarbe	Menschen & Körper	
👨🏽‍❤️‍👨🏼	Liebespaar: Mann, Mann, mittlere Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👨🏽‍❤️‍👨🏽	Liebespaar: Mann, Mann und mittlere Hautfarbe	Menschen & Körper	
👨🏽‍❤️‍👨🏾	Liebespaar: Mann, Mann, mittlere Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👨🏽‍❤️‍👨🏿	Liebespaar: Mann, Mann, mittlere Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👨🏾‍❤️‍👨🏻	Liebespaar: Mann, Mann, mitteldunkle Hautfarbe und helle Hautfarbe	Menschen & Körper	
👨🏾‍❤️‍👨🏼	Liebespaar: Mann, Mann, mitteldunkle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👨🏾‍❤️‍👨🏽	Liebespaar: Mann, Mann, mitteldunkle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👨🏾‍❤️‍👨🏾	Liebespaar: Mann, Mann und mitteldunkle Hautfarbe	Menschen & Körper	
👨🏾‍❤️‍👨🏿	Liebespaar: Mann, Mann, mitteldunkle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👨🏿‍❤️‍👨🏻	Liebespaar: Mann, Mann, dunkle Hautfarbe und helle Hautfarbe	Menschen & Körper	
👨🏿‍❤️‍👨🏼	Liebespaar: Mann, Mann, dunkle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👨🏿‍❤️‍👨🏽	Liebespaar: Mann, Mann, dunkle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👨🏿‍❤️‍👨🏾	Liebespaar: Mann, Mann, dunkle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👨🏿‍❤️‍👨🏿	Liebespaar: Mann, Mann und dunkle Hautfarbe	Menschen & Körper	
👩‍❤️‍👩	Liebespaar: Frau, Frau	Menschen & Körper	Frau Herz Liebe Liebespaar Mann Paar
👩🏻‍❤️‍👩🏻	Liebespaar: Frau, Frau und helle Hautfarbe	Menschen & Körper	
👩🏻‍❤️‍👩🏼	Liebespaar: Frau, Frau, helle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👩🏻‍❤️‍👩🏽	Liebespaar: Frau, Frau, helle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👩🏻‍❤️‍👩🏾	Liebespaar: Frau, Frau, helle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👩🏻‍❤️‍👩🏿	Liebespaar: Frau, Frau, helle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👩🏼‍❤️‍👩🏻	Liebespaar: Frau, Frau, mittelhelle Hautfarbe und helle Hautfarbe	Menschen & Körper	
👩🏼‍❤️‍👩🏼	Liebespaar: Frau, Frau und mittelhelle Hautfarbe	Menschen & Körper	
👩🏼‍❤️‍👩🏽	Liebespaar: Frau, Frau, mittelhelle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👩🏼‍❤️‍👩🏾	Liebespaar: Frau, Frau, mittelhelle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👩🏼‍❤️‍👩🏿	Liebespaar: Frau, Frau, mittelhelle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👩🏽‍❤️‍👩🏻	Liebespaar: Frau, Frau, mittlere Hautfarbe und helle Hautfarbe	Menschen & Körper	
👩🏽‍❤️‍👩🏼	Liebespaar: Frau, Frau, mittlere Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👩🏽‍❤️‍👩🏽	Liebespaar: Frau, Frau und mittlere Hautfarbe	Menschen & Körper	
👩🏽‍❤️‍👩🏾	Liebespaar: Frau, Frau, mittlere Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👩🏽‍❤️‍👩🏿	Liebespaar: Frau, Frau, mittlere Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👩🏾‍❤️‍👩🏻	Liebespaar: Frau, Frau, mitteldunkle Hautfarbe und helle Hautfarbe	Menschen & Körper	
👩🏾‍❤️‍👩🏼	Liebespaar: Frau, Frau, mitteldunkle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👩🏾‍❤️‍👩🏽	Liebespaar: Frau, Frau, mitteldunkle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👩🏾‍❤️‍👩🏾	Liebespaar: Frau, Frau und mitteldunkle Hautfarbe	Menschen & Körper	
👩🏾‍❤️‍👩🏿	Liebespaar: Frau, Frau, mitteldunkle Hautfarbe und dunkle Hautfarbe	Menschen & Körper	
👩🏿‍❤️‍👩🏻	Liebespaar: Frau, Frau, dunkle Hautfarbe und helle Hautfarbe	Menschen & Körper	
👩🏿‍❤️‍👩🏼	Liebespaar: Frau, Frau, dunkle Hautfarbe und mittelhelle Hautfarbe	Menschen & Körper	
👩🏿‍❤️‍👩🏽	Liebespaar: Frau, Frau, dunkle Hautfarbe und mittlere Hautfarbe	Menschen & Körper	
👩🏿‍❤️‍👩🏾	Liebespaar: Frau, Frau, dunkle Hautfarbe und mitteldunkle Hautfarbe	Menschen & Körper	
👩🏿‍❤️‍👩🏿	Liebespaar: Frau, Frau und dunkle Hautfarbe	Menschen & Körper	
👨‍👩‍👦	Familie: Mann, Frau und Junge	Menschen & Körper	Familie Frau Junge Kind Mann Mutter Vater
👨‍👩‍👧	Familie: Mann, Frau und Mädchen	Menschen & Körper	Familie Frau Junge Kind Mädchen Mann Mutter Vater
👨‍👩‍👧‍👦	Familie: Mann, Frau, Mädchen und Junge	Menschen & Körper	Familie Frau Junge Kind Mädchen Mann Mutter Vater
👨‍👩‍👦‍👦	Familie: Mann, Frau, Junge und Junge	Menschen & Körper	Familie Frau Junge Kind Mann Mutter Vater
👨‍👩‍👧‍👧	Familie: Mann, Frau, Mädchen und Mädchen	Menschen & Körper	Familie Frau Junge Kind Mädchen Mann Mutter Vater
👨‍👨‍👦	Familie: Mann, Mann und Junge	Menschen & Körper	Familie Junge Kind Mann Mutter Vater
👨‍👨‍👧	Familie: Mann, Mann und Mädchen	Menschen & Körper	Familie Junge Kind Mädchen Mann Mutter Vater
👨‍👨‍👧‍👦	Familie: Mann, Mann, Mädchen und Junge	Menschen & Körper	Familie Junge Kind Mädchen Mann Mutter Vater
👨‍👨‍👦‍👦	Familie: Mann, Mann, Junge und Junge	Menschen & Körper	Familie Junge Kind Mann Mutter Vater
👨‍👨‍👧‍👧	Familie: Mann, Mann, Mädchen und Mädchen	Menschen & Körper	Familie Junge Kind Mädchen Mann Mutter Vater
👩‍👩‍👦	Familie: Frau, Frau und Junge	Menschen & Körper	Familie Frau Junge Kind Mutter Vater
👩‍👩‍👧	Familie: Frau, Frau und Mädchen	Menschen & Körper	Familie Frau Junge Kind Mädchen Mutter Vater
👩‍👩‍👧‍👦	Familie: Frau, Frau, Mädchen und Junge	Menschen & Körper	Familie Frau Junge Kind Mädchen Mutter Vater
👩‍👩‍👦‍👦	Familie: Frau, Frau, Junge und Junge	Menschen & Körper	Familie Frau Junge Kind Mutter Vater
👩‍👩‍👧‍👧	Familie: Frau, Frau, Mädchen und Mädchen	Menschen & Körper	Familie Frau Junge Kind Mädchen Mutter Vater
👨‍👦	Familie: Mann, Junge	Menschen & Körper	Familie Junge Kind Mann Mutter Vater
👨‍👦‍👦	Familie: Mann, Junge und Junge	Menschen & Körper	Familie Junge Kind Mann Mutter Vater
👨‍👧	Familie: Mann, Mädchen	Menschen & Körper	Familie Junge Kind Mädchen Mann Mutter Vater
👨‍👧‍👦	Familie: Mann, Mädchen und Junge	Menschen & Körper	Familie Junge Kind Mädchen Mann Mutter Vater
👨‍👧‍👧	Familie: Mann, Mädchen und Mädchen	Menschen & Körper	Familie Junge Kind Mädchen Mann Mutter Vater
👩‍👦	Familie: Frau, Junge	Menschen & Körper	Familie Frau Junge Kind Mutter Vater
👩‍👦‍👦	Familie: Frau, Junge und Junge	Menschen & Körper	Familie Frau Junge Kind Mutter Vater
👩‍👧	Familie: Frau, Mädchen	Menschen & Körper	Familie Frau Junge Kind Mädchen Mutter Vater
👩‍👧‍👦	Familie: Frau, Mädchen und Junge	Menschen & Körper	Familie Frau Junge Kind Mädchen Mutter Vater
👩‍👧‍👧	Familie: Frau, Mädchen und Mädchen	Menschen & Körper	Familie Frau Junge Kind Mädchen Mutter Vater
🗣️	sprechender Kopf	Menschen & Körper	Gesicht Kopf Silhouette sprechen sprechend Sprechende Person sprechender Kopf
👤	Silhouette einer Büste	Menschen & Körper	Büste Person Silhouette einer Büste
👥	Silhouette mehrerer Büsten	Menschen & Körper	Büsten Personen Silhouette mehrerer Büsten
🫂	sich umarmende Personen	Menschen & Körper	Abschied Danke drücken Drücker Freundschaft Hallo Liebe sich umarmende Personen Tschüss Umarmung
👪	Familie	Menschen & Körper	Familie Junge Kind Mutter Vater
🧑‍🧑‍🧒	Familie: 2 Erwachsene, 1 Kind	Menschen & Körper	Erwachsene Erwachsener Familie Kind
🧑‍🧑‍🧒‍🧒	Familie: 2 Erwachsene, 2 Kinder	Menschen & Körper	Erwachsene Erwachsener Familie Kind
🧑‍🧒	Familie: 1 Erwachsene(r), 1 Kind	Menschen & Körper	Erwachsene Erwachsener Familie Kind
🧑‍🧒‍🧒	Familie: 1 Erwachsene(r), 2 Kinder	Menschen & Körper	Erwachsene Erwachsener Familie Kind
👣	Fußabdrücke	Menschen & Körper	Abdruck auf dem Weg Fuß Fußabdruck Fußabdrücke
🫆	Fingerabdruck	Menschen & Körper	Fingerabdruck Forensik Identität Sicherheit
🏻	helle Hautfarbe	Bestandteile	
🏼	mittelhelle Hautfarbe	Bestandteile	
🏽	mittlere Hautfarbe	Bestandteile	
🏾	mitteldunkle Hautfarbe	Bestandteile	
🏿	dunkle Hautfarbe	Bestandteile	
🦰	rotes Haar	Bestandteile	rote Haare rotes Haar rothaarig Rotschopf
🦱	lockiges Haar	Bestandteile	Afro Lockenkopf lockig lockiges Haar
🦳	weißes Haar	Bestandteile	grau graues Haar grauhaarig weißes Haar weißhaarig
🦲	Glatze	Bestandteile	Chemo Glatze haarlos kein Haar rasiert
🐵	Affengesicht	Tiere & Natur	Affe Affengesicht Banane Dschungel Gesicht Tier Zoo
🐒	Affe	Tiere & Natur	Affe Tier
🦍	Gorilla	Tiere & Natur	Affe Gesicht Gorilla Tier
🦧	Orang-Utan	Tiere & Natur	Affe Orang-Utan Tier
🐶	Hundegesicht	Tiere & Natur	Gesicht Hund Hundegesicht Tier treu Wau wuff
🐕	Hund	Tiere & Natur	Haustier Hund Tier wau wuff
🦮	Blindenhund	Tiere & Natur	Barrierefreiheit Behinderung blind Blindenhund Hund sehbehindert Tier
🐕‍🦺	Assistenzhund	Tiere & Natur	Assistenz Assistenzhund Barrierefreiheit Behinderung Hund Tier
🐩	Pudel	Tiere & Natur	Hund Pudel Tier
🐺	Wolf	Tiere & Natur	Gesicht Tier Wolf Wolfsgesicht
🦊	Fuchs	Tiere & Natur	Fuchs Fuchsgesicht Gesicht Tier
🦝	Waschbär	Tiere & Natur	klug neugierig schlau Tier Waschbär
🐱	Katzengesicht	Tiere & Natur	Gesicht Katze Katzengesicht Miau Miez Miezekatze Tier
🐈	Katze	Tiere & Natur	Haustier Katze miau Tier
🐈‍⬛	schwarze Katze	Tiere & Natur	Kater Katze miau Pech schwarz schwarze Katze schwarzer Kater Tier Unglück
🦁	Löwe	Tiere & Natur	Gesicht Löwe Löwengesicht Sternzeichen Tier Tierkreis
🐯	Tigergesicht	Tiere & Natur	Gesicht Raubkatze Tier Tiger Tigergesicht
🐅	Tiger	Tiere & Natur	Tier Tiger
🐆	Leopard	Tiere & Natur	gepunktet Leopard Punkte Raubkatze Raubtier Tier Zoo
🐴	Pferdegesicht	Tiere & Natur	Gesicht Pferd Pferdegesicht Pferdekopf Tier
🫎	Elch	Tiere & Natur	Elch Geweih Säugetier Tier
🫏	Esel	Tiere & Natur	austreten Dickschädel Dummkopf Esel Maultier Säugetier störrisch stur Tier
🐎	Pferd	Tiere & Natur	Pferd Rennen Rennpferd Tier
🦄	Einhorn	Tiere & Natur	Einhorn Einhorngesicht Gesicht
🦓	Zebra	Tiere & Natur	streifen Streifen tier zebra Zebra
🦌	Hirsch	Tiere & Natur	Gesicht Hirsch Tier
🦬	Bison	Tiere & Natur	Bison Büffel Herde Ochse Tier Wisent
🐮	Kuhgesicht	Tiere & Natur	Gesicht Kuh Kuhgesicht Tier
🐂	Ochse	Tiere & Natur	Kuh Ochse Sternzeichen Stier Tier Tierkreis
🐃	Wasserbüffel	Tiere & Natur	Büffel Tier Wasser Wasserbüffel
🐄	Kuh	Tiere & Natur	Bauernhof Kuh muh Tier
🐷	Schweinegesicht	Tiere & Natur	Gesicht Schwein Schweinegesicht Tier
🐖	Schwein	Tiere & Natur	Bauernhof Sau Schwein Tier
🐗	Wildschwein	Tiere & Natur	Eber Schwein Tier Wildschwein
🐽	Schweinerüssel	Tiere & Natur	Nase Schwein Schweinerüssel Tier
🐏	Widder	Tiere & Natur	Schaf Sternzeichen Tierkreis Widder
🐑	Schaf	Tiere & Natur	Bock mäh Schaf Tier Widder Wolle
🐐	Ziege	Tiere & Natur	Steinbock Sternzeichen Tier Tierkreis Ziege
🐪	Dromedar	Tiere & Natur	Dromedar einhöckrig Kamel Tier Wüste
🐫	Kamel	Tiere & Natur	Kamel Tier Wüste zweihöckrig
🦙	Lama	Tiere & Natur	Alpaca Alpaka Anden Kamel Lama Tier Vicuña Wolle
🦒	Giraffe	Tiere & Natur	flecken Flecken giraffe Giraffe tier
🐘	Elefant	Tiere & Natur	Elefant Tier
🦣	Mammut	Tiere & Natur	Aussterben groß Mammut Natur Stoßzahn Tier wollig
🦏	Nashorn	Tiere & Natur	Nashorn Rhinozeros Tier
🦛	Nilpferd	Tiere & Natur	Flusspferd Hippo Nilpferd Tier
🐭	Mäusegesicht	Tiere & Natur	Gesicht Maus Mäusegesicht Mausgesicht Nagetier Tier
🐁	Maus	Tiere & Natur	Maus Nage Tier
🐀	Ratte	Tiere & Natur	Nagetier Ratte Tier
🐹	Hamster	Tiere & Natur	Gesicht Hamster Hamstergesicht Tier
🐰	Hasengesicht	Tiere & Natur	Gesicht Hase Hasengesicht Kaninchen Karnickel Langohr Mümmelmann Nager Nagetier Tier
🐇	Hase	Tiere & Natur	Hase Kaninchen Karnickel Mümmelmann Nagetier Tier
🐿️	Streifenhörnchen	Tiere & Natur	Streifenhörnchen Tier
🦫	Biber	Tiere & Natur	Biber Biberschwanz Biberzahn Damm Natur Otter Tier
🦔	Igel	Tiere & Natur	igel Igel stachelig stacheln tier
🦇	Fledermaus	Tiere & Natur	Fledermaus Tier Vampir
🐻	Bär	Tiere & Natur	Bär Bärengesicht Gesicht Tier
🐻‍❄️	Eisbär	Tiere & Natur	Arktis Eisbär Nordpol weiß
🐨	Koala	Tiere & Natur	Koala Koalabär Koalagesicht Tier
🐼	Panda	Tiere & Natur	Gesicht Panda Pandabär Pandagesicht Tier
🦥	Faultier	Tiere & Natur	faul Faultier langsam Tier träge
🦦	Otter	Tiere & Natur	fischen Otter Tier verspielt
🦨	Stinktier	Tiere & Natur	Skunk stinken Stinktier Tier
🦘	Känguru	Tiere & Natur	Australien Beuteltier Down Under hüpfen Hüpfen Känguru Quokka Skippy springen Tier Wallaby
🦡	Dachs	Tiere & Natur	Dachs Dachse Frechdachs Honigdachs Ratel Tier
🐾	Tatzenabdrücke	Tiere & Natur	Abdruck Tatzen Tatzenabdrücke Tier
🦃	Truthahn	Tiere & Natur	Geflügel Pute Thanksgiving Truthahn
🐔	Huhn	Tiere & Natur	Geflügel Henne Huhn Tier Tierkopf
🐓	Hahn	Tiere & Natur	Hahn Tier
🐣	schlüpfendes Küken	Tiere & Natur	Ei Küken Küken in Eierschale Piep schlüpfen schlüpfendes Küken Tier Vogel
🐤	Küken	Tiere & Natur	Küken Kükenkopf Tier
🐥	Küken von vorne	Tiere & Natur	Geflügel Küken Küken in Frontansicht Küken von vorne Tier
🐦	Vogel	Tiere & Natur	Papagei Taube Tier Vogel Vogelkopf
🐧	Pinguin	Tiere & Natur	Pinguin Pinguinkopf Tier Vogel
🕊️	Taube	Tiere & Natur	fliegen Friede Frieden Friedenstaube Taube Vogel
🦅	Adler	Tiere & Natur	Adler Tier Vogel
🦆	Ente	Tiere & Natur	Ente Tier Vogel
🦢	Schwan	Tiere & Natur	hässliches Entlein Schwan Tier Vogel
🦉	Eule	Tiere & Natur	Eule Raubvogel Tier Uhu Vogel weise
🦤	Dodo	Tiere & Natur	Aussterben Dodo Dronte groß Mauritius Natur Tier Vogel
🪶	Feder	Tiere & Natur	Feder federleicht Federn fliegen Gefieder leicht Vogelfeder
🦩	Flamingo	Tiere & Natur	bunt farbenfroh Flamingo rosa Tier Tropen tropisch Vogel
🦚	Pfau	Tiere & Natur	bunt Pfau stolz stolzieren Tier Vogel
🦜	Papagei	Tiere & Natur	ausplaudern Papagei Pirat plappern sprechen Tier Vogel Wiederholen
🪽	Flügel	Tiere & Natur	Engel Engelsflügel Federn fliegen Flug Flügel himmlisch Mythologie Vogel
🐦‍⬛	schwarzer Vogel	Tiere & Natur	Amsel krächzen Krähe Rabe Schnabel schwarz schwarzer Vogel Tier Vogel
🪿	Gans	Tiere & Natur	blöd dumm dumme Gans Gans Gänserich Ganter Geflügel schnattern Tier Vogel
🐦‍🔥	Phönix	Tiere & Natur	Asche Fabelwesen Fantasy Feuer Feuervogel Phönix Reinkarnation Tier Vogel Wiedergeburt
🐸	Frosch	Tiere & Natur	Frosch Froschgesicht Gesicht grün quak Tier
🐊	Krokodil	Tiere & Natur	Krokodil Reptil Schnappi Tier
🐢	Schildkröte	Tiere & Natur	Schildkröte Tier
🦎	Eidechse	Tiere & Natur	Eidechse Reptil
🐍	Schlange	Tiere & Natur	Schlange Schlangenträger Sternzeichen Tier Tierkreis
🐲	Drachengesicht	Tiere & Natur	Drache Drachengesicht Gesicht Märchen Tier
🐉	Drache	Tiere & Natur	chinesisch Neujahr Drache Märchen Tier
🦕	Sauropode	Tiere & Natur	Brachiosaurus Brontosaurus Dino Dinosaurier Diplodocus Saurier Sauropode
🦖	T-Rex	Tiere & Natur	Dino dinosaurier Dinosaurier saurier Saurier t-rex T-Rex tree Tyrannosaurus Rex
🐳	blasender Wal	Tiere & Natur	blasender Wal Blasender Wal Meer Ozean Tier Wal
🐋	Wal	Tiere & Natur	Ozean Tier Wal
🐬	Delfin	Tiere & Natur	Delfin Meer Ozean Strand Tier
🫍	Orca	Tiere & Natur	Meer Meeressäuger Meerestier Orka Ozean Wal
🦭	Seehund	Tiere & Natur	Meer Ozean Robbe Seehund Seelöwe Tier
🐟	Fisch	Tiere & Natur	Aquarium Fisch Fische Meehr Sternzeichen Tier Tierkreis
🐠	Tropenfisch	Tiere & Natur	Fisch Tier Tropenfisch
🐡	Kugelfisch	Tiere & Natur	Fisch Kugelfisch kugelrund Meer Tier
🦈	Hai	Tiere & Natur	Fisch Hai Haifisch Meer Tier
🐙	Oktopus	Tiere & Natur	Krake Meer Oktopus Tier Tintenfisch
🐚	Schneckenhaus	Tiere & Natur	Muschel Schneckenhaus Strand Tier
🪸	Koralle	Tiere & Natur	Great Barrier Reef Klimawandel Koralle Korallenriff Meer Ozean Riff Tier
🪼	Qualle	Tiere & Natur	autsch brennen Gallert Glibber Meer Meeresbewohner Meerestier Nesseltier Ozean Qualle Tentakeln
🦀	Krebs	Tiere & Natur	Krabbe Krebs Meer Sternzeichen Strand Tierkreis
🦞	Hummer	Tiere & Natur	Hummer Lobster Meeresfrucht Meeresfrüchte Meerestier Scheren Tier
🦐	Garnele	Tiere & Natur	Garnele Gourmet Krustentier Meeresfrucht Shrimp
🦑	Tintenfisch	Tiere & Natur	Kalmar Tier Tintenfisch
🦪	Auster	Tiere & Natur	Auster Meer Muschel Perle tauchen Tier
🐌	Schnecke	Tiere & Natur	langsam Schnecke Tier
🦋	Schmetterling	Tiere & Natur	Insekt Schmetterling schön
🫌	Monarchfalter	Tiere & Natur	Hoffnung Insekt Metamorphose Raupe Veränderung Verwandlung Wechsel zart
🐛	Raupe	Tiere & Natur	gefräßig Insekt Raupe Tier
🐜	Ameise	Tiere & Natur	Ameise Insekt Tier
🐝	Biene	Tiere & Natur	Biene Honig Honigbiene Hummel Insekt Maja Natur Summ Tier
🪲	Käfer	Tiere & Natur	Insekt Käfer Krabbeltier Minzkäfer Tier Wanze
🐞	Marienkäfer	Tiere & Natur	Glückskäfer Insekt Käfer krabbel Marienkäfer Punkte Tier
🦗	Grille	Tiere & Natur	grashüpfer grille Grille Heuschrecke insekt tier zikade
🪳	Kakerlake	Tiere & Natur	Insekt Käfer Kakerlake krabbeln Krabbeltier Küchenschabe La Cucaracha Schabe Tier
🕷️	Spinne	Tiere & Natur	Insekt Spinne Tier
🕸️	Spinnennetz	Tiere & Natur	Netz Spinne Spinnennetz
🦂	Skorpion	Tiere & Natur	Horoskop Skorpion Sternzeichen Tierkreis
🦟	Mücke	Tiere & Natur	Biss Fieber Insekt Insektenbiss Insektenstich Krankheit Malaria Moskito Mücke Schnake Stechmücke Stich Tier Virus
🪰	Fliege	Tiere & Natur	Fliege fliegen Insekt Krankheit Made Mücke Plage Schmeißfliege Tier verwesen
🪱	Wurm	Tiere & Natur	Insekt Natur Parasit Regenwurm Ringelwurm Tier Wurm
🦠	Mikrobe	Tiere & Natur	Amöbe Amöben Bakterie Bakterien Einzeller Medizin Mikrobe Virus Wissenschaft
💐	Blumenstrauß	Tiere & Natur	Blumen Blumenstrauß Bouquet
🌸	Kirschblüte	Tiere & Natur	Blume Blüte Kirschblüte Kirsche Pflanze
💮	Blumenstempel	Tiere & Natur	Blume Blumenstempel
🪷	Lotusblüte	Tiere & Natur	Blume Buddhismus Erleuchtung Gleichmut Hinduismus Liebe Lotosblume Lotusblüte Pflanze Reinheit Ruhe Schönheit
🏵️	Rosette	Tiere & Natur	Pflanze Rosette
🌹	Rose	Tiere & Natur	Blume Blüte Pflanze Rose
🥀	welke Blume	Tiere & Natur	am sterben Blume sterbend verwelkt welk welke Blume welkende Blume
🌺	Hibiskus	Tiere & Natur	Blume Blüte Hibiskus Pflanze Rosa
🌻	Sonnenblume	Tiere & Natur	Blume Blüte Pflanze Sonne Sonnenblume
🌼	gelbe Blüte	Tiere & Natur	Blume Blüte gelbe Blüte Gelbe Blüte Pflanze
🌷	Tulpe	Tiere & Natur	Blume Blüte Pflanze Tulpe
🪻	Hyazinthe	Tiere & Natur	blaue Wiesenlupine blühen Blume Blüte Frühling Hyazinthe Lavendel lila Löwenmaul Lupine Pflanze violett
🌱	Spross	Tiere & Natur	junge Pflanze Spross
🪴	Topfpflanze	Tiere & Natur	Dekor Grünpflanze Haus Pflanze pflegen Topfpflanze wachsen Zimmerpflanze
🌲	Nadelbaum	Tiere & Natur	Baum Nadelbaum Pflanze Tannenbaum
🌳	Laubbaum	Tiere & Natur	Baum Blätter grün Laub Laubbaum Pflanze Wald
🌴	Palme	Tiere & Natur	Baum Kokusnuss Oase Palme Pflanze Strand Tropen
🌵	Kaktus	Tiere & Natur	Dürre Kaktus Natur Pflanze Trockenzeit Wüste
🌾	Reisähre	Tiere & Natur	Ähre Pflanze Reis Reisähre Reispflanze
🌿	Kräuter	Tiere & Natur	Blätter Kräuter Pflanze
☘️	Kleeblatt	Tiere & Natur	grün Kleeblatt Pflanze
🍀	Glücksklee	Tiere & Natur	Blatt Glück Glücksklee Klee Kleeblatt Pflanze Silverster vier vierblättrig Vierblättriges Kleeblatt
🍁	Ahornblatt	Tiere & Natur	Ahorn Ahornblatt Blatt Herbst Laub Pflanze
🍂	Laub	Tiere & Natur	Blatt Blätter Fallendes Laub Herbst Laub Pflanze
🍃	Blätter im Wind	Tiere & Natur	Blatt Blätter Blätter im Wind Laub Pflanze Wind
🪹	leeres Nest	Tiere & Natur	Heim leeres Nest Nest Nestbau nisten Vogelnest Zuhause
🪺	Nest mit Eiern	Tiere & Natur	Heim Nest Nest mit blauen Eiern Nest mit Eiern Nestbau nisten Vogelnest Zuhause
🍄	Fliegenpilz	Tiere & Natur	Fliegenpilz giftig Pilz
🪾	kahler Baum	Tiere & Natur	dürr kahl kahler Baum karg trocken Winter
🍇	Trauben	Essen & Trinken	Frucht Obst Traube Trauben Wein
🍈	Honigmelone	Essen & Trinken	cantaloupe Frucht Honigmelone Melone Obst
🍉	Wassermelone	Essen & Trinken	Frucht Melone Obst Wasser Wassermelone
🍊	Mandarine	Essen & Trinken	Apfelsine Frucht Mandarine Obst Orange Vitamin
🍋	Zitrone	Essen & Trinken	Frucht Obst sauer Zitrone Zitrusfrucht
🍋‍🟩	Limette	Essen & Trinken	Cocktail Essen Frucht Limette Obst Saft sauer Tequila tropisch Zitrusfrucht
🍌	Banane	Essen & Trinken	Banane Frucht Obst Schale
🍍	Ananas	Essen & Trinken	Ananas Frucht Obst
🥭	Mango	Essen & Trinken	Essen Frucht Früchte Mango Obst Shaker tropisch
🍎	roter Apfel	Essen & Trinken	Apfel Frucht Obst rot roter Apfel
🍏	grüner Apfel	Essen & Trinken	Apfel Frucht gesund grün grüner Apfel Obst
🍐	Birne	Essen & Trinken	Birne Frucht Obst
🍑	Pfirsich	Essen & Trinken	Frucht Obst Pfirsich
🍒	Kirschen	Essen & Trinken	Frucht Kirsche Kirschen Obst
🍓	Erdbeere	Essen & Trinken	Beere Erdbeere Essen Frucht Obst
🫐	Blaubeeren	Essen & Trinken	Beere blau Blaubeere Blaubeeren Essen Frucht Heidelbeere Heidelbeeren Lebensmittel Nahrung Obst
🥝	Kiwi	Essen & Trinken	Frucht Kiwi Obst
🍅	Tomate	Essen & Trinken	Essen Gemüse Obst Tomate
🫒	Olive	Essen & Trinken	Essen grün Lebensmittel Nahrung Olive Olivenöl Olivenzweig Zweig
🥥	Kokosnuss	Essen & Trinken	Colada Essen Frucht Kokosnuss Palme Piña
🥑	Avocado	Essen & Trinken	Avocado Essen Frucht
🍆	Aubergine	Essen & Trinken	Aubergine Gemüse
🥔	Kartoffel	Essen & Trinken	Essen Gemüse Kartoffel
🥕	Karotte	Essen & Trinken	Gemüse Karotte Möhre Mohrrübe
🌽	Maiskolben	Essen & Trinken	Gemüse Mais Maiskolben
🌶️	Peperoni	Essen & Trinken	Chili Paprika Peperoni Pfeffer Pflanze scharf
🫑	Paprika	Essen & Trinken	Essen Gemüse Gemüsepaprika grün Lebensmittel Nahrung Paprika Peperoni
🥒	Gurke	Essen & Trinken	Essen Gemüse Gurke Scheiben
🫝	Saure Gurke	Essen & Trinken	eingelegt Essig Gewürzgurke Gurke saure Gurke
🥬	Blattgemüse	Essen & Trinken	Blattgemüse blattgrün Essen Gemüse Grünkohl Grünzeug Kohl Kraut Mangold Pak Choi Pok Choi Salat Salatblatt Spinat
🥦	Brokkoli	Essen & Trinken	Broccoli Brokkoli essen Gemüse Gemüsekohl Kohl
🧄	Knoblauch	Essen & Trinken	Essen Geschmack Knoblauch Lebensmittel Nahrung Würze Zutat
🧅	Zwiebel	Essen & Trinken	Essen Geschmack Gewürz Lebensmittel Nahrung Würze Zwiebel
🥜	Erdnuss	Essen & Trinken	Erdnuss Essen
🫘	Bohnen	Essen & Trinken	Bohne Bohnen Essen Gemüse Hülsenfrucht Kidney-Bohne Kidneybohne Lebensmittel
🌰	Kastanie	Essen & Trinken	Kastanie Marone
🫚	Ingwer	Essen & Trinken	gesund Gewürz Ginger Ale Ingwer Ingwerbier scharf Wurzel würzig
🫛	Erbsenschote	Essen & Trinken	Bohne Edamame Erbse Erbsen Erbsenschote Essen Gemüse Hülsenfrucht Hülsenfrüchte Schote
🍄‍🟫	brauner Pilz	Essen & Trinken	braun Essen Fungus Gemüse Lebensmittel Natur Pflanze Pilz Wald
🫜	Wurzelgemüse	Essen & Trinken	Bete Garten Gemüse Rote Bete Rübe Wurzel
🍞	Brot	Essen & Trinken	Brot Brotlaib Essen Kohlenhydrate Laib Brot Toast Weißbrot Weizen
🥐	Croissant	Essen & Trinken	Corissant Croissant französisch Frühstück Frühstückshörnchen
🥖	Baguette	Essen & Trinken	Baguette Brot französisch Frühstück
🫓	Fladenbrot	Essen & Trinken	Arepa Brot Essen Fladenbrot Lavasch Lebensmittel Naan Nahrung Pita
🥨	Brezel	Essen & Trinken	brezel Brezel brezen brezn essen gedreht oktoberfest
🥯	Bagel	Essen & Trinken	Bäckerei Backwaren Bagel Brötchen Essen Frühstück Pausenbrot
🥞	Pfannkuchen	Essen & Trinken	Crepe Eierpfannkuchen Essen Pfannkuchen
🧇	Waffel	Essen & Trinken	Essen Lebensmittel Nahrung Waffel Waffel mit Butter
🧀	Käsestück	Essen & Trinken	Käse Käsestück
🍖	Fleischhachse	Essen & Trinken	Fleisch Fleischhachse Knochen Restaurant
🍗	Hähnchenschenkel	Essen & Trinken	Fleisch Geflügel Hähnchenschenkel Hühnerbein Restaurant
🥩	Fleischstück	Essen & Trinken	essen Fleisch Fleischstück Kotelett Lammkotelett rot Schnitzel Schweinekotelett Steak
🥓	Bacon	Essen & Trinken	Bacon Essen Frühstücksspeck Speck Speckstreifen
🍔	Hamburger	Essen & Trinken	Burger Fast Food Hamburger Restaurant
🍟	Pommes frites	Essen & Trinken	Fritten Pommes Pommes frites Pommes Frites
🍕	Pizza	Essen & Trinken	Pizza Pizzastück Pizzeria
🌭	Hotdog	Essen & Trinken	Essen Frankfurter Hot Dog Hotdog Wurst Würstchen
🥪	Sandwich	Essen & Trinken	brot Brot essen sandwich Sandwich
🌮	Taco	Essen & Trinken	Essen mexikanisch Taco
🌯	Burrito	Essen & Trinken	Burrito essen mexikanisch
🫔	Tamale	Essen & Trinken	Burrito eingewickelt Essen Lebensmittel mexikanisch Streetfood Tamale Wrap
🥙	Döner	Essen & Trinken	Döner Döner Kebab Falafel Wrap
🧆	Falafel	Essen & Trinken	Bällchen Essen Falafel Fleischbällchen Kichererbsen Lebensmittel Nahrung
🥚	Ei	Essen & Trinken	Ei Frühstück Frühstücksei
🍳	Spiegelei in Bratpfanne	Essen & Trinken	braten Bratpfanne Kochen Pfanne Spiegelei Spiegelei in Bratpfanne
🥘	Pfannengericht	Essen & Trinken	Essen Paella Pfannengericht Reispfanne
🍲	Topf mit Essen	Essen & Trinken	Eintopf Gericht Schüssel Suppe Topf mit Essen
🫕	Fondue	Essen & Trinken	Essen Fondue geschmolzen Käse Schokolade schweizerisch Topf
🥣	Schüssel mit Löffel	Essen & Trinken	brei Cerealien essen Frühstück haferbrei Reisbrei schüssel Schüssel mit Löffel suppe
🥗	Salat	Essen & Trinken	Blattgemüse Essen gesund grün Salat
🍿	Popcorn	Essen & Trinken	Kino Popcorn Snack
🧈	Butter	Essen & Trinken	Butter Essen Lebensmittel Milchprodukt Nahrung
🧂	Salz	Essen & Trinken	gesalzen Geschmack Gewürz Salz salzig Salzstreuer Würze Zutat
🥫	Konserve	Essen & Trinken	Büchse Dose essen Konserve
🍱	Bento-Box	Essen & Trinken	Bento Bento-Box Japanisches essen Sushi
🍘	Reiscracker	Essen & Trinken	Cracker Reiscracker
🍙	Reisbällchen	Essen & Trinken	Essen japanisch Reis Reisbällchen
🍚	Reis in Schüssel	Essen & Trinken	Essen Reis Reis in Schüssel
🍛	Reis mit Curry	Essen & Trinken	Curry Reis Reis mit Curry
🍜	Schüssel und Essstäbchen	Essen & Trinken	chinesisches Essen dampfend Eiernudeln Nudeln Schüssel Schüssel und Essstäbchen Stäbchen Suppe
🍝	Spaghetti	Essen & Trinken	Essse Nudeln mit Tomatensoße Pasta Restaurant Spaghetti
🍠	geröstete Süßkartoffel	Essen & Trinken	Essen Gemüse geröstet Süßkartoffel
🍢	Oden	Essen & Trinken	japanisches Gericht Oden Restaurant
🍣	Sushi	Essen & Trinken	japanisches Gericht Restaurant Sushi
🍤	frittierte Garnele	Essen & Trinken	frittierte Garnele Frittierte Garnele Garnele Restaurant tempura
🍥	Fischfrikadelle	Essen & Trinken	Fisch Fischfrikadelle Restaurant Spirale
🥮	Mondkuchen	Essen & Trinken	Essen Fest Festival Herbst Kuchen Mondfest Mondkuchen Pinyin Yuebing
🍡	Dango	Essen & Trinken	Dango japanisches Gericht Mochi-Kugeln auf einem Spieß Restaurant
🥟	Teigtasche	Essen & Trinken	chinesische Teigtasche dumpling empanada Empanada essen Gyōza Jiaozi kloß Pierogi potsticker Teigtasche
🥠	Glückskeks	Essen & Trinken	essen Glückskeks Prophezeiung
🥡	Takeaway-Schachtel	Essen & Trinken	chinesisches essen essen stäbchen Takeaway-Box Takeaway-Schachtel
🍦	Softeis	Essen & Trinken	Eis Softeis
🍧	Wassereis	Essen & Trinken	Eis Sorbet Wassereis zerstoßen
🍨	Eiscreme	Essen & Trinken	Eis Eisbecher Eiscreme Eisdiele
🍩	Donut	Essen & Trinken	Donut Doughnut Essen Kuchen süß
🍪	Keks	Essen & Trinken	Cookie Keks Plätchen
🎂	Geburtstagskuchen	Essen & Trinken	Essen feier Feier Geburtstag Geburtstagskuchen Geburtstagstorte happy birthday kerzen Kuchen Lebensmittel Torte
🍰	Torte	Essen & Trinken	Kuchen Kuchenstück Stück Torte Torte Tortenstück
🧁	Cupcake	Essen & Trinken	Bäckerei Cupcake Dessert Essen Gebäck Kalorienbombe Konditorei Muffin Nachspeise Streusel süß Zucker
🥧	Kuchen	Essen & Trinken	Essen Füllung Gebäck Kuchen Pastete Torte
🍫	Schokoladentafel	Essen & Trinken	Essen Schokolade Schokoladentafel Süßigkeit
🍬	Bonbon	Essen & Trinken	Bonbon süß Süßigkeit
🍭	Lutscher	Essen & Trinken	Lolli Lutscher Süßigkeit
🍮	Pudding	Essen & Trinken	Dessert Flan Nachspeise Nachtisch Pudding Schokolade Soße
🍯	Honigtopf	Essen & Trinken	Honig Honigtopf süß
🍼	Babyflasche	Essen & Trinken	Baby Babyflasche Fläschchen Flasche Kind Milch trinken
🥛	Glas Milch	Essen & Trinken	Getränk Glas Milch trinken
☕	Heißgetränk	Essen & Trinken	Cafe dampfend Getränk heiß Heißgetränk Kaffee Tasse Tee trinken
🫖	Teekanne	Essen & Trinken	Getränk Kanne Lebensmittel Tee Tee brühen Teekanne Teekrug trinken
🍵	Teetasse ohne Henkel	Essen & Trinken	Getränk grüner Tee Oolong Schale Tee Teetasse Teetasse ohne Henkel
🍶	Sake-Flasche mit Tasse	Essen & Trinken	Flasche Getränk Sake Sake-Flasche mit Tasse Sake-Flasche und -tasse Tasse trinken
🍾	Flasche mit knallendem Korken	Essen & Trinken	Champagner Flasche Flasche mit knallendem Korken Getränk knallen Korken Sekt trinken
🍷	Weinglas	Essen & Trinken	Alkohol Bar Glas Wein Weinglas
🍸	Cocktailglas	Essen & Trinken	Bar Cocktail Cocktailglas Drink martini
🍹	Cocktail	Essen & Trinken	Bar Cocktail exotisches Getränk
🍺	Bierkrug	Essen & Trinken	Bar Bier Bierkrug Krug Oktoberfest prost Weizenbier
🍻	Bierkrüge	Essen & Trinken	anstoßen Bier Bierkrüge Oktoberfest prosit prost Weizen
🥂	Sektgläser	Essen & Trinken	anstoßen Feier feiern Getränk Gläser prost Sekt Sektgläser
🥃	Trinkglas	Essen & Trinken	Bar Schnaps Trinkglas Whiskey
🫗	Flüssigkeit ausgießen	Essen & Trinken	ausgießen ausleeren Flüssigkeit ausgießen Getränk gießen Glas leer Missgeschick tropfende Flüssigkeit verschütten
🥤	Becher mit Strohhalm	Essen & Trinken	becher Becher mit Strohhalm brause erfrischung Saft Selters soda strohhalm trinken trinkhalm wasser
🧋	Bubble Tea	Essen & Trinken	Blase Bubble Tea Essen Getränk Lebensmittel Milch Perle Taiwan Tee
🧃	Trinkpäckchen	Essen & Trinken	Fruchtsaft Getränk Obstsaft Saft Saftpackung Trinkpäckchen
🧉	Mate-Tee	Essen & Trinken	Getränk Mate-Tee Tee
🧊	Eiswürfel	Essen & Trinken	Eisberg Eiswürfel gefroren kalt kühlen Würfel
🥢	Essstäbchen	Essen & Trinken	chinesisches essen essen Essstäbchen Hashi japanisches essen stäbchen Stäbchen
🍽️	Teller mit Messer und Gabel	Essen & Trinken	Gabel Geschirr kochen Messer Teller Teller mit Messer und Gabel
🍴	Messer und Gabel	Essen & Trinken	Abendessen Besteck Essen Frühstück Gabel Gabel und Messer Geschirr Hunger lecker Messer Messer und Gabel Mittagessen Restaurant
🥄	Löffel	Essen & Trinken	Besteck Löffel
🔪	Küchenmesser	Essen & Trinken	Küchenmesser Messer schneiden
🫙	Einmachglas	Essen & Trinken	Einmachglas Einweckglas Essen Gewürzglas leer leerer Behälter leeres Einweckglas leeres Glas Marmeladeglas Schraubglas
🏺	Amphore	Essen & Trinken	Amphore Gefäß kochen Krug Sternzeichen Tierkreis trinken Vase Wassermann
🌍	Globus mit Europa und Afrika	Reisen & Orte	Afrika Erde Europa Globus mit Europa und Afrika Weltkugel
🌎	Globus mit Amerika	Reisen & Orte	Erde Globus Globus mit Amerika Nordamerika Südamerika Weltkugel
🌏	Globus mit Asien und Australien	Reisen & Orte	Asien Australien Erde Globus Globus mit Asien und Australien Weltkugel
🌐	Globus mit Meridianen	Reisen & Orte	Breitengrad Globus mit Meridianen Längengrad
🗺️	Weltkarte	Reisen & Orte	Karte Landkarte reisen Welt Weltkarte
🗾	Umriss von Japan	Reisen & Orte	Japan Karte Umriss von Japan
🧭	Kompass	Reisen & Orte	Himmelsrichtung Kompass magnetisch Navigation Orientierung Richtung Windrose
🏔️	schneebedeckter Berg	Reisen & Orte	Berg Gebirge kalt Schnee schneebedeckter Berg Schneebedeckter Berg
⛰️	Berg	Reisen & Orte	Berg Gebirge
🛘	Erdrutsch	Reisen & Orte	Berg Erdbeben Felsen Gefahr Katastrophe Lawine Murenabgang Murgang Schlammlawine
🌋	Vulkan	Reisen & Orte	Ausbruch Berg Lava Vulkan Vulkanausbruch Wetter
🗻	Fuji	Reisen & Orte	Berg Fuji Vulkan
🏕️	Camping	Reisen & Orte	campen Camping Zelt zelten
🏖️	Strand mit Sonnenschirm	Reisen & Orte	Meer Sonnenschirm Strand Strand mit Sonnenschirm
🏜️	Wüste	Reisen & Orte	heiß Wüste
🏝️	einsame Insel	Reisen & Orte	einsam einsame Insel Einsame Insel Insel Meer Palme Strand verlassen
🏞️	Nationalpark	Reisen & Orte	Berg Fluss Nationalpark Natur Park Schutzgebiet
🏟️	Stadion	Reisen & Orte	Arena Stadion
🏛️	antikes Gebäude	Reisen & Orte	antik antikes Gebäude Antikes Gebäude Gebäude klassizistisch
🏗️	Kran	Reisen & Orte	Bau bauen Kran
🧱	Ziegelstein	Reisen & Orte	bauen Grenze Klinker Mauer Mauerwerk Mörtel Wand Ziegel Ziegelstein Ziegelsteine zugemauert
🪨	Felsen	Reisen & Orte	Felsen felsig hart Natur schwer Stein steinig
🪵	Holz	Reisen & Orte	Baumstamm Feuerholz Holz holzig Holzscheite Lagerfeuer
🛖	Hütte	Reisen & Orte	Behausung Gebäude Haus Hütte Jurte Objekt Rundhaus Schutz
🏘️	Wohnhäuser	Reisen & Orte	Dorf Gebäude Haus Häuser Wohnhaus Wohnhäuser Wohnsiedlung
🏚️	verfallenes Haus	Reisen & Orte	Gebäude Haus heruntergekommen verfallen verfallenes Haus verlassen Verlassenes Haus
🏠	Haus	Reisen & Orte	Gebäude Haus Zuhause
🏡	Haus mit Garten	Reisen & Orte	Baum Haus Haus mit Baum Haus mit Garten
🏢	Bürogebäude	Reisen & Orte	Bürogebäude Hochhaus
🏣	japanisches Postgebäude	Reisen & Orte	Japan japanisches Postgebäude Japanisches Postgebäude Post
🏤	Postgebäude	Reisen & Orte	Europa Europäisches Postgebäude Post Postgebäude
🏥	Krankenhaus	Reisen & Orte	Ambulanz Arzt Gebäude krank Krankenhaus Medizin Notaufnahme
🏦	Bank	Reisen & Orte	Bank Gebäude Geld
🏨	Hotel	Reisen & Orte	Gebäude Hotel übernachten Unterkunft
🏩	Stundenhotel	Reisen & Orte	Gebäude Hotel Liebe Stundenhotel Unterkunft
🏪	Minimarkt	Reisen & Orte	einkaufen Gebäude Geschäft Lebensmittel Minimarkt
🏫	Schule	Reisen & Orte	Gebäude Schule Schulgebäude
🏬	Kaufhaus	Reisen & Orte	einkaufen Gebäude Geschäft Kaufhaus shoppen
🏭	Fabrik	Reisen & Orte	Fabrik Fabrikgebäude Gebäude
🏯	japanisches Schloss	Reisen & Orte	Bauwerk Gebäude Japan japanisch japanisches Schloss Japanisches Schloss Schloss
🏰	Schloss	Reisen & Orte	Bauwerk Burg Europa europäisch Gebäude Märchen Märchenschloss Schloss
💒	Hochzeit	Reisen & Orte	Herz Hochzeit Kirche
🗼	Tokyo Tower	Reisen & Orte	Fernsehturm Tokio Tokyo Tower
🗽	Freiheitsstatue	Reisen & Orte	Amerika Freiheit Freiheitsstatue
⛪	Kirche	Reisen & Orte	Christ Christentum christlich Gebäude Kirche Kreuz Religion
🕌	Moschee	Reisen & Orte	Islam Moschee Moslem Muslim Religion
🛕	Hindutempel	Reisen & Orte	Gebäude Hindu Hindutempel Tempel
🕍	Synagoge	Reisen & Orte	Jude jüdisch Religion Synagoge Tempel
⛩️	Shinto-Schrein	Reisen & Orte	Religion Schrein Shinto Shinto-Schrein
🕋	Kaaba	Reisen & Orte	Hajj Islam Kaaba Moslem Muslim Religion
⛲	Springbrunnen	Reisen & Orte	Brunnen Garten Park Springbrunnen
⛺	Zelt	Reisen & Orte	Camping Campingurlaub Zelt Zeltplatz
🌁	neblig	Reisen & Orte	Nebel neblig Wetter
🌃	Sternenhimmel	Reisen & Orte	City Hochhäuser Nacht Skyline Stadt Sterne Sternenhimmel
🏙️	Skyline	Reisen & Orte	Gebäude Großstadt Häuser Hochhäuser Skyline Stadt Wolkenkratzer
🌄	Sonnenaufgang über Bergen	Reisen & Orte	Berge Sonnenaufgang Sonnenaufgang über Bergen
🌅	Sonnenaufgang über dem Meer	Reisen & Orte	Meer Sonnenaufgang Sonnenaufgang über dem Meer
🌆	Abendstimmung in der Stadt	Reisen & Orte	Abendstimmung in der Stadt Hochhäuser New York Skyline Sonnenaufgang Sonnenuntergang Wolkenkratzer
🌇	Sonnenuntergang in der Stadt	Reisen & Orte	Großstadt Hochhäuser Morgenrot Sonnenaufgang Sonnenuntergang Sonnenuntergang in der Stadt Wolkenkratzer
🌉	Brücke vor Nachthimmel	Reisen & Orte	Brücke Brücke vor Nachthimmel Golden Gate Nacht nachts
♨️	heiße Quellen	Reisen & Orte	Dampf dampfend heiß heiße Quelle heiße Quellen Quelle Quellen
🎠	Karussellpferd	Reisen & Orte	Karussell Karussellpferd Pferd reiten
🛝	Spielplatzrutsche	Reisen & Orte	Rutschbahn Rutsche spielen Spielplatz Spielplatzrutsche Vergnügungspark
🎡	Riesenrad	Reisen & Orte	Freizeitpark Rad Riesenrad Volksfest
🎢	Achterbahn	Reisen & Orte	Achterbahn Freizeitpark Volksfest
💈	Barbershop-Säule	Reisen & Orte	Barbershop-Säule Friseur Herrenfriseur Säule
🎪	Zirkuszelt	Reisen & Orte	Unterhaltung Zelt Zirkus Zirkuszelt
🚂	Dampflokomotive	Reisen & Orte	Bahn Dampf Dampflok Dampflokomotive Fahrzeug Lokomotive Schiene Zug
🚃	Eisenbahnwagen	Reisen & Orte	Eisenbahnwagen Fahrzeug Straßenbahn Straßenbahnwagen Tram Wagen Waggon Wagon Zug
🚄	Hochgeschwindigkeitszug mit spitzer Nase	Reisen & Orte	Hochgeschwindigkeitszug mit spitzer Nase ICE Shinkansen TGV Zug
🚅	Hochgeschwindigkeitszug	Reisen & Orte	Bahn Hochgeschwindigkeitszug Japan Shinkansen Zug
🚆	Zug	Reisen & Orte	Bahn Eisenbahn ICE Zug
🚇	U-Bahn	Reisen & Orte	Metro U-Bahn
🚈	S-Bahn	Reisen & Orte	Bahn ICE Monorail S-Bahn Zug
🚉	Bahnhof	Reisen & Orte	Bahn Bahnhof Zug
🚊	Straßenbahn	Reisen & Orte	Straßenbahn Tram Verkehrsmittel
🚝	Einschienenbahn	Reisen & Orte	Bahn Einschienenbahn Magnetschwebebahn Monorail
🚞	Bergbahn	Reisen & Orte	Bahn Bergbahn Bimmelbahn Zug
🚋	Straßenbahnwagen	Reisen & Orte	Straßenbahn Straßenbahnwagen Tram Tramwagen Transport Verkehrsmittel Waggon
🚌	Bus	Reisen & Orte	Bus Fahrzeug Schulbus
🚍	Bus von vorne	Reisen & Orte	Bus Bus von vorne Verkehrsmittel Vorderansicht Bus
🚎	Oberleitungsbus	Reisen & Orte	Oberleitungsbus Straßenbahn Trolleybus
🚐	Kleinbus	Reisen & Orte	Bus Fahrzeug Kleinbus
🚑	Krankenwagen	Reisen & Orte	Ambulanz Krankenwagen Notfall
🚒	Feuerwehrauto	Reisen & Orte	Brand Feuerwehrauto Löschfahrzeug
🚓	Polizeiwagen	Reisen & Orte	Polizei Polizeiwagen Streifenwagen
🚔	Polizeiwagen von vorne	Reisen & Orte	Polizei Polizeiwagen von vorne Streifenwagen Vorderansicht Polizeiwagen
🚕	Taxi	Reisen & Orte	Auto Fahrzeug Taxi
🚖	Taxi von vorne	Reisen & Orte	Auto fahren gelb Taxi Taxi von vorne Vorderansicht Taxi
🚗	Auto	Reisen & Orte	Auto fahren Fahrzeug rot Verkehr
🚘	Auto von vorne	Reisen & Orte	Auto Auto von vorne Automobil Fahrzeug rot Vorderansicht Auto
🚙	Wohnmobil	Reisen & Orte	Auto blau fahren verreisen Wohnmobil
🛻	Pick-up	Reisen & Orte	Auto fahren Fahrzeug Laster Lastwagen Lieferwagen LKW Pick-up Transport
🚚	Lieferwagen	Reisen & Orte	Lastwagen Lieferwagen LKW
🚛	Sattelzug	Reisen & Orte	Lastwagen LKW Sattelzug umziehen ziehen um
🚜	Traktor	Reisen & Orte	Bauernhof Landwirtschaft Traktor Trecker
🏎️	Rennauto	Reisen & Orte	Autorennen Rennauto
🏍️	Motorrad	Reisen & Orte	Moped Motorrad Motorrennen
🛵	Motorroller	Reisen & Orte	Motoroller Motorroller Roller Vespa
🦽	manueller Rollstuhl	Reisen & Orte	Barrierefreiheit Behinderung manueller Rollstuhl Rollstuhl
🦼	elektrischer Rollstuhl	Reisen & Orte	Barrierefreiheit Behinderung elektrischer Rollstuhl Rollstuhl
🛺	Autorikscha	Reisen & Orte	Autorikscha Fahrzeug Tuk-Tuk
🚲	Fahrrad	Reisen & Orte	BMX Fahrrad Rad Radeln Radler Spinning
🛴	Tretroller	Reisen & Orte	Roller Tretroller
🛹	Skateboard	Reisen & Orte	Board Brett Räder Skateboard Skateboard fahren skaten Skater
🛼	Rollschuh	Reisen & Orte	Rollen Rollerskate Rollschuh Rollschuh laufen Schuh Sport
🚏	Bushaltestelle	Reisen & Orte	Bus Bushaltestelle Haltestelle
🛣️	Autobahn	Reisen & Orte	Autobahn Schnellstraße
🛤️	Bahngleis	Reisen & Orte	Bahn Bahngleis Gleise Schienen
🛢️	Ölfass	Reisen & Orte	Fass Öl Ölfass
⛽	Tanksäule	Reisen & Orte	Benzin Tanke tanken Tanksäule Tankstelle
🛞	Autorad	Reisen & Orte	Autorad Autoreifen drehen Rad Reifen Reifen mit Felgen rotieren
🚨	Polizeilicht	Reisen & Orte	Polizei Polizeilicht Sirene
🚥	horizontale Verkehrsampel	Reisen & Orte	Ampel horizontale Verkehrsampel Horizontale Verkehrsampel Verkehrsampel vertikal
🚦	vertikale Verkehrsampel	Reisen & Orte	Ampel horizontal Verkehrsampel vertikale Verkehrsampel Vertikale Verkehrsampel
🛑	Stoppschild	Reisen & Orte	achteckig Schild Stopp Stoppschild
🚧	Baustellenabsperrung	Reisen & Orte	Baustelle Baustellenabsperrung Baustellenschild Schild
🛙	Leuchtturm	Reisen & Orte	Hoffnung Leuchtfeuer Licht Meer Orientierung Schiffe Seefahrt Wegweiser
⚓	Anker	Reisen & Orte	Anker Hafen Meer
🛟	Rettungsring	Reisen & Orte	Leben retten Lebensretter retten Rettung Rettungsring Schwimmring Sicherheit
⛵	Segelboot	Reisen & Orte	Boot Segelboot
🛶	Kanu	Reisen & Orte	Boot Kanu Wassersport
🚤	Schnellboot	Reisen & Orte	Boot Luxus Schnellboot See Sommer Wasser Yacht
🛳️	Passagierschiff	Reisen & Orte	Aida Passagierschiff Rundreise Schiff Seereise Traumschiff
⛴️	Fähre	Reisen & Orte	Fähre Schiff
🛥️	Motorboot	Reisen & Orte	Boot Motorboot Schiff
🚢	Schiff	Reisen & Orte	Dampfer Kreuzfahrtschiff Schiff Traumschiff
✈️	Flugzeug	Reisen & Orte	Flieger Flugzeug
🛩️	kleines Flugzeug	Reisen & Orte	Flugzeug klein kleines Flugzeug Kleines Flugzeug Privatjet
🛫	Abflug	Reisen & Orte	Abflug fliegen Flughafen Flugzeug Start Start eines Flugzeugs
🛬	Landung eines Flugzeugs	Reisen & Orte	Ankunft Flieger Flughafen Flugzeug landen Landung Landung eines Flugzeugs
🪂	Fallschirm	Reisen & Orte	Fallschirm Fallschirmspringen Paragliding Skydiving Sport
💺	Sitzplatz	Reisen & Orte	Bus Flugzeug Sitz Sitzplatz Zug
🚁	Hubschrauber	Reisen & Orte	fliegen Helikopter Hubschrauber reisen
🚟	Schwebebahn	Reisen & Orte	Hängebahn Schwebebahn
🚠	Bergschwebebahn	Reisen & Orte	Bergschwebebahn Schwebebahn
🚡	Bergseilbahn	Reisen & Orte	Bergseilbahn Gondel Seilbahn
🛰️	Satellit	Reisen & Orte	Satellit Sputnik Weltraum
🚀	Rakete	Reisen & Orte	All Rakete Weltraum
🛸	fliegende Untertasse	Reisen & Orte	Alien Außerirdisch fliegende Untertasse UFO
🛎️	Rezeptionsklingel	Reisen & Orte	Klingel Rezeptionsklingel
🧳	Gepäck	Reisen & Orte	Ballast Gepäck Hartschalenkoffer Koffer Reise Trolley-Tasche
⌛	Sanduhr	Reisen & Orte	Prozess Sanduhr Vorgang läuft Zeit
⏳	laufende Sanduhr	Reisen & Orte	laufende Sanduhr Laufende Sanduhr Prozess Sanduhr Vorgang läuft
⌚	Armbanduhr	Reisen & Orte	Armbanduhr Uhr Zeit
⏰	Wecker	Reisen & Orte	Uhr Uhrzeit Wecker Zeit
⏱️	Stoppuhr	Reisen & Orte	Stoppuhr Uhr Zeit
⏲️	Zeitschaltuhr	Reisen & Orte	Timer Uhr Zeitschaltuhr
🕰️	Kaminuhr	Reisen & Orte	Kaminuhr tick tack Uhr
🕛	Ziffernblatt 12:00 Uhr	Reisen & Orte	0 Uhr 12 12:00 Uhr Mittag Mitternacht Uhr Ziffernblatt 12:00 Uhr Ziffernblatt 12.00 Uhr zwölf Uhr
🕧	12:30 Uhr	Reisen & Orte	00:30 12:30 halb eins Uhr Zeit Ziffernblatt 12:30 Uhr Ziffernblatt 12.30 Uhr
🕐	1:00 Uhr	Reisen & Orte	01:00 1 1:00 Uhr 13:00 Punkt eins Uhr Zeit Ziffernblatt 1:00 Uhr Ziffernblatt 1.00 Uhr
🕜	1:30 Uhr	Reisen & Orte	1 Uhr 30 1:30 Uhr halb zwei Uhr Ziffernblatt 1:30 Uhr Ziffernblatt 1.30 Uhr
🕑	2:00 Uhr	Reisen & Orte	2 2:00 Uhr Uhr Zeit Ziffernblatt 2:00 Uhr Ziffernblatt 2.00 Uhr
🕝	2:30 Uhr	Reisen & Orte	2:30 Uhr halb drei Uhr Zeit Ziffernblatt 2:30 Uhr Ziffernblatt 2.30 Uhr
🕒	3:00 Uhr	Reisen & Orte	3 3:00 Uhr Uhr Zeit Ziffernblatt 3:00 Uhr Ziffernblatt 3.00 Uhr
🕞	3:30 Uhr	Reisen & Orte	3:30 Uhr halb vier Uhr Ziffernblatt 3:30 Uhr Ziffernblatt 3.30 Uhr
🕓	4:00 Uhr	Reisen & Orte	4 4:00 Uhr Uhr Zeit Ziffernblatt 4:00 Uhr Ziffernblatt 4.00 Uhr
🕟	4:30 Uhr	Reisen & Orte	04:30 16:30 4:30 Uhr halb fünf Uhr Zeit Ziffernblatt 4:30 Uhr Ziffernblatt 4.30 Uhr
🕔	5:00 Uhr	Reisen & Orte	05:00 17:00 5 5:00 Uhr Punkt fünf Uhr Zeit Ziffernblatt 5:00 Uhr Ziffernblatt 5.00 Uhr
🕠	5:30 Uhr	Reisen & Orte	05:30 17:30 5:30 Uhr halb sechs Uhr Ziffernblatt 5:30 Uhr Ziffernblatt 5.30 Uhr
🕕	6:00 Uhr	Reisen & Orte	6 6:00 Uhr Uhr Zeit Ziffernblatt 6:00 Uhr Ziffernblatt 6.00 Uhr
🕡	6:30 Uhr	Reisen & Orte	6:30 Uhr halb sieben Uhr Ziffernblatt 6.30 Uhr
🕖	7:00 Uhr	Reisen & Orte	7 7:00 Uhr Uhr Ziffernblatt 7:00 Uhr Ziffernblatt 7.00 Uhr
🕢	7:30 Uhr	Reisen & Orte	7:30 Uhr halb acht Uhr Zeit Ziffernblatt 7:30 Uhr Ziffernblatt 7.30 Uhr
🕗	8:00 Uhr	Reisen & Orte	8 8:00 Uhr Uhr um 8 Zeit Ziffernblatt 8:00 Uhr Ziffernblatt 8.00 Uhr
🕣	8:30 Uhr	Reisen & Orte	8:30 Uhr halb neun Uhr Ziffernblatt 8:30 Uhr Ziffernblatt 8.30 Uhr
🕘	9:00 Uhr	Reisen & Orte	9 9:00 Uhr Uhr Zeit Ziffernblatt 9:00 Uhr Ziffernblatt 9.00 Uhr
🕤	9:30 Uhr	Reisen & Orte	9:30 Uhr halb zehn Uhr Zeit Ziffernblatt 9:30 Uhr Ziffernblatt 9.30 Uhr
🕙	10:00 Uhr	Reisen & Orte	10 10:00 Uhr Uhr Zeit Ziffernblatt 10:00 Uhr Ziffernblatt 10.00 Uhr
🕥	10:30 Uhr	Reisen & Orte	10:30 Uhr halb elf Uhr Ziffernblatt 10:30 Uhr Ziffernblatt 10.30 Uhr
🕚	11:00 Uhr	Reisen & Orte	11 11:00 Uhr Uhr Zeit Ziffernblatt 11:00 Uhr Ziffernblatt 11.00 Uhr
🕦	11:30 Uhr	Reisen & Orte	11:30 Uhr halb zwölf Uhr Zeit Ziffernblatt 11:30 Uhr Ziffernblatt 11.30 Uhr
🌑	Neumond	Reisen & Orte	Mond Neumond
🌒	erstes Mondviertel	Reisen & Orte	erstes Mondviertel Erstes Mondviertel Mond zunehmend
🌓	zunehmender Halbmond	Reisen & Orte	Halbmond Mond zunehmend zunehmender Halbmond Zunehmender Halbmond
🌔	zweites Mondviertel	Reisen & Orte	Mond zunehmend zweites Mondviertel Zweites Mondviertel
🌕	Vollmond	Reisen & Orte	Mond Vollmond
🌖	drittes Mondviertel	Reisen & Orte	abnehmend drittes Mondviertel Drittes Mondviertel Mond
🌗	abnehmender Halbmond	Reisen & Orte	abnehmend abnehmender Halbmond Abnehmender Halbmond Halbmond
🌘	letztes Mondviertel	Reisen & Orte	abnehmend letztes Mondviertel Letztes Mondviertel Mond Nacht
🌙	Mondsichel	Reisen & Orte	Mond Mondsichel Nacht
🌚	Neumond mit Gesicht	Reisen & Orte	Gesicht Mond Mondgesicht Neumond Neumond mit Gesicht
🌛	Mondsichel mit Gesicht links	Reisen & Orte	Gesicht Mond Mondsichel Mondsichel mit Gesicht links Weltall
🌜	Mondsichel mit Gesicht rechts	Reisen & Orte	Gesicht Mondsichel Mondsichel mit Gesicht rechts Nacht
🌡️	Thermometer	Reisen & Orte	Temperatur Thermometer Wetter
☀️	Sonne	Reisen & Orte	Sonne Sonnenstrahlen sonnig Strahlen Wetter
🌝	Vollmond mit Gesicht	Reisen & Orte	Gesicht Vollmond Vollmond mit Gesicht
🌞	Sonne mit Gesicht	Reisen & Orte	Gesicht Sonne Sonne mit Gesicht Sonnengesicht Sonnenschein
🪐	Ringplanet	Reisen & Orte	Gasplanet Himmelskörper Planet Ringplanet Saturn
⭐	weißer mittelgroßer Stern	Reisen & Orte	astronomie gelber Stern Himmel Stern weißer mittelgroßer Stern
🌟	funkelnder Stern	Reisen & Orte	funkeln funkelnder Stern Funkelnder Stern glitzern Stern
🌠	Sternschnuppe	Reisen & Orte	Himmel Sternschnuppe
🌌	Milchstraße	Reisen & Orte	Galaxie Milchstraße Universum
☁️	Wolke	Reisen & Orte	Wetter Wolke wolkig
⛅	Sonne hinter Wolke	Reisen & Orte	Sonne Sonne hinter Wolke Wolke wolkig
⛈️	Wolke mit Blitz und Regen	Reisen & Orte	Blitz Gewitter Regen Wetter Wolke Wolke mit Blitz und Regen wolkig
🌤️	Sonne hinter kleiner Wolke	Reisen & Orte	bewölkt kleine Wolke Sonne Sonne hinter kleiner Wolke Wetter Wolke
🌥️	Sonne hinter großer Wolke	Reisen & Orte	bewölkt große Wolke Sonne Sonne hinter großer Wolke Wetter Wolke
🌦️	Sonne hinter Regenwolke	Reisen & Orte	Regenwolke Sonne Sonne hinter Regenwolke Wetter
🌧️	Wolke mit Regen	Reisen & Orte	Regen Regenwolke Wetter Wolke Wolke mit Regen
🌨️	Wolke mit Schnee	Reisen & Orte	kalt Schnee Wetter Wolke Wolke mit Schnee
🌩️	Wolke mit Blitz	Reisen & Orte	Blitz Gewitter Wetter Wolke Wolke mit Blitz
🌪️	Wirbelsturm	Reisen & Orte	Tornado Wetter Wirbelsturm
🌫️	Nebel	Reisen & Orte	Nebel neblig Wetter
🌬️	Wind	Reisen & Orte	Wetter Wind windig
🌀	Wirbel	Reisen & Orte	Spirale Wirbel Wirbelsturm
🌈	Regenbogen	Reisen & Orte	Regenbogen Wetter
🌂	geschlossener Regenschirm	Reisen & Orte	geschlossener Regenschirm Geschlossener Regenschirm Regen Regenschirm
☂️	Regenschirm	Reisen & Orte	Bekleidung Regen Regenschirm Wetter
☔	Regenschirm im Regen	Reisen & Orte	Regen Regenschirm Regenschirm im Regen
⛱️	aufgestellter Sonnenschirm	Reisen & Orte	aufgestellt aufgestellter Sonnenschirm Aufgestellter Sonnenschirm Sonnenschirm Strand
⚡	Hochspannung	Reisen & Orte	Blitz Elektrizität Gefahr Gewitter Hochspannung Hochspannungszeichen Strom
❄️	Schneeflocke	Reisen & Orte	Flocke kalt Schnee Schneeflocke schneien Wetter Winter
☃️	Schneemann im Schnee	Reisen & Orte	Schnee Schneemann Schneemann im Schnee
⛄	Schneemann ohne Schneeflocken	Reisen & Orte	kalt Schnee Schneemann Schneemann ohne Schneeflocken Winter
☄️	Komet	Reisen & Orte	Komet Weltall
🪋	Meteor	Reisen & Orte	Atmosphäre Feuerkugel Gestein Meteor Sternschnuppe verglühen
🔥	Feuer	Reisen & Orte	brennen Feuer Flamme heiß
💧	Tropfen	Reisen & Orte	Schweiß Träne Tropfen Wasser Wassertropfen
🌊	Welle	Reisen & Orte	Meer Welle
🎃	Halloweenkürbis	Aktivitäten	Halloween Halloweenkürbis Herbst Kürbis Kürbislaterne
🎄	Weihnachtsbaum	Aktivitäten	Baum Tanne Weihnachten Weihnachtsbaum
🎆	Feuerwerk	Aktivitäten	Feuerwerk Silvester
🎇	Wunderkerze	Aktivitäten	Feiern Feuerwerk Party Wunderkerze
🧨	Feuerwerkskörper	Aktivitäten	Dynamit Explosion explosiv Feuer Feuerwerk Feuerwerkskörper Funken Knall knallen Knaller Kracher Silvester sprengen Sprengstoff Zündstoff
✨	funkelnde Sterne	Aktivitäten	* funkel funkeln funkelnde Sterne Funkelnde Sterne Sterne
🎈	Luftballon	Aktivitäten	Ballon Feier Geburtstag Luftballon
🎉	Konfettibombe	Aktivitäten	Böller Feier juhu Knaller Konfetti Konfettibombe Party super yay
🎊	Konfettiball	Aktivitäten	Feier Konfetti Konfettiball Party
🎋	Tanabata-Baum	Aktivitäten	Baum Fest Japan Sternenfest Tanabata-Baum Zettel
🎍	Piniendekoration	Aktivitäten	Japan Neujahrsfest Piniendekoration
🎎	japanische Puppen	Aktivitäten	japanische Puppen Japanische Puppen Puppenfest Japan
🎏	traditionelle japanische Windsäcke	Aktivitäten	Feier Karpfen traditionelle japanische Windsäcke Traditionelle japanische Windsäcke Windsäcke
🎐	japanisches Windspiel	Aktivitäten	Bimmel Feier Glocke japanisches Windspiel Japanisches Windspiel Wind
🎑	traditionelles Mondfest	Aktivitäten	Japan Mond Mondfest traditionelles Mondfest Traditionelles Mondfest
🧧	roter Umschlag	Aktivitäten	Geld Geschenk Glück Hong Bao Hongbao roter Umschlag
🎀	pinke Schleife	Aktivitäten	Feier Geschenk pink rosa Schleife
🎁	Geschenk	Aktivitäten	Feier Geburtstag Geschenk Schachtel Schleife Überraschung verpackt Weihnachten
🎗️	Gedenkschleife	Aktivitäten	Gedenkschleife Schleife
🎟️	Eintrittskarten	Aktivitäten	Billet Eintrittskarte Eintrittskarten Ticket
🎫	Ticket	Aktivitäten	Konzert Ticket Unterhaltung
🎖️	Militärorden	Aktivitäten	Militärorden Orden
🏆	Pokal	Aktivitäten	Bundesliga Champion gewinnen Pokal Preis Sieger Sport Trophäe
🏅	Sportmedaille	Aktivitäten	Gewinn Goldmedaille Medaille Sportmedaille
🥇	Goldmedaille	Aktivitäten	Erster Gewinn Goldmedaille Medaille 1. Platz
🥈	Silbermedaille	Aktivitäten	Medaille 2. Platz Silbermedaille Zweiter
🥉	Bronzemedaille	Aktivitäten	Bronzemedaille Dritter Medaille 3. Platz
⚽	Fußball	Aktivitäten	Ball Bundesliga Fußball Messi
⚾	Baseball	Aktivitäten	Ball Baseball
🥎	Softball	Aktivitäten	Ball Baseball Handschuh Softball Sport Unterarm werfen
🏀	Basketball	Aktivitäten	Ball Basketball Korb Sport
🏐	Volleyball	Aktivitäten	Ball Sport Volleyball
🏈	Football	Aktivitäten	American Football Amerika Ball Football Sport Super Bowl
🏉	Rugbyball	Aktivitäten	Ball Rugby Rugbyball Sport
🎾	Tennisball	Aktivitäten	Ball Sport Tennis Tennisball
🥏	Frisbee	Aktivitäten	Disc Disk fliegende Untertasse Frisbee Scheibe Ultimate
🎳	Bowling	Aktivitäten	Bowling Bowlingkugel Kugel Spiel
🏏	Kricket	Aktivitäten	Ball Cricket Kricket Schläger
🏑	Feldhockey	Aktivitäten	Feldhockey Hockey Schläger
🏒	Eishockey	Aktivitäten	Eishockey Eishockey-Schläger und Puck Hockey Puck Schläger
🥍	Lacrosse	Aktivitäten	Ball Lacrosse Schläger Sport Stick Stock Tor
🏓	Tischtennis	Aktivitäten	Ball Ping Pong Schläger Spiel Sport Tischtennis
🏸	Badminton	Aktivitäten	Badminton Federball Schläger
🥊	Boxhandschuh	Aktivitäten	Boxen Boxhandschuh Handschuh Sport
🥋	Kampfsportanzug	Aktivitäten	Judo Kampfkunst Kampfsport Kampfsportanzug Karate Taekwondo
🥅	Tor	Aktivitäten	Fußball Netz Sport Tor
⛳	Golffahne	Aktivitäten	Golffahne Golfplatz
⛸️	Schlittschuh	Aktivitäten	Eislauf Schlittschuh
🎣	Angel mit Fisch	Aktivitäten	Angel mit Fisch Angeln Entspannung
🤿	Tauchmaske	Aktivitäten	schnorcheln schwimmen Sport Sporttauchen tauchen Tauchmaske
🎽	Laufshirt	Aktivitäten	Laufen Laufshirt Laufshirt mit Schärpe Schärpe Sport
🎿	Ski	Aktivitäten	Ski Ski und Stöcke
🛷	Schlitten	Aktivitäten	Rodel Rodeln Schlitten Schnee
🥌	Curlingstein	Aktivitäten	Curlingstein Spiel Sport Stein
🎯	Darts	Aktivitäten	Dart Darts Pfeil Spiel Volltreffer Zielscheibe
🪀	Jo-Jo	Aktivitäten	Jo-Jo Spielzeug Yo-Yo
🪁	Drachen	Aktivitäten	Drachen fliegen hochfliegen steigen Wind
🔫	Wasserpistole	Aktivitäten	Pistole Revolver Waffe Wasserpistole
🎱	Billardkugel	Aktivitäten	8-Ball Billard Billardkugel Kugel schwarz Spiel
🔮	Kristallkugel	Aktivitäten	Kristallkugel Wahrsager Zukunft
🪄	Zauberstab	Aktivitäten	Abrakadabra Hexe Hexer Magie magisch Wunder Zauberei Zauberer Zauberin zaubern Zauberstab
🎮	Gamepad	Aktivitäten	Gamepad Gaming Unterhaltung Videospiel
🕹️	Joystick	Aktivitäten	Gaming Joystick Videospiel
🎰	Spielautomat	Aktivitäten	Glücksspiel Spiel Spielautomat
🎲	Spielwürfel	Aktivitäten	Casino Spiel Spielwürfel Unterhaltung Würfel würfeln Zufall
🧩	Puzzleteil	Aktivitäten	Bestandteile Hinweise Hobby passen puzzeln Puzzle Puzzlestück Puzzleteil Puzzleteile Spiel Teile zusammenpassen zusammensetzen
🧸	Teddybär	Aktivitäten	Bär Kuscheltier Plüschteddy Plüschtier Spielwaren Spielzeug Stoffbär Stofftier Teddy Teddybär
🪅	Piñata	Aktivitäten	Feier Hau drauf mexikanisch Mexiko Objekt Party Pinada Pinata Piñata süß Süßigkeiten
🪩	Discokugel	Aktivitäten	Disco Discokugel Lichtreflexe Party Spiegel Spiegelkugel Tanz tanzen
🪆	Matroschka	Aktivitäten	Babuschka Matrioschka Matrjoschka Matroschka Puppe Russland Spielzeug
♠️	Pik	Aktivitäten	Karten Kartenspiel Pik
♥️	Herz	Aktivitäten	Herz Kartenspiel
♦️	Karo	Aktivitäten	Karo Kartenspiel
♣️	Kreuz	Aktivitäten	Kartenspiel Kreuz
♟️	Bauer Schach	Aktivitäten	Bauer Schach Schach
🃏	Jokerkarte	Aktivitäten	Joker Jokerkarte Spielkarte
🀄	Mahjong-Stein	Aktivitäten	Mahjong Mahjong-Stein roter Drache Spiel
🎴	japanische Blumenkarte	Aktivitäten	Blume Blumenkarte Hanafuda Japan japanische Blumenkarte Japanische Blumenkarte Karte
🎭	Masken	Aktivitäten	Kunst Masken Theater Unterhaltung
🖼️	gerahmtes Bild	Aktivitäten	Bild Gemälde gerahmtes Bild Kunst malen Rahmen zeichnen Zeichnung
🎨	Mischpalette	Aktivitäten	Farben Kunst Künstler Mischpalette Palette
🧵	Faden	Aktivitäten	Faden Nadel nähen Nähen Nähfaden Nähgarn Rolle Spule Zwirn
🪡	Nähnadel	Aktivitäten	einfädeln Faden Nadel Nadel und Faden nähen Nähnadel Nähte schneidern Stiche sticken
🧶	Wollknäuel	Aktivitäten	Ball Garn häkeln Häkeln spinnen stricken Stricken Wolle Wollknäuel Zwirn
🪢	Knoten	Aktivitäten	Achterknoten binden Knoten Schnur Schnürsenkel Seemansknoten Segelboot segeln Seil verknoten zusammendrehen
👓	Brille	Gegenstände	Accessoire Brille
🕶️	Sonnenbrille	Gegenstände	Augen Brille dunkel Sonnenbrille
🥽	Schutzbrille	Gegenstände	Augenschutz Brille Schutzbrille schweißen Schweißen Schweißerbrille schwimmen Schwimmen tauchen Taucherbrille
🥼	Laborkittel	Gegenstände	Arzt Arztkittel Doc Doktor Experiment Kleidung Kleidungsstück Laborkittel Labormantel weiße Jacke weißer Mantel Wissenschaftler
🦺	Sicherheitsweste	Gegenstände	Kleidung Notfall Sicherheit Sicherheitsweste Weste
👔	Hemd mit Krawatte	Gegenstände	Hemd Hemd mit Krawatte Kleidung Kragen Schlips
👕	T-Shirt	Gegenstände	Kleidung Shirt T-Shirt
👖	Jeans	Gegenstände	Hose Jeans Kleidung
🧣	Schal	Gegenstände	Hals kalt Kleidung Schal warm anziehen
🧤	Handschuhe	Gegenstände	Hand Handschuh Handschuhe
🧥	Mantel	Gegenstände	brr Jacke kalt Kleidung Mantel warm anziehen
🧦	Socken	Gegenstände	socken Socken strumpf strümpfe Strümpfe
👗	Kleid	Gegenstände	Kleid Kleidung
👘	Kimono	Gegenstände	japanisch Kimono Kleid Kleidung
🥻	Sari	Gegenstände	Kleid Kleidung Sari
🩱	einteiliger Badeanzug	Gegenstände	Badeanzug einteiliger Badeanzug Kleidung
🩲	Slip	Gegenstände	Badeanzug Einteiler Kleidung Slip Unterwäsche
🩳	Shorts	Gegenstände	Badebekleidung Badehose Boxershorts Kleidung Schwimmshorts Shorts
👙	Bikini	Gegenstände	Badeanzug Bikini Kleidung
👚	Bluse	Gegenstände	Bluse Damenmode Kleidung Oberbekleidung Shirt
🪭	Faltfächer	Gegenstände	Abkühlung Fächer Faltfächer flirten heiß kühlen Luft zufächeln schüchtern spanisch Tanz warm
👛	Geldbörse	Gegenstände	Accessoire Brieftasche Geldbörse Münzen Portemonnaie
👜	Handtasche	Gegenstände	Accessoire einkaufen Handtasche Tasche
👝	Clutch	Gegenstände	Accessoire Beutel Clutch Handtasche Kulturbeutel Tasche Waschtasche
🛍️	Einkaufstüten	Gegenstände	einkaufen Einkaufen Einkaufstüten shoppen Shopping Tasche Tüte
🎒	Schulranzen	Gegenstände	Ranzen Rucksack Schule Schulranzen Tornister
🩴	Zehensandale	Gegenstände	Badelatschen Flipflops Latschen Sandalen Schuh Strandschuh Zehensandale Zehensandalen
👞	Herrenschuh	Gegenstände	gehen Herren Herrenschuh Schuh
👟	Sportschuh	Gegenstände	laufen rennen Schuh Sneaker sportlich Sportschuh Turnschuh
🥾	Wanderstiefel	Gegenstände	brauner Schuh campen Camping Kleidungsstück Outdoor Rucksacktour Schuh Stiefel Wandern Wanderstiefel Wanderung
🥿	flacher Schuh	Gegenstände	Ballerina Ballet-Pumps bequem flacher Schuh Frauenschuh Kleidungsstück Schuh Slipper
👠	Stöckelschuh	Gegenstände	Absatz Absatzschuh Damen elegant High Heel Highheels Pumps rot Schuh Stöckelschuh vornehm
👡	Damensandale	Gegenstände	Damen Damensandale Sandale Schuh
🩰	Ballettschuhe	Gegenstände	Ballett Ballettschuhe Kleidung Schuhe Tanz
👢	Damenstiefel	Gegenstände	Damen Damenstiefel Schuh Stiefel
🪮	Haarkamm	Gegenstände	afro Afro Afro Pick Haare Haarkamm Kamm kämmen
👑	Krone	Gegenstände	König Königin Kopfbedeckung Krone Majestät
👒	Damenhut	Gegenstände	Damenhut Damenhut mit Schleife Hut Kleidung Kopfbedeckung Schleife
🎩	Zylinder	Gegenstände	Hut Kopfbedeckung Unterhaltung Zauberer Zylinder Zylinderhut
🎓	Doktorhut	Gegenstände	Abschlussfeier Diplom Doktorhut
🧢	Baseballmütze	Gegenstände	Baseball Baseball-Kappe Baseball-mütze Baseballkappe Baseballmütze Mütze Schirmkappe
🪖	Militärhelm	Gegenstände	Armee Heer Helm Kämpfer Kämpferin Krieg Militär Militärhelm Schutzhelm Soldat Soldatin
⛑️	Rettungshelm	Gegenstände	bergen erste Hilfe Helm Helm mit weißem Kreuz Hilfe Kreuz retten Rettungshelm roter Helm Sanitäter
📿	Gebetskette	Gegenstände	beten Gebet Gebetskette Kette Religion Rosenkranz
💄	Lippenstift	Gegenstände	Kosmetik Lippenstift Make-up makeup Rot Schminke
💍	Ring	Gegenstände	Diamantring Edelstein Ring Schmuck Verlobung
💎	Edelstein	Gegenstände	Diamant Edelstein
🔇	durchgestrichener Lautsprecher	Gegenstände	durchgestrichener Lautsprecher Durchgestrichener Lautsprecher leise psst stumm stummgeschaltet
🔈	Lautsprecher mit geringer Lautstärke	Gegenstände	eingeschaltet Lautsprecher mit geringer Lautstärke Ton an
🔉	Lautsprecher mit mittlerer Lautstärke	Gegenstände	Lautsprecher mit einer Schallwelle Lautsprecher mit mittlerer Lautstärke leise mittellaut Ton
🔊	Lautsprecher mit hoher Lautstärke	Gegenstände	Dezibel laut Lautsprecher mit drei Schallwellen Lautsprecher mit hoher Lautstärke Musik Schallwellen
📢	Lautsprecher	Gegenstände	Lautsprecher Megafon Schallendes Megafon
📣	Megafon	Gegenstände	Jubel Lautsprecher Megafon
📯	Posthorn	Gegenstände	Brief E-Mail Post Posthorn
🔔	Glocke	Gegenstände	ding dong Glocke Klingeling Ton eingeschaltet
🔕	durchgestrichene Glocke	Gegenstände	durchgestrichene Glocke Durchgestrichene Glocke Glocke kein ton leise Ton ausgeschaltet
🎼	Notenschlüssel	Gegenstände	Musik Noten Notenschlüssel Partitur Violinschlüssel
🎵	Musiknote	Gegenstände	Lied Melodie Musik Musiknote Note
🎶	Musiknoten	Gegenstände	Musik Musiknoten Noten
🎙️	Studiomikrofon	Gegenstände	Mikrofon Studiomikrofon
🎚️	Schieberegler	Gegenstände	Musik Schieberegler
🎛️	Drehregler	Gegenstände	Bedienknöpfe Drehregler Knöpfe Stellknöpfe
🎤	Mikrofon	Gegenstände	Karaoke Mikrofon Singen Unterhaltung
🎧	Kopfhörer	Gegenstände	Kopfhörer Musik Unterhaltung
📻	Radio	Gegenstände	Musik Radio
🎷	Saxofon	Gegenstände	Instrument Musik Musikinstrument Saxofon
🎺	Trompete	Gegenstände	Instrument Musik Musikinstrument Trompete
🪊	Posaune	Gegenstände	Blasinstrument Blechbläser Blechblasinstrument Instrument Jazz Musik schieben traurig ziehen
🪗	Akkordeon	Gegenstände	Akkordeon Akkordeons Concertina Harmonika Instrument Musik Musikinstrument Quetschkommode Quetschkommoden Schifferklavier spielen Ziehharmonika Ziehharmonikas
🎸	Gitarre	Gegenstände	Gitarre Instrument Musik Musikinstrument
🎹	Klaviatur	Gegenstände	Instrument Klaviatur Klavier Musik Musikinstrument Piano Tastatur Tasten
🎻	Geige	Gegenstände	Geige Instrument Musik Musikinstrument Violine
🪕	Banjo	Gegenstände	Banjo Instrument Musik Saiteninstrument Zupfinstrument
🥁	Trommel	Gegenstände	Drumsticks Instrument Musik Schlägel Sticks Trommel Trommelstöcke
🪘	afrikanische Trommel	Gegenstände	afrikanische Trommel Conga Handtrommel Instrument Musikinstrument Rhythmus Trommel trommeln
🪇	Maracas	Gegenstände	Cha-Cha-Cha Instrument Maracas Musik Musikinstrument musizieren Party Percussion Rassel rasseln Tanz tanzen
🪈	Flöte	Gegenstände	Band Blaskapelle Flöte Holzblasinstrument Instrument Musik Musikinstrument musizieren Orchester Spielmannszug
🪉	Harfe	Gegenstände	Amor Cupido Harfe Instrument Liebe Musik Orchester
📱	Mobiltelefon	Gegenstände	Handy iPhone Mobiltelefon Smartphone telefonieren
📲	Mobiltelefon mit Pfeil	Gegenstände	Anruf Anrufen Handy iPhone Kommunikation Mobiltelefon Mobiltelefon mit Pfeil Pfeil WhatsApp
☎️	Telefon	Gegenstände	Anruf anrufen Festnetz Telefon
📞	Telefonhörer	Gegenstände	anrufen Hörer Kommunikation Telefon Telefonhörer
📟	Pager	Gegenstände	Kommunikation Pager Piepser
📠	Faxgerät	Gegenstände	Fax Faxgerät Kommunikation
🔋	Batterie	Gegenstände	Akku Batterie
🪫	schwache Batterie	Gegenstände	Akku Akku fast leer Akku leer aufladen Batterie Batterie fast leer Batterie leer Elektronik Ladestand niedriger Akkustand schwache Batterie schwacher Akku
🔌	Netzstecker	Gegenstände	Netzstecker Stecker Stromstecker
💻	Laptop	Gegenstände	Bildschirm Computer Computermonitor Laptop Monitor Notebook PC
🖥️	Desktopcomputer	Gegenstände	Bildschirm Computer Desktop Desktopcomputer iMac Monitor
🖨️	Drucker	Gegenstände	Computer Drucker
⌨️	Tastatur	Gegenstände	Computer Keyboard Tastatur
🖱️	Computermaus	Gegenstände	Computer Computermaus Maus
🖲️	Trackball	Gegenstände	Computer Trackball
💽	Minidisc	Gegenstände	MD Minidisc Minidisk
💾	Diskette	Gegenstände	Datenträger Diskette
💿	CD	Gegenstände	Blu-Ray CD DVD
📀	DVD	Gegenstände	blu-ray CD computer DVD
🧮	Abakus	Gegenstände	Abaki Abakus Abakusse Berechnung Kalkulation Mathe Mathematik Rechenhilfe Rechenrahmen Rechenschieber Rechnen zählen Zählrahmen
🎥	Filmkamera	Gegenstände	Film Filmkamera Kino Unterhaltung
🎞️	Filmstreifen	Gegenstände	Film Filmband Filmstreifen Kino
📽️	Filmprojektor	Gegenstände	Filmprojektor Kino Unterhaltung
🎬	Filmklappe	Gegenstände	Film Filmklappe Klappe Unterhaltung
📺	Fernseher	Gegenstände	Fernsehen Fernseher Film TV
📷	Fotoapparat	Gegenstände	Fotoapparat Fotos Kamera
📸	Fotoapparat mit Blitz	Gegenstände	Blitz Fotoapparat Fotoapparat mit Blitz
📹	Videokamera	Gegenstände	filmen Videokamera Videos
📼	Videokassette	Gegenstände	vhs Video Videokassette
🔍	Lupe nach links	Gegenstände	Lupe nach links Suche Vergrößerungsglas
🔎	Lupe nach rechts	Gegenstände	Lupe Lupe nach rechts Suche Vergrößerungsglas
🕯️	Kerze	Gegenstände	Kerze Licht
💡	Glühbirne	Gegenstände	Glühbirne hell Idee Lampe Licht
🔦	Taschenlampe	Gegenstände	Lampe Licht Taschenlampe
🏮	rote Papierlaterne	Gegenstände	Izakaya Japanische Laterne japanisches Lokal rote Papierlaterne
🪔	Öllampe	Gegenstände	Diya Lampe Öl Öllampe
📔	Notizbuch mit dekorativem Einband	Gegenstände	Einband Notizbuch Notizbuch mit dekorativem Einband
📕	geschlossenes Buch	Gegenstände	Buch geschlossen geschlossenes Buch Geschlossenes Buch
📖	offenes Buch	Gegenstände	Bibliothek blättern Buch geöffnet lernen lesen offen offenes Buch Offenes Buch Seite
📗	grünes Buch	Gegenstände	Buch grün grünes Buch Grünes Buch lesen
📘	blaues Buch	Gegenstände	blau blaues Buch Blaues Buch Buch
📙	orangefarbenes Buch	Gegenstände	Buch orangefarben orangefarbenes Buch Orangefarbenes Buch
📚	Bücherstapel	Gegenstände	Bücher Bücherstapel Fantasie lesen Roman
📓	Notizbuch	Gegenstände	Notizbuch Notizen
📒	Spiralblock	Gegenstände	Notizblock Spiralblock
📃	teilweise eingerolltes Blatt	Gegenstände	Dokument Papier Seite teilweise eingerolltes Blatt Teilweise eingerolltes Blatt
📜	Schriftrolle	Gegenstände	Papier Schriftrolle
📄	Vorderseite eines Blattes	Gegenstände	Dokument Papier Seite Vorderseite eines Blattes
📰	Zeitung	Gegenstände	Medien Nachrichten Presse Zeitung
🗞️	zusammengerollte Zeitung	Gegenstände	Zeitung zusammengerollt zusammengerollte Zeitung Zusammengerollte Zeitung
📑	Pagemarker	Gegenstände	Notizen Pagemarker
🔖	Lesezeichen	Gegenstände	Etikett Lesen Lesezeichen
🏷️	Etikett	Gegenstände	Etikett Label Marke
🪙	Münze	Gegenstände	bezahlen Dollar Euro Geld Gold Goldesel Metall Münze reich Schatz Silber sparen
💰	Geldsack	Gegenstände	Geld Geldsack Moneten reich Sack
🪎	Schatztruhe	Gegenstände	Beute Edelstein Geld Gold Juwelen Preis Reichtum Silber Wertgegenstände
💴	Yen-Banknote	Gegenstände	Geld Geldschein Yen Yen-Banknote
💵	Dollar-Banknote	Gegenstände	Dollar Dollar-Banknote Geld Geldschein Währung
💶	Euro-Banknote	Gegenstände	Euro Euro-Banknote Euroschein Geld Geldschein
💷	Pfund-Banknote	Gegenstände	Geld Geldschein Pfund Pfund-Banknote
💸	Geldschein mit Flügeln	Gegenstände	Bank Euro Geld Geldschein mit Flügeln Knete Moneten
💳	Kreditkarte	Gegenstände	Bankkarte EC-Karte Geldkarte Guthaben Karte Kreditkarte
🧾	Beleg	Gegenstände	Abrechnung Aufstellung Beleg Blatt Buchhalter Buchhaltung Quittung Rechnung Rechnungswesen Schriftstück
💹	steigende Kurve mit Yen-Zeichen	Gegenstände	Diagramm Markt steigende Kurve mit Yen-Zeichen Steigender Trend mit Yen-Zeichen
✉️	Briefumschlag	Gegenstände	Brief Briefumschlag E-Mail
📧	E-Mail	Gegenstände	Brief E-Mail E-Mail-Symbol Post
📨	eingehender Briefumschlag	Gegenstände	E-Mail eingehender Briefumschlag empfangen Umschlag
📩	Umschlag mit Pfeil	Gegenstände	E-Mail gesendet Umschlag mit Pfeil
📤	Postausgang	Gegenstände	Ablage E-Mail Postausgang
📥	Posteingang	Gegenstände	Ablage E-Mail Posteingang
📦	Paket	Gegenstände	Päckchen Paket
📫	geschlossener Briefkasten mit Post	Gegenstände	Briefkasten E-Mail geschlossen geschlossener Briefkasten mit Post Geschlossener Briefkasten mit Post Post
📪	geschlossener Briefkasten ohne Post	Gegenstände	Briefkasten geschlossen geschlossener Briefkasten ohne Post Geschlossener Briefkasten ohne Post keine E-Mail keine Post Post
📬	offener Briefkasten mit Post	Gegenstände	Briefkasten E-Mail offen offener Briefkasten mit Post Offener Briefkasten mit Post Post
📭	offener Briefkasten ohne Post	Gegenstände	Briefkasten keine E-Mail keine Post offen offener Briefkasten ohne Post Post
📮	Briefkasten	Gegenstände	Brief Briefkasten Post
🗳️	Urne mit Wahlzettel	Gegenstände	Urne Urne mit Wahlzettel Wahlen Wahlzettel
✏️	Bleistift	Gegenstände	Bleistift Stift
✒️	schwarzer Federhalter	Gegenstände	Federhalter Füller schwarz schwarzer Federhalter Schwarzer Federhalter Stift
🖋️	Füllhalter	Gegenstände	Füller Füllfedehalter Füllfederhalter Füllhalter schreiben Stift
🖊️	Kugelschreiber	Gegenstände	Kugelschreiber Stift
🖌️	Pinsel	Gegenstände	Kunst malen Pinsel
🖍️	Wachsmalstift	Gegenstände	Buntstift Filzstift Wachsmalstift
📝	Papier und Bleistift	Gegenstände	Bleistift Kurzmitteilung Nachricht Notiz Papier Papier und Bleistift Schreibblock schreiben
🪌	Radiergummi	Gegenstände	ausradieren Bleistift Fehler radieren Radierer Radiergummi Ratzefummel wegradieren
💼	Aktentasche	Gegenstände	Aktentasche Tasche
📁	Ordner	Gegenstände	Akten Büro Dokument geschlossen Ordner
📂	geöffneter Ordner	Gegenstände	Dokument geöffneter Ordner Geöffneter Ordner offen Ordner
🗂️	Karteireiter	Gegenstände	Akten Büro Büroausstattung Büromaterial Karteibahnen Karteikarten Karteireiter
📅	Kalender	Gegenstände	Datum Kalender Kalenderblatt
📆	Abreißkalender	Gegenstände	Abreißkalender Datum Kalender Termin
🗒️	Notizblock	Gegenstände	Block Notiz Notizblock Papier
🗓️	Spiralkalender	Gegenstände	Kalender Spiralkalender
📇	Rotationskartei	Gegenstände	Rotationskartei Visitenkarten
📈	Aufwärtstrend	Gegenstände	Aufwärtstrend Diagramm Kurve steigend
📉	Abwärtstrend	Gegenstände	Abwärtstrend Diagramm fallend Kurve
📊	Balkendiagramm	Gegenstände	Balken Balkendiagramm Diagramm
📋	Klemmbrett	Gegenstände	Clipboard Clpboard Klemmbrett Zwischenablage
📌	Reißzwecke	Gegenstände	anpinnen Reißzwecke
📍	Stecknadel	Gegenstände	anpinnen Reißzwecke rund runde Reißzwecke Stecknadel
📎	Büroklammer	Gegenstände	Büroklammer
🖇️	verhakte Büroklammern	Gegenstände	Büroklammer Büroklammern verhakt verhakte Büroklammern Verhakte Büroklammern
📏	Lineal	Gegenstände	Lineal
📐	dreieckiges Lineal	Gegenstände	dreieckiges Lineal Dreieckiges Lineal Geodreieck Lineal
✂️	Schere	Gegenstände	Schere schneiden schnipp
🗃️	Karteikasten	Gegenstände	Büroausstattung Büromaterial Karteikasten
🗄️	Aktenschrank	Gegenstände	Ablage Aktenschrank Archiv Schublade
🗑️	Papierkorb	Gegenstände	Abfalleimer Papierkorb
🔒	geschlossenes Schloss	Gegenstände	Datenschutz geschlossen geschlossenes Schloss Geschlossenes Schloss Schloss Sicherheit
🔓	offenes Schloss	Gegenstände	nicht gesichert offen offenes Schloss Offenes Schloss Schloss
🔏	Schloss mit Füller	Gegenstände	Datenschutz privat Schloss mit Füller Sicherheit
🔐	Schloss mit Schlüssel	Gegenstände	Datenschutz privat Schloss mit Schlüssel Sicherheit
🔑	Schlüssel	Gegenstände	Passwort schließen Schlüssel
🗝️	alter Schlüssel	Gegenstände	alt alter Schlüssel Alter Schlüssel Schloss Schlüssel
🪍	Kescher	Gegenstände	einsammeln fangen herausholen keschern
🔨	Hammer	Gegenstände	Hammer Werkzeug
🪓	Axt	Gegenstände	Axt Beil hacken Holz spalten Werkzeug
⛏️	Pickel	Gegenstände	Pickel Werkzeug
⚒️	Hammer und Pickel	Gegenstände	Arbeiter Hammer Hammer und Pickel Pickel Werkzeug
🛠️	Hammer und Schraubenschlüssel	Gegenstände	Hammer Hammer und Schraubenschlüssel Schraubenschlüssel Werkzeug
🗡️	Dolch	Gegenstände	Dolch Schwert Waffe
⚔️	gekreuzte Schwerter	Gegenstände	gekreuzt gekreuzte Schwerter Gekreuzte Schwerter Schwerter Waffe
💣	Bombe	Gegenstände	Bombe Comic Dynamit Explodieren
🪃	Bumerang	Gegenstände	Aborigines Australien Boomerang Bumerang Schleuder Waffe werfen
🏹	Pfeil und Bogen	Gegenstände	Bogen Pfeil Pfeil und Bogen
🛡️	Schutzschild	Gegenstände	Schild Schutzschild
🪚	Handsäge	Gegenstände	Handsäge Holz Säge sägen Tischler trimmen Werkzeug
🔧	Schraubenschlüssel	Gegenstände	Schraubenschlüssel Werkzeug
🪛	Schraubenzieher	Gegenstände	Schraube schrauben Schraubendreher Schraubenzieher Werkzeug
🔩	Mutter und Schraube	Gegenstände	Mutter und Schraube Schraube
⚙️	Zahnrad	Gegenstände	Werkzeug Zahnrad
🗜️	Schraubzwinge	Gegenstände	Schraubzwinge Werkzeug
⚖️	Waage	Gegenstände	Gerechtigkeit Gewicht Waage Werkzeug wiegen
🦯	Blindenstock	Gegenstände	Barrierefreiheit Behinderung blind Blindenstock Gehstock
🔗	Linksymbol	Gegenstände	Kettenglieder Linksymbol verknüpfen Verknüpfung Verknüpfungssymbol zwei Ringe
⛓️‍💥	gebrochene Kette	Gegenstände	brechen Freiheit gebrochen gebrochene Kette Handschellen Kette zerbrechen
⛓️	Ketten	Gegenstände	Eisen Kette Ketten
🪝	Haken	Gegenstände	Angelhaken aufhaken aufhängen einhaken Haken hängen Metallhaken
🧰	Werkzeugkasten	Gegenstände	Box Handkasten Kasten Kiste Mechaniker rote Kiste Werkzeug Werkzeugkasten Werkzeugkiste Werkzeugkoffer
🧲	Magnet	Gegenstände	Anziehung Anziehungskraft Hufeisen Magnet magnetisch Pole positiv negativ U-Form
🪜	Leiter	Gegenstände	hochsteigen Holzleiter klettern Leiter Sprosse Stufe
🪏	Schaufel	Gegenstände	graben Loch Schaufel Schippe Spaten
⚗️	Destillierapparat	Gegenstände	Destillierapparat Werkzeug
🧪	Reagenzglas	Gegenstände	Chemie Chemikalie Chemiker Experiment Labor Reagenzglas Substanz Versuche Wissenschaft
🧫	Petrischale	Gegenstände	Bakterien Bakterienkultur Biologe Biologie Biologin Kultur Labor Petrischale Pipette Probe
🧬	DNA	Gegenstände	Biologe Biologie Biologin DNA DNS Evolution Gen Genetik Genmanipulation Leben
🔬	Mikroskop	Gegenstände	Labor Mikroskop untersuchen Wissenschaft
🔭	Teleskop	Gegenstände	Himmel Teleskop
📡	Satellitenschüssel	Gegenstände	Antenne Sat-Schüssel Satellitenschüssel Satschüssel Schüssel
💉	Spritze	Gegenstände	Arzt impfen Impfung Injektion Kanüle Nadel Spritze
🩸	Blutstropfen	Gegenstände	Blutspende Blutstropfen Flüssigkeit Medizin Menstruation
💊	Kapsel	Gegenstände	Arznei Arzt Kapsel Medizin Pille Tabletten
🩹	Heftpflaster	Gegenstände	Heftpflaster Pflaster verletzt Wunde
🩼	Krücke	Gegenstände	Behinderung Beinverletzung Fußverletzung Gehhilfe Gehstütze Hilfe Krücke Schmerzen Stock verletzt Verletzung
🩺	Stethoskop	Gegenstände	abhören Arzt Doktor Herz Herzschlag Medizin Stethoskop Untersuchung
🩻	Röntgenbild	Gegenstände	durchleuchten Knochen Medizin Radiologie Rippen Röntgen Röntgenbild Röntgenstrahlen Skelett
🚪	Tür	Gegenstände	Eingang geschlossen Tür
🛗	Fahrstuhl	Gegenstände	Aufzug Fahrstuhl Haus Lift Symbol Transport
🪞	Spiegel	Gegenstände	Holzspiegel Reflexion Spiegel Spiegelbild Wandspiegel
🪟	Fenster	Gegenstände	Aussicht durchsichtig Fenster Fensterrahmen frische Luft Glas Haus lüften Öffnung Rahmen
🛏️	Bett	Gegenstände	Bett Hotel schlafen Übernachtung
🛋️	Sofa und Lampe	Gegenstände	Couch Lampe Sofa Sofa und Lampe
🪑	Stuhl	Gegenstände	Holzstuhl Möbel sitzen Stuhl
🚽	Toilette	Gegenstände	Klo Toilette WC
🪠	Saugglocke	Gegenstände	Abfluss Gummiglocke Klempner Klo Pömpel Pümpel Sanitär Saugglocke Saugglocken Toilette verstopft WC Werkzeug
🚿	Dusche	Gegenstände	Dusche Duschkopf
🛁	Badewanne	Gegenstände	Bad Badewanne Badezimmer Dusche
🪤	Mausefalle	Gegenstände	anlocken Falle Käse Maus Mausefalle Mäusefalle
🪒	Rasierer	Gegenstände	Klinge rasieren Rasierer Rasiermesser scharf
🧴	Creme	Gegenstände	Creme Feuchtigkeitscreme Feuchtigkeitsmilch Haarwaschmittel Körpercreme Lotion Nachtcreme Shampoo Sonnencreme
🧷	Sicherheitsnadel	Gegenstände	Punk Sicherheitsnadel Windel
🧹	Besen	Gegenstände	Besen fegen Fegen Hexe Hexenbesen kehren Kehren reinigen sauber machen säubern
🧺	Korb	Gegenstände	Bauernhof Korb Landwirtschaft Picknick Tragekorb Wäsche Wäschekorb
🧻	Küchenrolle	Gegenstände	Hygiene Klopapier Küchenrolle Papierrolle Papiertücher Toilette Toilettenpapier WC WC-Papier
🪣	Eimer	Gegenstände	Behälter Bottich Eimer Kübel Wassereimer
🧼	Seife	Gegenstände	baden Baden putzen reinigen Riegel sauber sauber machen säubern Schaum schäumen Seife Seifenschale Seifenstück
🫧	Blasen	Gegenstände	Blasen Perlen reinigen Schaum schweben Seife Seifenblasen unter Wasser Wasserblasen
🪥	Zahnbürste	Gegenstände	Badezimmer Bürste Körperpflege Mundhygiene putzen sauber Zahnbürste Zähne Zahnhygiene
🧽	Schwamm	Gegenstände	absorbieren aufsaugen löchrig porös putzen Putzmittel reinigen sauber machen Schaum schäumen Schwamm
🧯	Feuerlöscher	Gegenstände	Feuer Feuerlöscher löschen
🛒	Einkaufswagen	Gegenstände	einkaufen Einkaufswagen
🚬	Zigarette	Gegenstände	Kippe Rauchen Rauchersymbol Zigarette
⚰️	Sarg	Gegenstände	Beerdigung Sarg Tod tot Vampir
🪦	Grabstein	Gegenstände	Friedhof Grab Grabstein RIP tot
⚱️	Urne	Gegenstände	Beerdigung Tod tot Urne
🧿	Nazar-Amulett	Gegenstände	Amulett blau böser Blick Glasperle Glücksbringer Kügelchen Nazar Nazar-Amulett Perle Talisman
🪬	Hamsa	Gegenstände	Amulett Auge in offener Hand Fatima Glückssymbol Hamsa Hand jüdisch Maria muslimisch Schutz
🗿	Statue	Gegenstände	Gesicht Maske Osterinsel Statue
🪧	Protestschild	Gegenstände	Ankündigung Bekanntmachung Demonstration Hinweis Mahnwache Plakat Protest Protestschild Schild
🪪	Ausweis	Gegenstände	Ausweis Dokument Führerschein Karte Pass Personalausweis Plakette Reisepass
🏧	Symbol „Geldautomat“	Symbole	ATM Geldautomat Symbol „Geldautomat“
🚮	Symbol „Papierkorb“	Symbole	Abfall Müll Mülleimer Sauberkeit Symbol „Papierkorb“ wegschmeißen wegwerfen
🚰	Trinkwasser	Symbole	Trinkwasser Wasser Wasserhahn
♿	Symbol „Rollstuhl“	Symbole	barrierefrei behindertengerecht Rollstuhl Symbol „Rollstuhl“
🚹	Herren	Symbole	Herren Herrentoilette WC
🚺	Damen	Symbole	Damen Damentoilette WC
🚻	Toiletten	Symbole	Toilette Toiletten WC
🚼	Symbol „Baby“	Symbole	Baby Symbol „Baby“ Wickelraum
🚾	WC	Symbole	Toilette WC
🛂	Passkontrolle	Symbole	Pass Passkontrolle
🛃	Zollkontrolle	Symbole	Zoll Zollkontrolle
🛄	Gepäckausgabe	Symbole	Gepäck Gepäckausgabe
🛅	Gepäckaufbewahrung	Symbole	Gepäck Gepäckaufbewahrung Schließfach
⚠️	Warnung	Symbole	Achtung Dreieck Vorsicht Warnschild Warnung
🚸	Kinder überqueren die Straße	Symbole	Kinder Kinder überqueren die Straße Kinder-queren-die-Straße-Schild Straßenschild Vorsicht
⛔	Zutritt verboten	Symbole	Einbahnstrasse kein Zutritt keine Durchfahrt verboten Zutritt verboten Zutritt-verboten-Schild
🚫	Verboten	Symbole	kein zutritt Kein-Zutritt-Zeichen Verboten Verbotszeichen
🚳	Fahrräder verboten	Symbole	Fahhrad Fahrrad-verboten-Schild Fahrräder verboten Radfahren verboten verboten
🚭	Rauchverbot	Symbole	Rauchen verboten Rauchverbot Zigarette
🚯	Abfall verboten	Symbole	Abfall Müll Müll-verboten-Zeichen verboten
🚱	Kein Trinkwasser	Symbole	kein Trinkwasser Kein Trinkwasser verboten verschmutzt Wasser
🚷	Fußgänger verboten	Symbole	Fußgänger verboten Fußgänger-verboten-Schild verboten
📵	Mobiltelefone verboten	Symbole	Handy Mobiltelefon Mobiltelefone verboten Verbot
🔞	Minderjährige verboten	Symbole	Erwachsene Minderjährige verboten Mindestalter nicht jugendfrei Zeichen mit durchgestrichener 18
☢️	Radioaktiv	Symbole	radioaktiv Radioaktiv
☣️	Biogefährdung	Symbole	Biogefährdung Zeichen
⬆️	Pfeil nach oben	Symbole	aufwärts Aufwärtspfeil nach oben Norden Pfeil Pfeil nach oben
↗️	Pfeil nach rechts oben	Symbole	nach rechts oben Nordosten Pfeil Pfeil nach rechts oben
➡️	Pfeil nach rechts	Symbole	nach rechts Osten Pfeil Pfeil nach rechts rechts Rechtspfeil
↘️	Pfeil nach rechts unten	Symbole	nach rechts unten Pfeil Pfeil nach rechts unten Südosten
⬇️	Pfeil nach unten	Symbole	abwärts Abwärtspfeil nach unten Pfeil Pfeil nach unten Süden
↙️	Pfeil nach links unten	Symbole	nach links unten Pfeil Pfeil nach links unten
⬅️	Pfeil nach links	Symbole	Linkspfeil nach links Pfeil Pfeil nach links Westen
↖️	Pfeil nach links oben	Symbole	nach links oben Nordwesten Pfeil Pfeil nach links oben
↕️	Pfeil nach oben und unten	Symbole	entgegengesetzt nach oben und unten Pfeil Pfeil nach oben und unten
↔️	Pfeil nach links und rechts	Symbole	entgegengesetzt nach links und rechts Pfeil Pfeil nach links und rechts
↩️	geschwungener Pfeil nach links	Symbole	geschwungen geschwungener Pfeil nach links Geschwungener Pfeil nach links links nach links Pfeil
↪️	geschwungener Pfeil nach rechts	Symbole	geschwungen nach rechts Pfeil rechts umdrehen
⤴️	geschwungener Pfeil nach oben	Symbole	geschwungen nach oben oben Pfeil
⤵️	geschwungener Pfeil nach unten	Symbole	geschwungen nach unten Pfeil unten
🔃	kreisförmige Pfeile im Uhrzeigersinn	Symbole	im Uhrzeigersinn kreisförmige Pfeile im Uhrzeigersinn Kreisförmige Pfeile im Uhrzeigersinn Pfeile
🔄	Pfeile gegen den Uhrzeigersinn	Symbole	gegen den Uhrzeigersinn kreisförmige Pfeile gegen den Uhrzeigersinn Kreisförmige Pfeile gegen den Uhrzeigersinn Pfeile Pfeile gegen den Uhrzeigersinn
🔙	BACK-Pfeil	Symbole	BACK-Pfeil links Pfeil zurück
🔚	END-Pfeil	Symbole	END-Pfeil Ende-Zeichen links Pfeil
🔛	ON!-Pfeil	Symbole	anschalten Ein-Zeichen einschaltem ON!-Pfeil Pfeil rechts und links
🔜	SOON-Pfeil	Symbole	Bald-Zeichen Pfeil rechts SOON-Pfeil
🔝	TOP-Pfeil	Symbole	Pfeil nach oben TOP-Pfeil Top-Zeichen
🛐	religiöse Stätte	Symbole	Kultstätte Religion religiöse Stätte
⚛️	Atomzeichen	Symbole	Atheist Atom Atomzeichen
🕉️	om	Symbole	Hinduismus om Religion
✡️	Davidstern	Symbole	Davidstern jüdisch Religion
☸️	Dharma-Rad	Symbole	Buddhismus Dharma Dharma-Rad
☯️	Yin und Yang	Symbole	Daoismus Religion Yang Yin Yin und Yang
✝️	lateinisches Kreuz	Symbole	Christentum Kreuz lateinisch Religion römisch
☦️	orthodoxes Kreuz	Symbole	Christentum Kreuz orthodox Religion
☪️	Hilal und Stern	Symbole	Hilal Islam Muslim Religion Stern
☮️	Friedenszeichen	Symbole	Friedensbewegung Friedenssymbol Friedenszeichen
🕎	Menora	Symbole	Leuchter Menora Religion
🔯	Hexagramm mit Punkt	Symbole	Hexagramm mit Punkt Wahrsager
🪯	Khanda	Symbole	Deg Tegh Fateh Glaube Khalsa Khanda Khanda-Emblem Religion Schwert Sikh Sikhismus
♈	Widder (Sternzeichen)	Symbole	Sternzeichen Widder Widder (Sternzeichen)
♉	Stier (Sternzeichen)	Symbole	Horoskop Sternzeichen Stier
♊	Zwillinge (Sternzeichen)	Symbole	Horoskop Sternzeichen Zwilling Zwillinge Zwillinge (Sternzeichen)
♋	Krebs (Sternzeichen)	Symbole	Krebs Krebs (Sternzeichen) Sternzeichen
♌	Löwe (Sternzeichen)	Symbole	Horoskop Löwe Löwe (Sternzeichen) Sternzeichen
♍	Jungfrau (Sternzeichen)	Symbole	Horoskop Jungfrau Jungfrau (Sternzeichen) Sternzeichen
♎	Waage (Sternzeichen)	Symbole	Horoskop Sternzeichen Waage Waage (Sternzeichen)
♏	Skorpion (Sternzeichen)	Symbole	Horoskop Skorpion Skorpion (Sternzeichen) Sternzeichen
♐	Schütze (Sternzeichen)	Symbole	Schütze Schütze (Sternzeichen) Sternzeichen
♑	Steinbock (Sternzeichen)	Symbole	Steinbock Steinbock (Sternzeichen) Sternzeichen
♒	Wassermann (Sternzeichen)	Symbole	Sternzeichen Wassermann Wassermann (Sternzeichen)
♓	Fische (Sternzeichen)	Symbole	Fische Fische (Sternzeichen) Horoskop Sternzeichen
⛎	Schlangenträger	Symbole	Schlagenträger Schlangenträger Sternbild
🔀	Zufallsmodus	Symbole	gekreuzt Pfeile Richtung verschlungene Pfeile nach rechts Verschlungene Pfeile nach rechts Zufallsmodus
🔁	Wiederholen	Symbole	im Uhrzeigersinn keycap Pfeile tastenkappe wiederholen Wiederholen
🔂	Titel wiederholen	Symbole	dasselbe wiederholen einmal im Uhrzeigersinn noch einmal Pfeile Titel wiederholen wiederholen
▶️	Wiedergabe	Symbole	abspielen Dreieck Pfeil rechts Wiedergabe
⏩	Doppelpfeile nach rechts	Symbole	Doppelpfeil Doppelpfeile nach rechts überspringen vorwärts weiter
⏭️	Nächster Titel	Symbole	Doppelpfeil Dreieck nächster Titel Nächster Titel vorwärts weiter
⏯️	Wiedergabe oder Pause	Symbole	Dreieck Pause Pfeil rechts Wiedergabe Wiedergabe oder Pause
◀️	Pfeil zurück	Symbole	Dreieck links Pfeil zurück
⏪	Zurückspulen	Symbole	Doppelpfeil Doppelpfeile nach links Dreieck Pfeil vorheriger Titel zurück Zurückspulen
⏮️	Vorheriger Titel	Symbole	Doppelpfeil Dreieck Pfeil vorheriger Titel Vorheriger Titel zurück
🔼	Aufwärts-Schaltfläche	Symbole	aufwärts Aufwärts-Schaltfläche nach oben Pfeil Schaltfläche
⏫	Doppelpfeile nach oben	Symbole	aufwärts Doppelpfeil Doppelpfeile nach oben doppelt nach oben Pfeil
🔽	Abwärts-Schaltfläche	Symbole	abwärts Abwärts-Schaltfläche nach unten Pfeil Schaltfläche
⏬	Doppelpfeile nach unten	Symbole	Doppelpfeil Doppelpfeile nach unten doppelt abwärts nach unten Pfeil
⏸️	Pause	Symbole	keycap Pause Streifen Tastenkappe vertikal
⏹️	Stopp	Symbole	Aufnahme stoppen keycap Quadrat Stopp Tastenkappe
⏺️	Aufnehmen	Symbole	Aufnahme aufnehmen Aufnehmen keycap Kreis Tastenkappe
⏏️	Auswerfen	Symbole	auswerfen Auswurf Auswurftaste Medien
🎦	Kinosymbol	Symbole	Film Filmkamera Filmkamera in blauem Quadrat Kino Kinosymbol Unterhaltung
🔅	Taste Dimmen	Symbole	dimmen gedimmt Helligkeit schwache Helligkeit Schwache Helligkeit Taste Dimmen
🔆	Heller-Taste	Symbole	heller Heller-Taste Helligkeit starke Helligkeit Starke Helligkeit
📶	balkenförmige Signalstärkenanzeige	Symbole	balkenförmige Signalstärkenanzeige Balkenförmige Signalstärkenanzeige Empfang Mobilfunksignal Mobiltelefon Signalstärke
🛜	WLAN	Symbole	Computer drahtlos Hotspot Internet kabellos Netzwerk Router Verbindung Wi-Fi WLAN
📳	Vibrationsmodus	Symbole	Handy Kommunikation Mobiltelefon Symbol für Vibrationsalarm Vibration Vibrationsmodus vibrieren
📴	Mobiltelefon aus	Symbole	ausschalten Handy aus Mobiltelefon Mobiltelefon aus
♀️	Frauensymbol	Symbole	Frau Frauensymbol weiblich Zeichen
♂️	Männersymbol	Symbole	Mann Männersymbol Symbol Zeichen
⚧️	Transgender-Symbol	Symbole	Symbol für Transgender Transgender Transgender-Symbol
✖️	mal	Symbole	× abbrechen mal Multiplikation Multiplikationszeichen multiplizieren x
➕	plus	Symbole	+ addieren mathe Plus Pluszeichen
➖	minus	Symbole	- − Mathe Minus Minuszeichen
➗	geteilt durch	Symbole	÷ Division Divisionszeichen geteilt geteilt durch Geteiltzeichen Mathe
🟰	Gleichheitszeichen extrafett	Symbole	gleich Gleichheit Gleichheitszeichen Gleichheitszeichen extrafett ist gleich Mathematik Vergleichszeichen
♾️	Unendlichkeit	Symbole	ewig grenzenlos unendlich Unendlichkeit
‼️	doppeltes Ausrufezeichen	Symbole	Ausrufezeichen doppelt doppeltes Ausrufezeichen Doppeltes Ausrufezeichen muss rot Satzzeichen
⁉️	Ausrufe- und Fragezeichen	Symbole	Ausrufe- und Fragezeichen Ausrufezeichen Fragezeichen rot Satzzeichen
❓	rotes Fragezeichen	Symbole	Frage Fragezeichen rot rotes Fragezeichen Rotes Fragezeichen Satzzeichen warum wieso
❔	weißes Fragezeichen	Symbole	Frage Fragezeichen Satzzeichen warum weiß weißes Fragezeichen
❕	weißes Ausrufezeichen	Symbole	Ausrufezeichen muss Satzzeichen weiß weißes Ausrufezeichen
❗	rotes Ausrufezeichen	Symbole	! Ausrufezeichen rot Satzzeichen
〰️	Wellenlinie	Symbole	gewellt Linie Wellenlinie
💱	Geldwechsel	Symbole	Geld Geldwechsel Währung Wechsel
💲	Dollarzeichen extrafett	Symbole	bezahlen Dollar Dollar-Zeichen Dollarzeichen extrafett Geld Knete Moneten teuer USD Währung
⚕️	Äskulapstab	Symbole	Apotheke Arznei Asklepiosstab Äskulapstab Medizin
♻️	Recycling-Symbol	Symbole	grüne Punkt grüner Punkt Recycling Recycling-Symbol
⚜️	Lilie	Symbole	Fleur-de-Lis Lilie
🔱	Dreizack	Symbole	Anker Dreizack Poseidon Triton
📛	Namensschild	Symbole	Namensschild Schild
🔰	japanisches Anfänger-Zeichen	Symbole	Anfänger japanisches Anfänger-Zeichen Japanisches Anfänger-Zeichen japanisches Symbol
⭕	hohler roter Kreis	Symbole	großer Kreis Großer Kreis hohler roter Kreis Kreis o rot
✅	weißes Häkchen	Symbole	abgehakt erledigt weißes Häkchen Weißes Häkchen
☑️	abgehaktes Kästchen	Symbole	✓ abgehaktes Kästchen Abstimmungsfeld Abstimmungsfeld mit Häkchen ankreuz Feld Häkchen Kästchen Kästchen mit Häkchen Wahlurne
✔️	kräftiges Häkchen	Symbole	abhaken erledigt fertig Häkchen Haken kräftiges Häkchen
❌	Kreuzzeichen	Symbole	abbrechen durchgestrichen Kreuzzeichen mal Multiplikation multiplizieren Rotes Kreuz x
❎	angekreuztes Kästchen	Symbole	angekreuztes Feld angekreuztes Kästchen Feld Kreuz Kreuzsymbol im Quadrat Quadrat X
➰	Schleife	Symbole	Schleife
➿	Doppelschleife	Symbole	blau Doppelschleife Rechteck Schleife
〽️	Teilalternationszeichen	Symbole	japanisch Teilalternationszeichen Zeichensetzung
✳️	achtzackiger Stern	Symbole	* achtzackig achtzackiger Stern grün Quadrat Stern
✴️	achtstrahliger Stern	Symbole	* achtstrahliger Stern Stern
❇️	Funkeln	Symbole	* Funkeln grün Quadrat
©️	Copyright	Symbole	C Copyright
®️	Registered-Trademark	Symbole	Markenzeichen R Registered-Trademark
™️	Markenzeichen	Symbole	Markenzeichen TM Trademark
🫟	Spritzer	Symbole	Farbe Fleck Holi Klecks Spritzer Tinte
#️⃣	Taste: #	Symbole	Taste
*️⃣	Taste: *	Symbole	Taste
0️⃣	Taste: 0	Symbole	0 null Taste
1️⃣	Taste: 1	Symbole	1 eins Taste
2️⃣	Taste: 2	Symbole	2 Taste zwei
3️⃣	Taste: 3	Symbole	3 drei Taste
4️⃣	Taste: 4	Symbole	4 Taste vier
5️⃣	Taste: 5	Symbole	5 fünf Taste
6️⃣	Taste: 6	Symbole	6 sechs Taste
7️⃣	Taste: 7	Symbole	7 sieben Taste
8️⃣	Taste: 8	Symbole	8 acht Taste
9️⃣	Taste: 9	Symbole	9 neun Taste
🔟	Taste: 10	Symbole	Taste
🔠	Eingabesymbol lateinische Großbuchstaben	Symbole	abcd Buchstaben Eingabe Eingabesymbol Großbuchstaben großschreiben lateinisch
🔡	Eingabesymbol lateinische Kleinbuchstaben	Symbole	Eingabesymbol lateinische Kleinbuchstaben Kleinbuchstaben lateinische Kleinbuchstaben
🔢	Eingabesymbol Zahlen	Symbole	1234 Eingabe Eingabesymbol Symbol Zahlen Ziffern
🔣	Eingabesymbol Sonderzeichen	Symbole	& % ♪ 〒 Eingabe Eingabesymbol keycap Sonderzeichen Symbol Tastenkappe
🔤	Eingabesymbol lateinische Buchstaben	Symbole	abc Alphabet Buchstaben Eingabe Eingabesymbol lateinisch Symbol
🅰️	Großbuchstabe A in rotem Quadrat	Symbole	a Blut Blutgruppe Großbuchstabe negativ positiv
🆎	Großbuchstaben AB in rotem Quadrat	Symbole	ab Blut Blutgruppe Großbuchstaben AB in rotem Quadrat negativ positiv
🅱️	Großbuchstabe B in rotem Quadrat	Symbole	b Blut Blutgruppe Großbuchstabe negativ positiv
🆑	Großbuchstaben CL in rotem Quadrat	Symbole	CL Großbuchstaben CL in rotem Quadrat
🆒	Wort „Cool“ in blauem Quadrat	Symbole	Cool Wort „Cool“ in blauem Quadrat
🆓	Wort „Free“ in blauem Quadrat	Symbole	Free Wort „Free“ in blauem Quadrat
ℹ️	Buchstabe „i“ in blauem Quadrat	Symbole	Buchstabe „i“ in blauem Quadrat i Information
🆔	Großbuchstaben ID in lila Quadrat	Symbole	Großbuchstaben ID in lila Quadrat ID
Ⓜ️	Buchstabe „M“ in Kreis	Symbole	Buchstabe eingekreist Großbuchstabe Kreis M
🆕	Wort „New“ in blauem Quadrat	Symbole	Neu New Wort „New“ in blauem Quadrat
🆖	Großbuchstaben NG in blauem Quadrat	Symbole	Großbuchstaben NG in blauem Quadrat NG
🅾️	Großbuchstabe O in rotem Quadrat	Symbole	0 Blut Blutgruppe Großbuchstabe negativ O positiv
🆗	Großbuchstaben OK in blauem Quadrat	Symbole	Großbuchstaben keycap OK okay Taste Tastenkappe
🅿️	Großbuchstabe P in blauem Quadrat	Symbole	Großbuchstabe P parken Parkplatz Taste
🆘	SOS-Zeichen	Symbole	Hilfe SOS SOS-Zeichen
🆙	Schriftzug „UP!“ im blauen Quadrat	Symbole	Keycap Taste Tastenkappe UP UP!
🆚	Schriftzug VS in orangem Quadrat	Symbole	gegen Taste versus VS
🈁	Schriftzeichen „koko“	Symbole	„koko“ japanisches Schriftzeichen Schriftzeichen „koko“
🈂️	Schriftzeichen „sa“	Symbole	„sa“ japanisches Schriftzeichen Schriftzeichen „sa“
🈷️	Schriftzeichen für „Monatsbetrag“	Symbole	japanisch monatlich Monatsbetrag Mond Schriftzeichen Taste
🈶	Schriftzeichen für „nicht gratis“	Symbole	berechnen existieren japanisch nicht gratis Schriftzeichen Taste
🈯	Schriftzeichen für „reserviert“	Symbole	Finger japanisches Schriftzeichen reserviert Schriftzeichen für „Finger“ Schriftzeichen für „reserviert“
🉐	Schriftzeichen für „Schnäppchen“	Symbole	japanisches Schriftzeichen Schnäppchen Schriftzeichen für „Schnäppchen“ Schriftzeichen für „Vorteil“ Vorteil
🈹	Schriftzeichen für „Rabatt“	Symbole	japanisches Schriftzeichen Rabatt Schriftzeichen für „Rabatt“ Schriftzeichen für „teilen“ teilen
🈚	Schriftzeichen für „gratis“	Symbole	gratis japanisches Schriftzeichen Schriftzeichen für „gratis“ Schriftzeichen für „Verhandlung“ Verhandlung
🈲	Schriftzeichen für „verbieten“	Symbole	japanisches Schriftzeichen Kanji Schriftzeichen für „verbieten“ verbieten
🉑	Schriftzeichen für „akzeptieren“	Symbole	akzeptieren japanisch Schriftzeichen
🈸	Schriftzeichen für „anwenden“	Symbole	anwenden chinesisches Schriftzeichen japanisches Schriftzeichen Schriftzeichen für „anwenden“
🈴	Schriftzeichen für „Note zum Bestehen“	Symbole	bestanden bestehen chinesisches Schriftzeichen japanisches Schriftzeichen Schriftzeichen für „Note zum Bestehen“ Schriftzeichen für „zusammen“ zusammen
🈳	Schriftzeichen für „Zimmer frei“	Symbole	chinesisches Schriftzeichen japanisches Schriftzeichen leer Schriftzeichen für „leer“ Schriftzeichen für „Zimmer frei“ Zimmer frei
㊗️	Schriftzeichen für „Gratulation“	Symbole	chinesisches Schriftzeichen Gratulation japanisches Schriftzeichen Schriftzeichen für „Gratulation“
㊙️	Schriftzeichen für „Geheimnis“	Symbole	chinesisches Schriftzeichen Geheimnis japanisches Schriftzeichen Japanisches Schriftzeichen Schriftzeichen für „Geheimnis“
🈺	Schriftzeichen für „Geöffnet“	Symbole	Betrieb chinesisches Schriftzeichen geöffnet japanisches Schriftzeichen Schriftzeichen für „Betrieb“ Schriftzeichen für „Geöffnet“
🈵	Schriftzeichen für „Kein Zimmer frei“	Symbole	belegt besetzt chinesisches Schriftzeichen Fülle japanisches Schriftzeichen Kanji kein Zimmer frei Schriftzeichen für „Fülle“ Schriftzeichen für „Kein Zimmer frei“
🔴	roter Punkt	Symbole	Ball Punkt rot roter Punkt
🟠	oranger Punkt	Symbole	Form Kreis orange orange Scheibe oranger Kreis oranger Punkt Punkt
🟡	gelber Punkt	Symbole	Form gelb gelbe Scheibe gelber Kreis gelber Punkt Kreis Punkt Scheibe
🟢	grüner Punkt	Symbole	Form grün grüne Scheibe grüner Kreis grüner Punkt Kreis Punkt
🔵	blauer Punkt	Symbole	Ball blau blauer Punkt Großer blauer Kreis Kreis Punkt
🟣	lila Punkt	Symbole	Form Kreis lila Punkt Scheibe violett
🟤	brauner Punkt	Symbole	braun braune Scheibe brauner Kreis brauner Punkt Form Kreis Punkt
⚫	schwarzer Punkt	Symbole	Ball Großer schwarzer Kreis Kreis Punkt rund schwarz schwarzer Punkt
⚪	weißer Punkt	Symbole	Ball Großer weißer Kreis Kreis Punkt weiß weißer Punkt
🟥	rotes Quadrat	Symbole	Form Quadrat rot rotes Quadrat rotes Viereck Viereck
🟧	oranges Quadrat	Symbole	Form orange oranges Quadrat oranges Viereck Quadrat Viereck
🟨	gelbes Quadrat	Symbole	Form gelb gelbes Quadrat gelbes Viereck Quadrat Viereck
🟩	grünes Quadrat	Symbole	Form grün grünes Quadrat grünes Viereck Quadrat Viereck
🟦	blaues Quadrat	Symbole	blau blaues Quadrat blaues Viereck Form Quadrat Viereck
🟪	lila Quadrat	Symbole	Form lila Quadrat Viereck violett
🟫	braunes Quadrat	Symbole	braun braunes Quadrat braunes Viereck Form Quadrat Viereck
⬛	großes schwarzes Quadrat	Symbole	großes schwarzes Quadrat Großes schwarzes Quadrat Quadrat schwarz
⬜	großes weißes Quadrat	Symbole	großes weißes Quadrat Großes weißes Quadrat Quadrat weiß
◼️	mittelgroßes schwarzes Quadrat	Symbole	mittelgroßes schwarzes Quadrat Mittelgroßes schwarzes Quadrat Quadrat schwarz
◻️	mittelgroßes weißes Quadrat	Symbole	mittelgroßes weißes Quadrat Quadrat weiß
◾	mittelkleines schwarzes Quadrat	Symbole	mittelkleines schwarzes Quadrat Mittelkleines schwarzes Quadrat Quadrat schwarz
◽	mittelkleines weißes Quadrat	Symbole	geometrisch mittelkleines weißes Quadrat Mittelkleines weißes Quadrat Quadrat weiß
▪️	kleines schwarzes Quadrat	Symbole	kleines schwarzes Quadrat Kleines schwarzes Quadrat Punkt Quadrat schwarz
▫️	kleines weißes Quadrat	Symbole	kleines weißes Quadrat Kleines weißes Quadrat Quadrat weiß
🔶	große orangefarbene Raute	Symbole	große orangefarbene Raute Große orangefarbene Raute orangefarben Raute
🔷	große blaue Raute	Symbole	blau große blaue Raute Große blaue Raute Raute
🔸	kleine orangefarbene Raute	Symbole	kleine orangefarbene Raute Kleine orangefarbene Raute orangefarben Raute
🔹	kleine blaue Raute	Symbole	blau kleine blaue Raute Kleine blaue Raute Raute
🔺	rotes Dreieck mit der Spitze nach oben	Symbole	aufwärts Dreieck rot rotes Dreieck mit der Spitze nach oben Rotes Dreieck mit Spitze oben
🔻	rotes Dreieck mit der Spitze nach unten	Symbole	abwärts Dreieck rot rotes Dreieck mit der Spitze nach unten
💠	Rautenform mit Punkt	Symbole	Diamant mit Punkt Rautenform Rautenform mit Punkt
🔘	Optionsfeld	Symbole	Optionsfeld Schaltfläche
🔳	weiße quadratische Schaltfläche	Symbole	Quadrat quadratisch Schaltfläche weiß weiße quadratische Schaltfläche Weiße quadratische Schaltfläche
🔲	schwarze quadratische Schaltfläche	Symbole	quadratisch Schaltfläche schwarz schwarze quadratische Schaltfläche Schwarze quadratische Schaltfläche
🏁	Zielflagge	Flaggen	Flagge formel 1 karierte Flagge nascar Rennen Sport Zielflagge
🚩	Wimpel	Flaggen	Dreiecksflagge Flagge rot Standortflagge Wimpel
🎌	überkreuzte Flaggen	Flaggen	Japan japanische Flaggen überkreuzte Flaggen Überkreuzte Flaggen
🏴	schwarze Flagge	Flaggen	Fahne schwarze Fahne schwarze Flagge wehen Wehende schwarze Fahne
🏳️	weiße Flagge	Flaggen	Fahne wehen Wehende weiße Fahne weiße Fahne weiße Flagge
🏳️‍🌈	Regenbogenflagge	Flaggen	bisexuell bunt Fahne Flagge lesbisch lgbt lgbtq Pride queer Regenbogen Regenbogenflagge schwul trans
🏳️‍⚧️	Transgender-Flagge	Flaggen	Flagge Transgender Transgender-Flagge
🏴‍☠️	Piratenflagge	Flaggen	Jolly Roger Pirat Piratenfahne Piratenflagge Schatz
🇦🇨	Flagge: Ascension	Flaggen	Flagge
🇦🇩	Flagge: Andorra	Flaggen	Flagge
🇦🇪	Flagge: Vereinigte Arabische Emirate	Flaggen	Flagge
🇦🇫	Flagge: Afghanistan	Flaggen	Flagge
🇦🇬	Flagge: Antigua und Barbuda	Flaggen	Flagge
🇦🇮	Flagge: Anguilla	Flaggen	Flagge
🇦🇱	Flagge: Albanien	Flaggen	Flagge
🇦🇲	Flagge: Armenien	Flaggen	Flagge
🇦🇴	Flagge: Angola	Flaggen	Flagge
🇦🇶	Flagge: Antarktis	Flaggen	Flagge
🇦🇷	Flagge: Argentinien	Flaggen	Flagge
🇦🇸	Flagge: Amerikanisch-Samoa	Flaggen	Flagge
🇦🇹	Flagge: Österreich	Flaggen	Flagge
🇦🇺	Flagge: Australien	Flaggen	Flagge
🇦🇼	Flagge: Aruba	Flaggen	Flagge
🇦🇽	Flagge: Ålandinseln	Flaggen	Flagge
🇦🇿	Flagge: Aserbaidschan	Flaggen	Flagge
🇧🇦	Flagge: Bosnien und Herzegowina	Flaggen	Flagge
🇧🇧	Flagge: Barbados	Flaggen	Flagge
🇧🇩	Flagge: Bangladesch	Flaggen	Flagge
🇧🇪	Flagge: Belgien	Flaggen	Flagge
🇧🇫	Flagge: Burkina Faso	Flaggen	Flagge
🇧🇬	Flagge: Bulgarien	Flaggen	Flagge
🇧🇭	Flagge: Bahrain	Flaggen	Flagge
🇧🇮	Flagge: Burundi	Flaggen	Flagge
🇧🇯	Flagge: Benin	Flaggen	Flagge
🇧🇱	Flagge: St. Barthélemy	Flaggen	Flagge
🇧🇲	Flagge: Bermuda	Flaggen	Flagge
🇧🇳	Flagge: Brunei Darussalam	Flaggen	Flagge
🇧🇴	Flagge: Bolivien	Flaggen	Flagge
🇧🇶	Flagge: Karibische Niederlande	Flaggen	Flagge
🇧🇷	Flagge: Brasilien	Flaggen	Flagge
🇧🇸	Flagge: Bahamas	Flaggen	Flagge
🇧🇹	Flagge: Bhutan	Flaggen	Flagge
🇧🇻	Flagge: Bouvetinsel	Flaggen	Flagge
🇧🇼	Flagge: Botsuana	Flaggen	Flagge
🇧🇾	Flagge: Belarus	Flaggen	Flagge
🇧🇿	Flagge: Belize	Flaggen	Flagge
🇨🇦	Flagge: Kanada	Flaggen	Flagge
🇨🇨	Flagge: Kokosinseln	Flaggen	Flagge
🇨🇩	Flagge: Kongo-Kinshasa	Flaggen	Flagge
🇨🇫	Flagge: Zentralafrikanische Republik	Flaggen	Flagge
🇨🇬	Flagge: Kongo-Brazzaville	Flaggen	Flagge
🇨🇭	Flagge: Schweiz	Flaggen	Flagge
🇨🇮	Flagge: Côte d’Ivoire	Flaggen	Flagge
🇨🇰	Flagge: Cookinseln	Flaggen	Flagge
🇨🇱	Flagge: Chile	Flaggen	Flagge
🇨🇲	Flagge: Kamerun	Flaggen	Flagge
🇨🇳	Flagge: China	Flaggen	Flagge
🇨🇴	Flagge: Kolumbien	Flaggen	Flagge
🇨🇵	Flagge: Clipperton-Insel	Flaggen	Flagge
🇨🇶	Flagge: Sark	Flaggen	Flagge
🇨🇷	Flagge: Costa Rica	Flaggen	Flagge
🇨🇺	Flagge: Kuba	Flaggen	Flagge
🇨🇻	Flagge: Cabo Verde	Flaggen	Flagge
🇨🇼	Flagge: Curaçao	Flaggen	Flagge
🇨🇽	Flagge: Weihnachtsinsel	Flaggen	Flagge
🇨🇾	Flagge: Zypern	Flaggen	Flagge
🇨🇿	Flagge: Tschechien	Flaggen	Flagge
🇩🇪	Flagge: Deutschland	Flaggen	Flagge
🇩🇬	Flagge: Diego Garcia	Flaggen	Flagge
🇩🇯	Flagge: Dschibuti	Flaggen	Flagge
🇩🇰	Flagge: Dänemark	Flaggen	Flagge
🇩🇲	Flagge: Dominica	Flaggen	Flagge
🇩🇴	Flagge: Dominikanische Republik	Flaggen	Flagge
🇩🇿	Flagge: Algerien	Flaggen	Flagge
🇪🇦	Flagge: Ceuta und Melilla	Flaggen	Flagge
🇪🇨	Flagge: Ecuador	Flaggen	Flagge
🇪🇪	Flagge: Estland	Flaggen	Flagge
🇪🇬	Flagge: Ägypten	Flaggen	Flagge
🇪🇭	Flagge: Westsahara	Flaggen	Flagge
🇪🇷	Flagge: Eritrea	Flaggen	Flagge
🇪🇸	Flagge: Spanien	Flaggen	Flagge
🇪🇹	Flagge: Äthiopien	Flaggen	Flagge
🇪🇺	Flagge: Europäische Union	Flaggen	Flagge
🇫🇮	Flagge: Finnland	Flaggen	Flagge
🇫🇯	Flagge: Fidschi	Flaggen	Flagge
🇫🇰	Flagge: Falklandinseln	Flaggen	Flagge
🇫🇲	Flagge: Mikronesien	Flaggen	Flagge
🇫🇴	Flagge: Färöer	Flaggen	Flagge
🇫🇷	Flagge: Frankreich	Flaggen	Flagge
🇬🇦	Flagge: Gabun	Flaggen	Flagge
🇬🇧	Flagge: Vereinigtes Königreich	Flaggen	Flagge
🇬🇩	Flagge: Grenada	Flaggen	Flagge
🇬🇪	Flagge: Georgien	Flaggen	Flagge
🇬🇫	Flagge: Französisch-Guayana	Flaggen	Flagge
🇬🇬	Flagge: Guernsey	Flaggen	Flagge
🇬🇭	Flagge: Ghana	Flaggen	Flagge
🇬🇮	Flagge: Gibraltar	Flaggen	Flagge
🇬🇱	Flagge: Grönland	Flaggen	Flagge
🇬🇲	Flagge: Gambia	Flaggen	Flagge
🇬🇳	Flagge: Guinea	Flaggen	Flagge
🇬🇵	Flagge: Guadeloupe	Flaggen	Flagge
🇬🇶	Flagge: Äquatorialguinea	Flaggen	Flagge
🇬🇷	Flagge: Griechenland	Flaggen	Flagge
🇬🇸	Flagge: Südgeorgien und die Südlichen Sandwichinseln	Flaggen	Flagge
🇬🇹	Flagge: Guatemala	Flaggen	Flagge
🇬🇺	Flagge: Guam	Flaggen	Flagge
🇬🇼	Flagge: Guinea-Bissau	Flaggen	Flagge
🇬🇾	Flagge: Guyana	Flaggen	Flagge
🇭🇰	Flagge: Sonderverwaltungsregion Hongkong	Flaggen	Flagge
🇭🇲	Flagge: Heard und McDonaldinseln	Flaggen	Flagge
🇭🇳	Flagge: Honduras	Flaggen	Flagge
🇭🇷	Flagge: Kroatien	Flaggen	Flagge
🇭🇹	Flagge: Haiti	Flaggen	Flagge
🇭🇺	Flagge: Ungarn	Flaggen	Flagge
🇮🇨	Flagge: Kanarische Inseln	Flaggen	Flagge
🇮🇩	Flagge: Indonesien	Flaggen	Flagge
🇮🇪	Flagge: Irland	Flaggen	Flagge
🇮🇱	Flagge: Israel	Flaggen	Flagge
🇮🇲	Flagge: Isle of Man	Flaggen	Flagge
🇮🇳	Flagge: Indien	Flaggen	Flagge
🇮🇴	Flagge: Britisches Territorium im Indischen Ozean	Flaggen	Flagge
🇮🇶	Flagge: Irak	Flaggen	Flagge
🇮🇷	Flagge: Iran	Flaggen	Flagge
🇮🇸	Flagge: Island	Flaggen	Flagge
🇮🇹	Flagge: Italien	Flaggen	Flagge
🇯🇪	Flagge: Jersey	Flaggen	Flagge
🇯🇲	Flagge: Jamaika	Flaggen	Flagge
🇯🇴	Flagge: Jordanien	Flaggen	Flagge
🇯🇵	Flagge: Japan	Flaggen	Flagge
🇰🇪	Flagge: Kenia	Flaggen	Flagge
🇰🇬	Flagge: Kirgisistan	Flaggen	Flagge
🇰🇭	Flagge: Kambodscha	Flaggen	Flagge
🇰🇮	Flagge: Kiribati	Flaggen	Flagge
🇰🇲	Flagge: Komoren	Flaggen	Flagge
🇰🇳	Flagge: St. Kitts und Nevis	Flaggen	Flagge
🇰🇵	Flagge: Nordkorea	Flaggen	Flagge
🇰🇷	Flagge: Südkorea	Flaggen	Flagge
🇰🇼	Flagge: Kuwait	Flaggen	Flagge
🇰🇾	Flagge: Kaimaninseln	Flaggen	Flagge
🇰🇿	Flagge: Kasachstan	Flaggen	Flagge
🇱🇦	Flagge: Laos	Flaggen	Flagge
🇱🇧	Flagge: Libanon	Flaggen	Flagge
🇱🇨	Flagge: St. Lucia	Flaggen	Flagge
🇱🇮	Flagge: Liechtenstein	Flaggen	Flagge
🇱🇰	Flagge: Sri Lanka	Flaggen	Flagge
🇱🇷	Flagge: Liberia	Flaggen	Flagge
🇱🇸	Flagge: Lesotho	Flaggen	Flagge
🇱🇹	Flagge: Litauen	Flaggen	Flagge
🇱🇺	Flagge: Luxemburg	Flaggen	Flagge
🇱🇻	Flagge: Lettland	Flaggen	Flagge
🇱🇾	Flagge: Libyen	Flaggen	Flagge
🇲🇦	Flagge: Marokko	Flaggen	Flagge
🇲🇨	Flagge: Monaco	Flaggen	Flagge
🇲🇩	Flagge: Republik Moldau	Flaggen	Flagge
🇲🇪	Flagge: Montenegro	Flaggen	Flagge
🇲🇫	Flagge: St. Martin	Flaggen	Flagge
🇲🇬	Flagge: Madagaskar	Flaggen	Flagge
🇲🇭	Flagge: Marshallinseln	Flaggen	Flagge
🇲🇰	Flagge: Nordmazedonien	Flaggen	Flagge
🇲🇱	Flagge: Mali	Flaggen	Flagge
🇲🇲	Flagge: Myanmar	Flaggen	Flagge
🇲🇳	Flagge: Mongolei	Flaggen	Flagge
🇲🇴	Flagge: Sonderverwaltungsregion Macau	Flaggen	Flagge
🇲🇵	Flagge: Nördliche Marianen	Flaggen	Flagge
🇲🇶	Flagge: Martinique	Flaggen	Flagge
🇲🇷	Flagge: Mauretanien	Flaggen	Flagge
🇲🇸	Flagge: Montserrat	Flaggen	Flagge
🇲🇹	Flagge: Malta	Flaggen	Flagge
🇲🇺	Flagge: Mauritius	Flaggen	Flagge
🇲🇻	Flagge: Malediven	Flaggen	Flagge
🇲🇼	Flagge: Malawi	Flaggen	Flagge
🇲🇽	Flagge: Mexiko	Flaggen	Flagge
🇲🇾	Flagge: Malaysia	Flaggen	Flagge
🇲🇿	Flagge: Mosambik	Flaggen	Flagge
🇳🇦	Flagge: Namibia	Flaggen	Flagge
🇳🇨	Flagge: Neukaledonien	Flaggen	Flagge
🇳🇪	Flagge: Niger	Flaggen	Flagge
🇳🇫	Flagge: Norfolkinsel	Flaggen	Flagge
🇳🇬	Flagge: Nigeria	Flaggen	Flagge
🇳🇮	Flagge: Nicaragua	Flaggen	Flagge
🇳🇱	Flagge: Niederlande	Flaggen	Flagge
🇳🇴	Flagge: Norwegen	Flaggen	Flagge
🇳🇵	Flagge: Nepal	Flaggen	Flagge
🇳🇷	Flagge: Nauru	Flaggen	Flagge
🇳🇺	Flagge: Niue	Flaggen	Flagge
🇳🇿	Flagge: Neuseeland	Flaggen	Flagge
🇴🇲	Flagge: Oman	Flaggen	Flagge
🇵🇦	Flagge: Panama	Flaggen	Flagge
🇵🇪	Flagge: Peru	Flaggen	Flagge
🇵🇫	Flagge: Französisch-Polynesien	Flaggen	Flagge
🇵🇬	Flagge: Papua-Neuguinea	Flaggen	Flagge
🇵🇭	Flagge: Philippinen	Flaggen	Flagge
🇵🇰	Flagge: Pakistan	Flaggen	Flagge
🇵🇱	Flagge: Polen	Flaggen	Flagge
🇵🇲	Flagge: St. Pierre und Miquelon	Flaggen	Flagge
🇵🇳	Flagge: Pitcairninseln	Flaggen	Flagge
🇵🇷	Flagge: Puerto Rico	Flaggen	Flagge
🇵🇸	Flagge: Palästinensische Autonomiegebiete	Flaggen	Flagge
🇵🇹	Flagge: Portugal	Flaggen	Flagge
🇵🇼	Flagge: Palau	Flaggen	Flagge
🇵🇾	Flagge: Paraguay	Flaggen	Flagge
🇶🇦	Flagge: Katar	Flaggen	Flagge
🇷🇪	Flagge: Réunion	Flaggen	Flagge
🇷🇴	Flagge: Rumänien	Flaggen	Flagge
🇷🇸	Flagge: Serbien	Flaggen	Flagge
🇷🇺	Flagge: Russland	Flaggen	Flagge
🇷🇼	Flagge: Ruanda	Flaggen	Flagge
🇸🇦	Flagge: Saudi-Arabien	Flaggen	Flagge
🇸🇧	Flagge: Salomonen	Flaggen	Flagge
🇸🇨	Flagge: Seychellen	Flaggen	Flagge
🇸🇩	Flagge: Sudan	Flaggen	Flagge
🇸🇪	Flagge: Schweden	Flaggen	Flagge
🇸🇬	Flagge: Singapur	Flaggen	Flagge
🇸🇭	Flagge: St. Helena	Flaggen	Flagge
🇸🇮	Flagge: Slowenien	Flaggen	Flagge
🇸🇯	Flagge: Spitzbergen und Jan Mayen	Flaggen	Flagge
🇸🇰	Flagge: Slowakei	Flaggen	Flagge
🇸🇱	Flagge: Sierra Leone	Flaggen	Flagge
🇸🇲	Flagge: San Marino	Flaggen	Flagge
🇸🇳	Flagge: Senegal	Flaggen	Flagge
🇸🇴	Flagge: Somalia	Flaggen	Flagge
🇸🇷	Flagge: Suriname	Flaggen	Flagge
🇸🇸	Flagge: Südsudan	Flaggen	Flagge
🇸🇹	Flagge: São Tomé und Príncipe	Flaggen	Flagge
🇸🇻	Flagge: El Salvador	Flaggen	Flagge
🇸🇽	Flagge: Sint Maarten	Flaggen	Flagge
🇸🇾	Flagge: Syrien	Flaggen	Flagge
🇸🇿	Flagge: Eswatini	Flaggen	Flagge
🇹🇦	Flagge: Tristan da Cunha	Flaggen	Flagge
🇹🇨	Flagge: Turks- und Caicosinseln	Flaggen	Flagge
🇹🇩	Flagge: Tschad	Flaggen	Flagge
🇹🇫	Flagge: Französische Süd- und Antarktisgebiete	Flaggen	Flagge
🇹🇬	Flagge: Togo	Flaggen	Flagge
🇹🇭	Flagge: Thailand	Flaggen	Flagge
🇹🇯	Flagge: Tadschikistan	Flaggen	Flagge
🇹🇰	Flagge: Tokelau	Flaggen	Flagge
🇹🇱	Flagge: Timor-Leste	Flaggen	Flagge
🇹🇲	Flagge: Turkmenistan	Flaggen	Flagge
🇹🇳	Flagge: Tunesien	Flaggen	Flagge
🇹🇴	Flagge: Tonga	Flaggen	Flagge
🇹🇷	Flagge: Türkei	Flaggen	Flagge
🇹🇹	Flagge: Trinidad und Tobago	Flaggen	Flagge
🇹🇻	Flagge: Tuvalu	Flaggen	Flagge
🇹🇼	Flagge: Taiwan	Flaggen	Flagge
🇹🇿	Flagge: Tansania	Flaggen	Flagge
🇺🇦	Flagge: Ukraine	Flaggen	Flagge
🇺🇬	Flagge: Uganda	Flaggen	Flagge
🇺🇲	Flagge: Amerikanische Überseeinseln	Flaggen	Flagge
🇺🇳	Flagge: Vereinte Nationen	Flaggen	Flagge
🇺🇸	Flagge: Vereinigte Staaten	Flaggen	Flagge
🇺🇾	Flagge: Uruguay	Flaggen	Flagge
🇺🇿	Flagge: Usbekistan	Flaggen	Flagge
🇻🇦	Flagge: Vatikanstadt	Flaggen	Flagge
🇻🇨	Flagge: St. Vincent und die Grenadinen	Flaggen	Flagge
🇻🇪	Flagge: Venezuela	Flaggen	Flagge
🇻🇬	Flagge: Britische Jungferninseln	Flaggen	Flagge
🇻🇮	Flagge: Amerikanische Jungferninseln	Flaggen	Flagge
🇻🇳	Flagge: Vietnam	Flaggen	Flagge
🇻🇺	Flagge: Vanuatu	Flaggen	Flagge
🇼🇫	Flagge: Wallis und Futuna	Flaggen	Flagge
🇼🇸	Flagge: Samoa	Flaggen	Flagge
🇽🇰	Flagge: Kosovo	Flaggen	Flagge
🇾🇪	Flagge: Jemen	Flaggen	Flagge
🇾🇹	Flagge: Mayotte	Flaggen	Flagge
🇿🇦	Flagge: Südafrika	Flaggen	Flagge
🇿🇲	Flagge: Sambia	Flaggen	Flagge
🇿🇼	Flagge: Simbabwe	Flaggen	Flagge
🏴󠁧󠁢󠁥󠁮󠁧󠁿	Flagge: England	Flaggen	Flagge
🏴󠁧󠁢󠁳󠁣󠁴󠁿	Flagge: Schottland	Flaggen	Flagge
🏴󠁧󠁢󠁷󠁬󠁳󠁿	Flagge: Wales	Flaggen	Flagge`;function Kh(t){return t&&t.__esModule&&Object.prototype.hasOwnProperty.call(t,"default")?t.default:t}var ka={exports:{}},Oi;function Th(){return Oi||(Oi=1,(function(t,e){var r=void 0,l=function(i){return r||(r=new Promise(function(c,f){var b=typeof i<"u"?i:{},p=b.onAbort;b.onAbort=function(n){f(new Error(n)),p&&p(n)},b.postRun=b.postRun||[],b.postRun.push(function(){c(b)}),t=void 0;var d;d||=typeof b<"u"?b:{};var K=!!globalThis.window,y=!!globalThis.WorkerGlobalScope,g={SQLITE_ABORT:4,SQLITE_ABORT_ROLLBACK:516,SQLITE_ACCESS_EXISTS:0,SQLITE_ACCESS_READ:2,SQLITE_ACCESS_READWRITE:1,SQLITE_ALTER_TABLE:26,SQLITE_ANALYZE:28,SQLITE_ANY:5,SQLITE_ATTACH:24,SQLITE_AUTH:23,SQLITE_AUTH_USER:279,SQLITE_BLOB:4,SQLITE_BUSY:5,SQLITE_BUSY_RECOVERY:261,SQLITE_BUSY_SNAPSHOT:517,SQLITE_BUSY_TIMEOUT:773,SQLITE_CANTOPEN:14,SQLITE_CANTOPEN_CONVPATH:1038,SQLITE_CANTOPEN_DIRTYWAL:1294,SQLITE_CANTOPEN_FULLPATH:782,SQLITE_CANTOPEN_ISDIR:526,SQLITE_CANTOPEN_NOTEMPDIR:270,SQLITE_CANTOPEN_SYMLINK:1550,SQLITE_CARRAY_BLOB:4,SQLITE_CARRAY_DOUBLE:2,SQLITE_CARRAY_INT32:0,SQLITE_CARRAY_INT64:1,SQLITE_CARRAY_TEXT:3,SQLITE_CHECKPOINT_FULL:1,SQLITE_CHECKPOINT_NOOP:-1,SQLITE_CHECKPOINT_PASSIVE:0,SQLITE_CHECKPOINT_RESTART:2,SQLITE_CHECKPOINT_TRUNCATE:3,SQLITE_CONFIG_COVERING_INDEX_SCAN:20,SQLITE_CONFIG_GETMALLOC:5,SQLITE_CONFIG_GETMUTEX:11,SQLITE_CONFIG_GETPCACHE:15,SQLITE_CONFIG_GETPCACHE2:19,SQLITE_CONFIG_HEAP:8,SQLITE_CONFIG_LOG:16,SQLITE_CONFIG_LOOKASIDE:13,SQLITE_CONFIG_MALLOC:4,SQLITE_CONFIG_MEMDB_MAXSIZE:29,SQLITE_CONFIG_MEMSTATUS:9,SQLITE_CONFIG_MMAP_SIZE:22,SQLITE_CONFIG_MULTITHREAD:2,SQLITE_CONFIG_MUTEX:10,SQLITE_CONFIG_PAGECACHE:7,SQLITE_CONFIG_PCACHE:14,SQLITE_CONFIG_PCACHE2:18,SQLITE_CONFIG_PCACHE_HDRSZ:24,SQLITE_CONFIG_PMASZ:25,SQLITE_CONFIG_ROWID_IN_VIEW:30,SQLITE_CONFIG_SCRATCH:6,SQLITE_CONFIG_SERIALIZED:3,SQLITE_CONFIG_SINGLETHREAD:1,SQLITE_CONFIG_SMALL_MALLOC:27,SQLITE_CONFIG_SORTERREF_SIZE:28,SQLITE_CONFIG_SQLLOG:21,SQLITE_CONFIG_STMTJRNL_SPILL:26,SQLITE_CONFIG_URI:17,SQLITE_CONFIG_WIN32_HEAPSIZE:23,SQLITE_CONSTRAINT:19,SQLITE_CONSTRAINT_CHECK:275,SQLITE_CONSTRAINT_COMMITHOOK:531,SQLITE_CONSTRAINT_DATATYPE:3091,SQLITE_CONSTRAINT_FOREIGNKEY:787,SQLITE_CONSTRAINT_FUNCTION:1043,SQLITE_CONSTRAINT_NOTNULL:1299,SQLITE_CONSTRAINT_PINNED:2835,SQLITE_CONSTRAINT_PRIMARYKEY:1555,SQLITE_CONSTRAINT_ROWID:2579,SQLITE_CONSTRAINT_TRIGGER:1811,SQLITE_CONSTRAINT_UNIQUE:2067,SQLITE_CONSTRAINT_VTAB:2323,SQLITE_COPY:0,SQLITE_CORRUPT:11,SQLITE_CORRUPT_INDEX:779,SQLITE_CORRUPT_SEQUENCE:523,SQLITE_CORRUPT_VTAB:267,SQLITE_CREATE_INDEX:1,SQLITE_CREATE_TABLE:2,SQLITE_CREATE_TEMP_INDEX:3,SQLITE_CREATE_TEMP_TABLE:4,SQLITE_CREATE_TEMP_TRIGGER:5,SQLITE_CREATE_TEMP_VIEW:6,SQLITE_CREATE_TRIGGER:7,SQLITE_CREATE_VIEW:8,SQLITE_CREATE_VTABLE:29,SQLITE_DBCONFIG_DEFENSIVE:1010,SQLITE_DBCONFIG_DQS_DDL:1014,SQLITE_DBCONFIG_DQS_DML:1013,SQLITE_DBCONFIG_ENABLE_ATTACH_CREATE:1020,SQLITE_DBCONFIG_ENABLE_ATTACH_WRITE:1021,SQLITE_DBCONFIG_ENABLE_COMMENTS:1022,SQLITE_DBCONFIG_ENABLE_FKEY:1002,SQLITE_DBCONFIG_ENABLE_FTS3_TOKENIZER:1004,SQLITE_DBCONFIG_ENABLE_LOAD_EXTENSION:1005,SQLITE_DBCONFIG_ENABLE_QPSG:1007,SQLITE_DBCONFIG_ENABLE_TRIGGER:1003,SQLITE_DBCONFIG_ENABLE_VIEW:1015,SQLITE_DBCONFIG_FP_DIGITS:1023,SQLITE_DBCONFIG_LEGACY_ALTER_TABLE:1012,SQLITE_DBCONFIG_LEGACY_FILE_FORMAT:1016,SQLITE_DBCONFIG_LOOKASIDE:1001,SQLITE_DBCONFIG_MAINDBNAME:1e3,SQLITE_DBCONFIG_MAX:1023,SQLITE_DBCONFIG_NO_CKPT_ON_CLOSE:1006,SQLITE_DBCONFIG_RESET_DATABASE:1009,SQLITE_DBCONFIG_REVERSE_SCANORDER:1019,SQLITE_DBCONFIG_STMT_SCANSTATUS:1018,SQLITE_DBCONFIG_TRIGGER_EQP:1008,SQLITE_DBCONFIG_TRUSTED_SCHEMA:1017,SQLITE_DBCONFIG_WRITABLE_SCHEMA:1011,SQLITE_DBSTATUS_CACHE_HIT:7,SQLITE_DBSTATUS_CACHE_MISS:8,SQLITE_DBSTATUS_CACHE_SPILL:12,SQLITE_DBSTATUS_CACHE_USED:1,SQLITE_DBSTATUS_CACHE_USED_SHARED:11,SQLITE_DBSTATUS_CACHE_WRITE:9,SQLITE_DBSTATUS_DEFERRED_FKS:10,SQLITE_DBSTATUS_LOOKASIDE_HIT:4,SQLITE_DBSTATUS_LOOKASIDE_MISS_FULL:6,SQLITE_DBSTATUS_LOOKASIDE_MISS_SIZE:5,SQLITE_DBSTATUS_LOOKASIDE_USED:0,SQLITE_DBSTATUS_MAX:13,SQLITE_DBSTATUS_SCHEMA_USED:2,SQLITE_DBSTATUS_STMT_USED:3,SQLITE_DBSTATUS_TEMPBUF_SPILL:13,SQLITE_DELETE:9,SQLITE_DENY:1,SQLITE_DESERIALIZE_FREEONCLOSE:1,SQLITE_DESERIALIZE_READONLY:4,SQLITE_DESERIALIZE_RESIZEABLE:2,SQLITE_DETACH:25,SQLITE_DETERMINISTIC:2048,SQLITE_DIRECTONLY:524288,SQLITE_DONE:101,SQLITE_DROP_INDEX:10,SQLITE_DROP_TABLE:11,SQLITE_DROP_TEMP_INDEX:12,SQLITE_DROP_TEMP_TABLE:13,SQLITE_DROP_TEMP_TRIGGER:14,SQLITE_DROP_TEMP_VIEW:15,SQLITE_DROP_TRIGGER:16,SQLITE_DROP_VIEW:17,SQLITE_DROP_VTABLE:30,SQLITE_EMPTY:16,SQLITE_ERROR:1,SQLITE_ERROR_KEY:1281,SQLITE_ERROR_MISSING_COLLSEQ:257,SQLITE_ERROR_RESERVESIZE:1025,SQLITE_ERROR_RETRY:513,SQLITE_ERROR_SNAPSHOT:769,SQLITE_ERROR_UNABLE:1537,SQLITE_FAIL:3,SQLITE_FCNTL_BEGIN_ATOMIC_WRITE:31,SQLITE_FCNTL_BLOCK_ON_CONNECT:44,SQLITE_FCNTL_BUSYHANDLER:15,SQLITE_FCNTL_CHUNK_SIZE:6,SQLITE_FCNTL_CKPT_DONE:37,SQLITE_FCNTL_CKPT_START:39,SQLITE_FCNTL_CKSM_FILE:41,SQLITE_FCNTL_COMMIT_ATOMIC_WRITE:32,SQLITE_FCNTL_COMMIT_PHASETWO:22,SQLITE_FCNTL_DATA_VERSION:35,SQLITE_FCNTL_EXTERNAL_READER:40,SQLITE_FCNTL_FILESTAT:45,SQLITE_FCNTL_FILE_POINTER:7,SQLITE_FCNTL_GET_LOCKPROXYFILE:2,SQLITE_FCNTL_HAS_MOVED:20,SQLITE_FCNTL_JOURNAL_POINTER:28,SQLITE_FCNTL_LAST_ERRNO:4,SQLITE_FCNTL_LOCKSTATE:1,SQLITE_FCNTL_LOCK_TIMEOUT:34,SQLITE_FCNTL_MMAP_SIZE:18,SQLITE_FCNTL_NULL_IO:43,SQLITE_FCNTL_OVERWRITE:11,SQLITE_FCNTL_PDB:30,SQLITE_FCNTL_PERSIST_WAL:10,SQLITE_FCNTL_POWERSAFE_OVERWRITE:13,SQLITE_FCNTL_PRAGMA:14,SQLITE_FCNTL_RBU:26,SQLITE_FCNTL_RESERVE_BYTES:38,SQLITE_FCNTL_RESET_CACHE:42,SQLITE_FCNTL_ROLLBACK_ATOMIC_WRITE:33,SQLITE_FCNTL_SET_LOCKPROXYFILE:3,SQLITE_FCNTL_SIZE_HINT:5,SQLITE_FCNTL_SIZE_LIMIT:36,SQLITE_FCNTL_SYNC:21,SQLITE_FCNTL_SYNC_OMITTED:8,SQLITE_FCNTL_TEMPFILENAME:16,SQLITE_FCNTL_TRACE:19,SQLITE_FCNTL_VFSNAME:12,SQLITE_FCNTL_VFS_POINTER:27,SQLITE_FCNTL_WAL_BLOCK:24,SQLITE_FCNTL_WIN32_AV_RETRY:9,SQLITE_FCNTL_WIN32_GET_HANDLE:29,SQLITE_FCNTL_WIN32_SET_HANDLE:23,SQLITE_FCNTL_ZIPVFS:25,SQLITE_FINISH:2,SQLITE_FLOAT:2,SQLITE_FORMAT:24,SQLITE_FULL:13,SQLITE_FUNCTION:31,SQLITE_GET_LOCKPROXYFILE:2,SQLITE_IGNORE:2,SQLITE_INDEX_CONSTRAINT_EQ:2,SQLITE_INDEX_CONSTRAINT_FUNCTION:150,SQLITE_INDEX_CONSTRAINT_GE:32,SQLITE_INDEX_CONSTRAINT_GLOB:66,SQLITE_INDEX_CONSTRAINT_GT:4,SQLITE_INDEX_CONSTRAINT_IS:72,SQLITE_INDEX_CONSTRAINT_ISNOT:69,SQLITE_INDEX_CONSTRAINT_ISNOTNULL:70,SQLITE_INDEX_CONSTRAINT_ISNULL:71,SQLITE_INDEX_CONSTRAINT_LE:8,SQLITE_INDEX_CONSTRAINT_LIKE:65,SQLITE_INDEX_CONSTRAINT_LIMIT:73,SQLITE_INDEX_CONSTRAINT_LT:16,SQLITE_INDEX_CONSTRAINT_MATCH:64,SQLITE_INDEX_CONSTRAINT_NE:68,SQLITE_INDEX_CONSTRAINT_OFFSET:74,SQLITE_INDEX_CONSTRAINT_REGEXP:67,SQLITE_INDEX_SCAN_HEX:2,SQLITE_INDEX_SCAN_UNIQUE:1,SQLITE_INNOCUOUS:2097152,SQLITE_INSERT:18,SQLITE_INTEGER:1,SQLITE_INTERNAL:2,SQLITE_INTERRUPT:9,SQLITE_IOCAP_ATOMIC:1,SQLITE_IOCAP_ATOMIC16K:64,SQLITE_IOCAP_ATOMIC1K:4,SQLITE_IOCAP_ATOMIC2K:8,SQLITE_IOCAP_ATOMIC32K:128,SQLITE_IOCAP_ATOMIC4K:16,SQLITE_IOCAP_ATOMIC512:2,SQLITE_IOCAP_ATOMIC64K:256,SQLITE_IOCAP_ATOMIC8K:32,SQLITE_IOCAP_BATCH_ATOMIC:16384,SQLITE_IOCAP_IMMUTABLE:8192,SQLITE_IOCAP_POWERSAFE_OVERWRITE:4096,SQLITE_IOCAP_SAFE_APPEND:512,SQLITE_IOCAP_SEQUENTIAL:1024,SQLITE_IOCAP_SUBPAGE_READ:32768,SQLITE_IOCAP_UNDELETABLE_WHEN_OPEN:2048,SQLITE_IOERR:10,SQLITE_IOERR_ACCESS:3338,SQLITE_IOERR_AUTH:7178,SQLITE_IOERR_BADKEY:8970,SQLITE_IOERR_BEGIN_ATOMIC:7434,SQLITE_IOERR_BLOCKED:2826,SQLITE_IOERR_CHECKRESERVEDLOCK:3594,SQLITE_IOERR_CLOSE:4106,SQLITE_IOERR_CODEC:9226,SQLITE_IOERR_COMMIT_ATOMIC:7690,SQLITE_IOERR_CONVPATH:6666,SQLITE_IOERR_CORRUPTFS:8458,SQLITE_IOERR_DATA:8202,SQLITE_IOERR_DELETE:2570,SQLITE_IOERR_DELETE_NOENT:5898,SQLITE_IOERR_DIR_CLOSE:4362,SQLITE_IOERR_DIR_FSYNC:1290,SQLITE_IOERR_FSTAT:1802,SQLITE_IOERR_FSYNC:1034,SQLITE_IOERR_GETTEMPPATH:6410,SQLITE_IOERR_IN_PAGE:8714,SQLITE_IOERR_LOCK:3850,SQLITE_IOERR_MMAP:6154,SQLITE_IOERR_NOMEM:3082,SQLITE_IOERR_RDLOCK:2314,SQLITE_IOERR_READ:266,SQLITE_IOERR_ROLLBACK_ATOMIC:7946,SQLITE_IOERR_SEEK:5642,SQLITE_IOERR_SHMLOCK:5130,SQLITE_IOERR_SHMMAP:5386,SQLITE_IOERR_SHMOPEN:4618,SQLITE_IOERR_SHMSIZE:4874,SQLITE_IOERR_SHORT_READ:522,SQLITE_IOERR_TRUNCATE:1546,SQLITE_IOERR_UNLOCK:2058,SQLITE_IOERR_VNODE:6922,SQLITE_IOERR_WRITE:778,SQLITE_LAST_ERRNO:4,SQLITE_LIMIT_ATTACHED:7,SQLITE_LIMIT_COLUMN:2,SQLITE_LIMIT_COMPOUND_SELECT:4,SQLITE_LIMIT_EXPR_DEPTH:3,SQLITE_LIMIT_FUNCTION_ARG:6,SQLITE_LIMIT_LENGTH:0,SQLITE_LIMIT_LIKE_PATTERN_LENGTH:8,SQLITE_LIMIT_PARSER_DEPTH:12,SQLITE_LIMIT_SCHEMA:13,SQLITE_LIMIT_SQL_LENGTH:1,SQLITE_LIMIT_TRIGGER_DEPTH:10,SQLITE_LIMIT_TRIGGER_STEPS:14,SQLITE_LIMIT_VARIABLE_NUMBER:9,SQLITE_LIMIT_VDBE_OP:5,SQLITE_LIMIT_WORKER_THREADS:11,SQLITE_LOCKED:6,SQLITE_LOCKED_SHAREDCACHE:262,SQLITE_LOCKED_VTAB:518,SQLITE_LOCK_EXCLUSIVE:4,SQLITE_LOCK_NONE:0,SQLITE_LOCK_PENDING:3,SQLITE_LOCK_RESERVED:2,SQLITE_LOCK_SHARED:1,SQLITE_MISMATCH:20,SQLITE_MISUSE:21,SQLITE_MUTEX_FAST:0,SQLITE_MUTEX_RECURSIVE:1,SQLITE_MUTEX_STATIC_APP1:8,SQLITE_MUTEX_STATIC_APP2:9,SQLITE_MUTEX_STATIC_APP3:10,SQLITE_MUTEX_STATIC_LRU:6,SQLITE_MUTEX_STATIC_LRU2:7,SQLITE_MUTEX_STATIC_MAIN:2,SQLITE_MUTEX_STATIC_MASTER:2,SQLITE_MUTEX_STATIC_MEM:3,SQLITE_MUTEX_STATIC_MEM2:4,SQLITE_MUTEX_STATIC_OPEN:4,SQLITE_MUTEX_STATIC_PMEM:7,SQLITE_MUTEX_STATIC_PRNG:5,SQLITE_MUTEX_STATIC_VFS1:11,SQLITE_MUTEX_STATIC_VFS2:12,SQLITE_MUTEX_STATIC_VFS3:13,SQLITE_NOLFS:22,SQLITE_NOMEM:7,SQLITE_NOTADB:26,SQLITE_NOTFOUND:12,SQLITE_NOTICE:27,SQLITE_NOTICE_RBU:795,SQLITE_NOTICE_RECOVER_ROLLBACK:539,SQLITE_NOTICE_RECOVER_WAL:283,SQLITE_NULL:5,SQLITE_OK:0,SQLITE_OK_LOAD_PERMANENTLY:256,SQLITE_OK_SYMLINK:512,SQLITE_OPEN_AUTOPROXY:32,SQLITE_OPEN_CREATE:4,SQLITE_OPEN_DELETEONCLOSE:8,SQLITE_OPEN_EXCLUSIVE:16,SQLITE_OPEN_EXRESCODE:33554432,SQLITE_OPEN_FULLMUTEX:65536,SQLITE_OPEN_MAIN_DB:256,SQLITE_OPEN_MAIN_JOURNAL:2048,SQLITE_OPEN_MASTER_JOURNAL:16384,SQLITE_OPEN_MEMORY:128,SQLITE_OPEN_NOFOLLOW:16777216,SQLITE_OPEN_NOMUTEX:32768,SQLITE_OPEN_PRIVATECACHE:262144,SQLITE_OPEN_READONLY:1,SQLITE_OPEN_READWRITE:2,SQLITE_OPEN_SHAREDCACHE:131072,SQLITE_OPEN_SUBJOURNAL:8192,SQLITE_OPEN_SUPER_JOURNAL:16384,SQLITE_OPEN_TEMP_DB:512,SQLITE_OPEN_TEMP_JOURNAL:4096,SQLITE_OPEN_TRANSIENT_DB:1024,SQLITE_OPEN_URI:64,SQLITE_OPEN_WAL:524288,SQLITE_PERM:3,SQLITE_PRAGMA:19,SQLITE_PREPARE_DONT_LOG:16,SQLITE_PREPARE_FROM_DDL:32,SQLITE_PREPARE_NORMALIZE:2,SQLITE_PREPARE_NO_VTAB:4,SQLITE_PREPARE_PERSISTENT:1,SQLITE_PROTOCOL:15,SQLITE_RANGE:25,SQLITE_READ:20,SQLITE_READONLY:8,SQLITE_READONLY_CANTINIT:1288,SQLITE_READONLY_CANTLOCK:520,SQLITE_READONLY_DBMOVED:1032,SQLITE_READONLY_DIRECTORY:1544,SQLITE_READONLY_RECOVERY:264,SQLITE_READONLY_ROLLBACK:776,SQLITE_RECURSIVE:33,SQLITE_REINDEX:27,SQLITE_REPLACE:5,SQLITE_RESULT_SUBTYPE:16777216,SQLITE_ROLLBACK:1,SQLITE_ROW:100,SQLITE_SAVEPOINT:32,SQLITE_SCANSTAT_COMPLEX:1,SQLITE_SCANSTAT_EST:2,SQLITE_SCANSTAT_EXPLAIN:4,SQLITE_SCANSTAT_NAME:3,SQLITE_SCANSTAT_NCYCLE:7,SQLITE_SCANSTAT_NLOOP:0,SQLITE_SCANSTAT_NVISIT:1,SQLITE_SCANSTAT_PARENTID:6,SQLITE_SCANSTAT_SELECTID:5,SQLITE_SCHEMA:17,SQLITE_SELECT:21,SQLITE_SELFORDER1:33554432,SQLITE_SERIALIZE_NOCOPY:1,SQLITE_SETLK_BLOCK_ON_CONNECT:1,SQLITE_SET_LOCKPROXYFILE:3,SQLITE_SHM_EXCLUSIVE:8,SQLITE_SHM_LOCK:2,SQLITE_SHM_NLOCK:8,SQLITE_SHM_SHARED:4,SQLITE_SHM_UNLOCK:1,SQLITE_STATUS_MALLOC_COUNT:9,SQLITE_STATUS_MALLOC_SIZE:5,SQLITE_STATUS_MEMORY_USED:0,SQLITE_STATUS_PAGECACHE_OVERFLOW:2,SQLITE_STATUS_PAGECACHE_SIZE:7,SQLITE_STATUS_PAGECACHE_USED:1,SQLITE_STATUS_PARSER_STACK:6,SQLITE_STATUS_SCRATCH_OVERFLOW:4,SQLITE_STATUS_SCRATCH_SIZE:8,SQLITE_STATUS_SCRATCH_USED:3,SQLITE_STMTSTATUS_AUTOINDEX:3,SQLITE_STMTSTATUS_FILTER_HIT:8,SQLITE_STMTSTATUS_FILTER_MISS:7,SQLITE_STMTSTATUS_FULLSCAN_STEP:1,SQLITE_STMTSTATUS_MEMUSED:99,SQLITE_STMTSTATUS_REPREPARE:5,SQLITE_STMTSTATUS_RUN:6,SQLITE_STMTSTATUS_SORT:2,SQLITE_STMTSTATUS_VM_STEP:4,SQLITE_SUBTYPE:1048576,SQLITE_SYNC_DATAONLY:16,SQLITE_SYNC_FULL:3,SQLITE_SYNC_NORMAL:2,SQLITE_TESTCTRL_ALWAYS:13,SQLITE_TESTCTRL_ASSERT:12,SQLITE_TESTCTRL_ATOF:34,SQLITE_TESTCTRL_BENIGN_MALLOC_HOOKS:10,SQLITE_TESTCTRL_BITVEC_TEST:8,SQLITE_TESTCTRL_BYTEORDER:22,SQLITE_TESTCTRL_EXPLAIN_STMT:19,SQLITE_TESTCTRL_EXTRA_SCHEMA_CHECKS:29,SQLITE_TESTCTRL_FAULT_INSTALL:9,SQLITE_TESTCTRL_FIRST:5,SQLITE_TESTCTRL_FK_NO_ACTION:7,SQLITE_TESTCTRL_GETOPT:16,SQLITE_TESTCTRL_IMPOSTER:25,SQLITE_TESTCTRL_INTERNAL_FUNCTIONS:17,SQLITE_TESTCTRL_ISINIT:23,SQLITE_TESTCTRL_ISKEYWORD:16,SQLITE_TESTCTRL_JSON_SELFCHECK:14,SQLITE_TESTCTRL_LAST:34,SQLITE_TESTCTRL_LOCALTIME_FAULT:18,SQLITE_TESTCTRL_LOGEST:33,SQLITE_TESTCTRL_NEVER_CORRUPT:20,SQLITE_TESTCTRL_ONCE_RESET_THRESHOLD:19,SQLITE_TESTCTRL_OPTIMIZATIONS:15,SQLITE_TESTCTRL_PARSER_COVERAGE:26,SQLITE_TESTCTRL_PENDING_BYTE:11,SQLITE_TESTCTRL_PRNG_RESET:7,SQLITE_TESTCTRL_PRNG_RESTORE:6,SQLITE_TESTCTRL_PRNG_SAVE:5,SQLITE_TESTCTRL_PRNG_SEED:28,SQLITE_TESTCTRL_RESERVE:14,SQLITE_TESTCTRL_RESULT_INTREAL:27,SQLITE_TESTCTRL_SCRATCHMALLOC:17,SQLITE_TESTCTRL_SEEK_COUNT:30,SQLITE_TESTCTRL_SORTER_MMAP:24,SQLITE_TESTCTRL_TRACEFLAGS:31,SQLITE_TESTCTRL_TUNE:32,SQLITE_TESTCTRL_USELONGDOUBLE:34,SQLITE_TESTCTRL_VDBE_COVERAGE:21,SQLITE_TEXT:3,SQLITE_TOOBIG:18,SQLITE_TRACE_CLOSE:8,SQLITE_TRACE_PROFILE:2,SQLITE_TRACE_ROW:4,SQLITE_TRACE_STMT:1,SQLITE_TRANSACTION:22,SQLITE_TXN_NONE:0,SQLITE_TXN_READ:1,SQLITE_TXN_WRITE:2,SQLITE_UPDATE:23,SQLITE_UTF16:4,SQLITE_UTF16BE:3,SQLITE_UTF16LE:2,SQLITE_UTF16_ALIGNED:8,SQLITE_UTF8:1,SQLITE_UTF8_ZT:16,SQLITE_VERSION_NUMBER:3054001,SQLITE_VTAB_CONSTRAINT_SUPPORT:1,SQLITE_VTAB_DIRECTONLY:3,SQLITE_VTAB_INNOCUOUS:2,SQLITE_VTAB_USES_ALL_SCHEMAS:4,SQLITE_WARNING:28,SQLITE_WARNING_AUTOINDEX:284,SQLITE_WIN32_DATA_DIRECTORY_TYPE:1,SQLITE_WIN32_TEMP_DIRECTORY_TYPE:2,SQLITE_XFER:1},F="SQLITE_ABORT SQLITE_ABORT_ROLLBACK SQLITE_AUTH SQLITE_AUTH_USER SQLITE_BUSY SQLITE_BUSY_RECOVERY SQLITE_BUSY_SNAPSHOT SQLITE_BUSY_TIMEOUT SQLITE_CANTOPEN SQLITE_CANTOPEN_CONVPATH SQLITE_CANTOPEN_DIRTYWAL SQLITE_CANTOPEN_FULLPATH SQLITE_CANTOPEN_ISDIR SQLITE_CANTOPEN_NOTEMPDIR SQLITE_CANTOPEN_SYMLINK SQLITE_CONSTRAINT SQLITE_CONSTRAINT_CHECK SQLITE_CONSTRAINT_COMMITHOOK SQLITE_CONSTRAINT_DATATYPE SQLITE_CONSTRAINT_FOREIGNKEY SQLITE_CONSTRAINT_FUNCTION SQLITE_CONSTRAINT_NOTNULL SQLITE_CONSTRAINT_PINNED SQLITE_CONSTRAINT_PRIMARYKEY SQLITE_CONSTRAINT_ROWID SQLITE_CONSTRAINT_TRIGGER SQLITE_CONSTRAINT_UNIQUE SQLITE_CONSTRAINT_VTAB SQLITE_CORRUPT SQLITE_CORRUPT_INDEX SQLITE_CORRUPT_SEQUENCE SQLITE_CORRUPT_VTAB SQLITE_DONE SQLITE_EMPTY SQLITE_ERROR SQLITE_ERROR_KEY SQLITE_ERROR_MISSING_COLLSEQ SQLITE_ERROR_RESERVESIZE SQLITE_ERROR_RETRY SQLITE_ERROR_SNAPSHOT SQLITE_ERROR_UNABLE SQLITE_FORMAT SQLITE_FULL SQLITE_INTERNAL SQLITE_INTERRUPT SQLITE_IOERR SQLITE_IOERR_ACCESS SQLITE_IOERR_AUTH SQLITE_IOERR_BADKEY SQLITE_IOERR_BEGIN_ATOMIC SQLITE_IOERR_BLOCKED SQLITE_IOERR_CHECKRESERVEDLOCK SQLITE_IOERR_CLOSE SQLITE_IOERR_CODEC SQLITE_IOERR_COMMIT_ATOMIC SQLITE_IOERR_CONVPATH SQLITE_IOERR_CORRUPTFS SQLITE_IOERR_DATA SQLITE_IOERR_DELETE SQLITE_IOERR_DELETE_NOENT SQLITE_IOERR_DIR_CLOSE SQLITE_IOERR_DIR_FSYNC SQLITE_IOERR_FSTAT SQLITE_IOERR_FSYNC SQLITE_IOERR_GETTEMPPATH SQLITE_IOERR_IN_PAGE SQLITE_IOERR_LOCK SQLITE_IOERR_MMAP SQLITE_IOERR_NOMEM SQLITE_IOERR_RDLOCK SQLITE_IOERR_READ SQLITE_IOERR_ROLLBACK_ATOMIC SQLITE_IOERR_SEEK SQLITE_IOERR_SHMLOCK SQLITE_IOERR_SHMMAP SQLITE_IOERR_SHMOPEN SQLITE_IOERR_SHMSIZE SQLITE_IOERR_SHORT_READ SQLITE_IOERR_TRUNCATE SQLITE_IOERR_UNLOCK SQLITE_IOERR_VNODE SQLITE_IOERR_WRITE SQLITE_LOCKED SQLITE_LOCKED_SHAREDCACHE SQLITE_LOCKED_VTAB SQLITE_MISMATCH SQLITE_MISUSE SQLITE_NOLFS SQLITE_NOMEM SQLITE_NOTADB SQLITE_NOTFOUND SQLITE_NOTICE SQLITE_NOTICE_RBU SQLITE_NOTICE_RECOVER_ROLLBACK SQLITE_NOTICE_RECOVER_WAL SQLITE_PERM SQLITE_PROTOCOL SQLITE_RANGE SQLITE_READONLY SQLITE_READONLY_CANTINIT SQLITE_READONLY_CANTLOCK SQLITE_READONLY_DBMOVED SQLITE_READONLY_DIRECTORY SQLITE_READONLY_RECOVERY SQLITE_READONLY_ROLLBACK SQLITE_ROW SQLITE_SCHEMA SQLITE_TOOBIG SQLITE_WARNING SQLITE_WARNING_AUTOINDEX".split(" ");d.onRuntimeInitialized=function(){function n(k,E){ki(k,E instanceof Error?E.message:String(E),-1)}function a(k,E){switch(typeof E){case"boolean":ys(k,E?1:0);break;case"number":Es(k,E);break;case"string":Fs(k,E,ct(E),-1);break;case"object":if(E===null)bi(k);else if(E.length!=null){var v=vt(E.length);D.set(E,v),ws(k,v,E.length,-1),lt(v)}else ki(k,"Wrong API use : tried to return a value of an unknown type ("+E+").",-1);break;default:bi(k)}}function h(k,E){for(var v=[],Z=0;Z<k;Z+=1){var j=ot(E+4*Z,"i32"),ue=Ss(j);if(ue===1||ue===2)j=_s(j);else if(ue===3)ue=mi(j),j=Ks(j),j=ge(j,ue,!0);else if(ue===4){ue=j,j=mi(ue),ue=Ts(ue);for(var ce=new Uint8Array(j),De=0;De<j;De+=1)ce[De]=D[ue+De];j=ce}else j=null;v.push(j)}return v}function s(k,E){this.Xa=k,this.db=E,this.Va=1,this.Hb=[]}function M(k,E){if(this.db=E,this.xb=Kt(k),this.xb===null)throw Error("Unable to allocate memory for the SQL string");this.Cb=this.xb,this.ib=this.Nb=null}function H(k){this.filename="dbfile_"+(4294967295*Math.random()>>>0),k!=null&&Pr(this.filename,k),this.handleError(dt(this.filename,O)),this.db=ot(O,"i32"),fe&&Rs(this.db),this.Eb={},this.eb=new Map}function A(k,E){return k.replace(/[A-Z]/g,function(v){return v.toLowerCase()})+":"+E}function x(k){k.forEach(Nn)}var fe=d.useOldExtensionFunctions!==!1,O=Nt(4),z=d.cwrap,Ie={};F.forEach(function(k){Ie[g[k]]=k});var dt=z("sqlite3_open","number",["string","number"]),kn=z("sqlite3_close_v2","number",["number"]),$t=z("sqlite3_backup_init","number",["number","string","number","string"]),Ct=z("sqlite3_backup_step","number",["number","number"]),pt=z("sqlite3_backup_finish","number",["number"]),Bn=z("sqlite3_exec","number",["number","number","number","number","number"]),w=z("sqlite3_changes","number",["number"]),u=z("sqlite3_sql","string",["number"]),m=z("sqlite3_normalized_sql","string",["number"]),S=z("sqlite3_prepare_v2","number",["number","number","number","number","number"]),_=z("sqlite3_bind_text","number",["number","number","number","number","number"]),I=z("sqlite3_bind_blob","number",["number","number","number","number","number"]),B=z("sqlite3_bind_double","number",["number","number","number"]),Q=z("sqlite3_bind_int","number",["number","number","number"]),he=z("sqlite3_bind_int64","number",["number","number","number"]),gt=typeof z("sqlite3_memory_used","number",[])()=="bigint",st=z("sqlite3_bind_parameter_index","number",["number","string"]),ht=z("sqlite3_step","number",["number"]),$e=z("sqlite3_errmsg","string",["number"]),Le=z("sqlite3_extended_errcode","number",["number"]),ve=z("sqlite3_column_count","number",["number"]),Mn=z("sqlite3_data_count","number",["number"]),ds=z("sqlite3_column_double","number",["number","number"]),ps=z("sqlite3_column_text","number",["number","number"]),gs=z("sqlite3_column_blob","number",["number","number"]),pi=z("sqlite3_column_bytes","number",["number","number"]),ms=z("sqlite3_column_type","number",["number","number"]),bs=z("sqlite3_column_name","string",["number","number"]),ks=z("sqlite3_reset","number",["number"]),Ms=z("sqlite3_clear_bindings","number",["number"]),Hs=z("sqlite3_finalize","number",["number"]),gi=z("sqlite3_create_function_v2","number","number string number number number number number number number".split(" ")),Ss=z("sqlite3_value_type","number",["number"]),mi=z("sqlite3_value_bytes","number",["number"]),Ks=z("sqlite3_value_text","number",["number"]),Ts=z("sqlite3_value_blob","number",["number"]),_s=z("sqlite3_value_double","number",["number"]),Es=z("sqlite3_result_double","",["number","number"]),bi=z("sqlite3_result_null","",["number"]),Fs=z("sqlite3_result_text","",["number","string","number","number"]),ws=z("sqlite3_result_blob","",["number","number","number","number"]),ys=z("sqlite3_result_int","",["number","number"]),ki=z("sqlite3_result_error","",["number","string","number"]),Mi=z("sqlite3_aggregate_context","number",["number","number"]),Rs=z("RegisterExtensionFunctions","number",["number"]),Hi=z("sqlite3_update_hook","number",["number","number","number"]);s.prototype.bind=function(k){if(!this.Xa)throw"Statement closed";return this.reset(),Array.isArray(k)?this.ec(k):k!=null&&typeof k=="object"?this.fc(k):!0},s.prototype.step=function(){if(!this.Xa)throw"Statement closed";this.Va=1;var k=ht(this.Xa);switch(k){case 100:return!0;case 101:return!1;default:throw this.db.handleError(k)}},s.prototype.Wb=function(k){return k==null&&(k=this.Va,this.Va+=1),ds(this.Xa,k)},s.prototype.tc=function(k){if(k==null&&(k=this.Va,this.Va+=1),typeof BigInt!="function")throw Error("BigInt is not supported");return BigInt(this.Xb(k))},s.prototype.Xb=function(k){k==null&&(k=this.Va,this.Va+=1);var E=ps(this.Xa,k);return k=pi(this.Xa,k),ge(E,k,!0)},s.prototype.getBlob=function(k){k==null&&(k=this.Va,this.Va+=1);var E=pi(this.Xa,k);k=gs(this.Xa,k);for(var v=new Uint8Array(E),Z=0;Z<E;Z+=1)v[Z]=D[k+Z];return v},s.prototype.get=function(k,E){E=E||{},k!=null&&this.bind(k)&&this.step(),k=[];for(var v=Mn(this.Xa),Z=0;Z<v;Z+=1)switch(ms(this.Xa,Z)){case 1:var j=E.useBigInt?this.tc(Z):this.Wb(Z);k.push(j);break;case 2:k.push(this.Wb(Z));break;case 3:k.push(this.Xb(Z));break;case 4:k.push(this.getBlob(Z));break;default:k.push(null)}return k},s.prototype.Lb=function(){for(var k=[],E=ve(this.Xa),v=0;v<E;v+=1)k.push(bs(this.Xa,v));return k},s.prototype.Vb=function(k,E){var v=this.get(k,E);return k=this.Lb(),Object.fromEntries(k.map(function(Z,j){return[Z,v[j]]}))},s.prototype.xc=function(){return u(this.Xa)},s.prototype.uc=function(){return m(this.Xa)},s.prototype.run=function(k){return k!=null&&this.bind(k),this.step(),this.reset()},s.prototype.jc=function(k,E){E==null&&(E=this.Va,this.Va+=1);var v=Kt(k);this.Hb.push(v),this.db.handleError(_(this.Xa,E,v,ct(k),0))},s.prototype.dc=function(k,E){E==null&&(E=this.Va,this.Va+=1);var v=vt(k.length);D.set(k,v),this.Hb.push(v),this.db.handleError(I(this.Xa,E,v,k.length,0))},s.prototype.Rb=function(k,E){E==null&&(E=this.Va,this.Va+=1),this.db.handleError((k===(k|0)?Q:B)(this.Xa,E,k))},s.prototype.cc=function(k,E){if(E==null&&(E=this.Va,this.Va+=1),BigInt.asIntN(64,k)!==k)throw new RangeError("BigInt value is out of range for a 64-bit integer: "+k);k=gt?he(this.Xa,E,k):he(this.Xa,E,Number(BigInt.asIntN(32,k)),Number(k>>BigInt(32))),this.db.handleError(k)},s.prototype.hc=function(k){k==null&&(k=this.Va,this.Va+=1),I(this.Xa,k,0,0,0)},s.prototype.Sb=function(k,E){switch(E==null&&(E=this.Va,this.Va+=1),typeof k){case"string":this.jc(k,E);return;case"number":this.Rb(k,E);return;case"bigint":this.cc(k,E);return;case"boolean":this.Rb(k+0,E);return;case"object":if(k===null){this.hc(E);return}if(k.length!=null){this.dc(k,E);return}}throw"Wrong API use : tried to bind a value of an unknown type ("+k+")."},s.prototype.fc=function(k){var E=this;return Object.keys(k).forEach(function(v){var Z=st(E.Xa,v);Z!==0&&E.Sb(k[v],Z)}),!0},s.prototype.ec=function(k){for(var E=0;E<k.length;E+=1)this.Sb(k[E],E+1);return!0},s.prototype.reset=function(){return this.Kb(),Ms(this.Xa)===0&&ks(this.Xa)===0},s.prototype.Kb=function(){for(var k;(k=this.Hb.pop())!==void 0;)lt(k)},s.prototype.mb=function(){this.Kb();var k=Hs(this.Xa)===0;return delete this.db.Eb[this.Xa],this.Xa=0,k},M.prototype.next=function(){if(this.xb===null)return{done:!0};if(this.ib!==null&&(this.ib.mb(),this.ib=null),!this.db.db)throw this.yb(),Error("Database closed");var k=Ot(),E=Nt(4);pn(O),pn(E);try{this.db.handleError(S(this.db.db,this.Cb,-1,O,E)),this.Cb=ot(E,"i32");var v=ot(O,"i32");return v===0?(this.yb(),{done:!0}):(this.ib=new s(v,this.db),this.db.Eb[v]=this.ib,{value:this.ib,done:!1})}catch(Z){throw this.Nb=ge(this.Cb),this.yb(),Z}finally{mn(k)}},M.prototype.yb=function(){lt(this.xb),this.xb=null},M.prototype.return=function(){return this.ib!==null&&(this.ib.mb(),this.ib=null),this.yb(),{done:!0}},M.prototype.vc=function(){return this.Nb!==null?this.Nb:ge(this.Cb)},typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"&&(M.prototype[Symbol.iterator]=function(){return this}),H.prototype.run=function(k,E){if(!this.db)throw"Database closed";if(E){k=this.Ob(k,E);try{k.step()}finally{k.mb()}}else{k=Kt(k);try{this.handleError(Bn(this.db,k,0,0,O))}finally{lt(k)}}return this},H.prototype.exec=function(k,E,v){if(!this.db)throw"Database closed";var Z=Ot(),j=null,ue=null,ce=null;try{ce=ue=Kt(k);var De=Nt(4);for(k=[];ot(ce,"i8")!==0;){pn(O),pn(De),this.handleError(S(this.db,ce,-1,O,De));var Dt=ot(O,"i32");if(ce=ot(De,"i32"),Dt!==0){var Ae=null;for(j=new s(Dt,this),E!=null&&j.bind(E);j.step();)Ae===null&&(Ae={columns:j.Lb(),values:[]},k.push(Ae)),Ae.values.push(j.get(null,v));j.mb()}}return k}catch(Je){throw j&&j.mb(),Je}finally{ue&&lt(ue),mn(Z)}},H.prototype.qc=function(k,E,v,Z,j){typeof E=="function"&&(Z=v,v=E,E=void 0),k=this.Ob(k,E);try{for(;k.step();)v(k.Vb(null,j))}finally{k.mb()}if(typeof Z=="function")return Z()},H.prototype.Ob=function(k,E){k=Kt(k);try{pn(O),this.handleError(S(this.db,k,-1,O,0))}finally{lt(k)}if(k=ot(O,"i32"),k===0)throw"Nothing to prepare";var v=new s(k,this);return E!=null&&v.bind(E),this.Eb[k]=v},H.prototype.Ac=function(k){return new M(k,this)},H.prototype.sc=function(){if(!this.db)throw Error("Database closed");var k=this.filename+"_export";Pr(k,[]);var E=0,v=0;try{var Z=Ge(k).node,j=null,ue=Z.Ta.write;Z.Ta=Object.create(Z.Ta),Z.Ta.write=function(Dt,Ae,Je,qt,xt){return j===null?ue(Dt,Ae,Je,qt,xt):(Z.Ya.set(Ae.subarray(Je,Je+qt),xt),Z.Za=Math.max(Z.Za,xt+qt),qt)};var ce=dt(k,O);if(E=ot(O,"i32"),ce!==0||(v=$t(E,"main",this.db,"main"),v===0))throw Error($e(E));if(ce=Ct(v,0),ce===0){var De=this.exec("PRAGMA main.page_count; PRAGMA main.page_size");j=new Uint8Array(De[0].values[0][0]*De[1].values[0][0]),Z.Ya=j,ce=Ct(v,-1)}if(ce===5||ce===6)throw Error("Unable to export: SQLite is busy or locked. Finish active write transactions before exporting.");if(ce!==101||(ce=pt(v),v=0,ce!==0)||(ce=kn(E),ce!==0))throw Error($e(E));return E=0,j=new Uint8Array(Z.Ya.buffer,Z.Ya.byteOffset,Z.Za),j.length>0&&(j[18]=1,j[19]=1),j}finally{v!==0&&pt(v),E!==0&&kn(E),sn("/"+k)}},H.prototype.close=function(){this.db!==null&&(Object.values(this.Eb).forEach(function(k){k.mb()}),this.eb.forEach(x),this.eb.clear(),this.ob&&(Nn(this.ob),this.ob=void 0),this.handleError(kn(this.db)),sn("/"+this.filename),this.db=null)},H.prototype.handleError=function(k){if(k===0)return null;var E=$e(this.db),v=Le(this.db);throw(v&255)!==(k&255)&&(v=k),k=Error(E),k.code=Ie[v],k.errcode=v,k},H.prototype.wc=function(){return w(this.db)},H.prototype.nc=function(k,E){var v=A(k,E.length);this.eb.has(v)&&(x(this.eb.get(v)),this.eb.delete(v));var Z=gn(function(j,ue,ce){ue=h(ue,ce);try{var De=E.apply(null,ue)}catch(Dt){n(j,Dt);return}a(j,De)},"viii");return this.eb.set(v,[Z]),this.handleError(gi(this.db,k,E.length,1,0,Z,0,0,0)),this},H.prototype.mc=function(k,E){function v(Ae){return ce.has(Ae)||ce.set(Ae,Z()),ce.get(Ae)}var Z=E.init||function(){return null},j=E.finalize||function(Ae){return Ae},ue=E.step;if(!ue)throw"An aggregate function must have a step function in "+k;var ce=new Map;E=A(k,ue.length-1),this.eb.has(E)&&(x(this.eb.get(E)),this.eb.delete(E));var De=gn(function(Ae,Je,qt){var xt=Mi(Ae,1),ga=v(xt);Je=h(Je,qt),ga=[ga].concat(Je);try{ce.set(xt,ue.apply(null,ga))}catch(Ls){ce.delete(xt),n(Ae,Ls)}},"viii"),Dt=gn(function(Ae){var Je=Mi(Ae,1);try{var qt=j(v(Je))}catch(xt){ce.delete(Je),n(Ae,xt);return}a(Ae,qt),ce.delete(Je)},"vi");return this.eb.set(E,[De,Dt]),this.handleError(gi(this.db,k,ue.length-1,1,0,0,De,Dt,0)),this},H.prototype.Hc=function(k){return this.ob&&(Hi(this.db,0,0),Nn(this.ob),this.ob=void 0),k?(this.ob=gn(function(E,v,Z,j,ue){switch(v){case 18:E="insert";break;case 23:E="update";break;case 9:E="delete";break;default:throw"unknown operationCode in updateHook callback: "+v}if(Z=ge(Z),j=ge(j),ue>Number.MAX_SAFE_INTEGER)throw"rowId too big to fit inside a Number";k(E,Z,j,Number(ue))},"viiiij"),Hi(this.db,this.ob,0),this):this},s.prototype.bind=s.prototype.bind,s.prototype.step=s.prototype.step,s.prototype.get=s.prototype.get,s.prototype.getColumnNames=s.prototype.Lb,s.prototype.getAsObject=s.prototype.Vb,s.prototype.getSQL=s.prototype.xc,s.prototype.getNormalizedSQL=s.prototype.uc,s.prototype.run=s.prototype.run,s.prototype.reset=s.prototype.reset,s.prototype.freemem=s.prototype.Kb,s.prototype.free=s.prototype.mb,M.prototype.next=M.prototype.next,M.prototype.getRemainingSQL=M.prototype.vc,H.prototype.run=H.prototype.run,H.prototype.exec=H.prototype.exec,H.prototype.each=H.prototype.qc,H.prototype.prepare=H.prototype.Ob,H.prototype.iterateStatements=H.prototype.Ac,H.prototype.export=H.prototype.sc,H.prototype.close=H.prototype.close,H.prototype.handleError=H.prototype.handleError,H.prototype.getRowsModified=H.prototype.wc,H.prototype.create_function=H.prototype.nc,H.prototype.create_aggregate=H.prototype.mc,H.prototype.updateHook=H.prototype.Hc,d.Database=H,d.constants=Object.freeze(g)};var T="./this.program",R=globalThis.document?.currentScript?.src;y&&(R=self.location.href);var U="",$,N;if(K||y){try{U=new URL(".",R).href}catch{}y&&(N=n=>{var a=new XMLHttpRequest;return a.open("GET",n,!1),a.responseType="arraybuffer",a.send(null),new Uint8Array(a.response)}),$=async n=>{if(n=await fetch(n,{credentials:"same-origin"}),n.ok)return n.arrayBuffer();throw Error(n.status+" : "+n.url)}}var Y=console.log.bind(console),V=console.error.bind(console),J,X=!1,P;function W(){if(!D?.buffer?.resizable){var n=Bt.buffer;D=new Int8Array(n),on=new Int16Array(n),ze=new Uint8Array(n),Te=new Int32Array(n),le=new Uint32Array(n),dn=new Float32Array(n),rr=new Float64Array(n),Ye=new BigInt64Array(n)}}function re(){var n=d.preRun;for(n&&(typeof n=="function"&&(n=[n]),Oe.push(...n)),n=Oe;n.length>0;)n.shift()(d)}function Se(){var n=d.postRun;for(n&&(typeof n=="function"&&(n=[n]),Ce.push(...n)),n=Ce;n.length>0;)n.shift()(d)}function pe(n){throw d.onAbort?.(n),n=`Aborted(${n})`,V(n),X=!0,new WebAssembly.RuntimeError(n+". Build with -sASSERTIONS for more info.")}var kt;async function G(n){if(!J)try{return await $(n)}catch{}if(n==kt&&J)n=new Uint8Array(J);else if(N)n=N(n);else throw"both async and sync fetching of the wasm failed";return n}async function C(n,a){try{var h=await G(n);return await WebAssembly.instantiate(h,a)}catch(s){V(`failed to asynchronously prepare wasm: ${s}`),pe(s)}}async function se(n){var a=kt;if(!J)try{var h=fetch(a,{credentials:"same-origin"});return await WebAssembly.instantiateStreaming(h,n)}catch(s){V(`wasm streaming compile failed: ${s}`),V("falling back to ArrayBuffer instantiation")}return C(a,n)}class _e{name="ExitStatus";constructor(a){this.message=`Program terminated with exit(${a})`,this.status=a}}var D,Ce=[],Oe=[],Et=!0,ze,Hr=new TextDecoder,nn=(n,a,h,s)=>{if(h=a+h,s)return h;for(;n[a]&&!(a>=h);)++a;return a},ge=(n,a,h)=>n?Hr.decode(ze.subarray(n,nn(ze,n,a,h))):"",Sr=(n,a)=>{for(var h=0,s=n.length-1;s>=0;s--){var M=n[s];M==="."?n.splice(s,1):M===".."?(n.splice(s,1),h++):h&&(n.splice(s,1),h--)}if(a)for(;h;h--)n.unshift("..");return n},Zn=n=>{var a=n.charAt(0)==="/",h=n.slice(-1)==="/";return(n=Sr(n.split("/").filter(s=>!!s),!a).join("/"))||a||(n="."),n&&h&&(n+="/"),(a?"/":"")+n},Kr=n=>{var a=/^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/.exec(n).slice(1);return n=a[0],a=a[1],!n&&!a?".":(a&&=a.slice(0,-1),n+a)},En=n=>n&&n.match(/([^\/]+|\/)\/*$/)[1],Ee=(...n)=>{for(var a="",h=!1,s=n.length-1;s>=-1&&!h;s--){if(h=s>=0?n[s]:"/",typeof h!="string")throw new TypeError("Arguments to path.resolve must be strings");if(!h)return"";a=h+"/"+a,h=h.charAt(0)==="/"}return a=Sr(a.split("/").filter(M=>!!M),!h).join("/"),(h?"/":"")+a||"."},ct=n=>{for(var a=0,h=0;h<n.length;++h){var s=n.codePointAt(h);s<=127?a++:s<=2047?a+=2:s<=65535?a+=3:(a+=4,h++)}return a},Xe=(n,a,h,s)=>{if(!(s>0))return 0;var M=h;s=h+s-1;for(var H=0;H<n.length;++H){var A=n.codePointAt(H);if(A<=127){if(h>=s)break;a[h++]=A}else if(A<=2047){if(h+1>=s)break;a[h++]=192|A>>6,a[h++]=128|A&63}else if(A<=65535){if(h+2>=s)break;a[h++]=224|A>>12,a[h++]=128|A>>6&63,a[h++]=128|A&63}else{if(h+3>=s)break;a[h++]=240|A>>18,a[h++]=128|A>>12&63,a[h++]=128|A>>6&63,a[h++]=128|A&63,H++}}return a[h]=0,h-M},Tr=n=>{var a=Array(ct(n)+1);return n=Xe(n,a,0,a.length),a.length=n,a},_r=(n,a)=>{var h=0;return n&&(h|=365),a&&(h|=146),h},q={gb:null,kb(){return q.createNode(null,"/",16895,0)},createNode(n,a,h,s){if((h&61440)===24576||(h&61440)===4096)throw new L(63);return q.gb||(q.gb={dir:{node:{cb:q.Ua.cb,hb:q.Ua.hb,ub:q.Ua.ub,zb:q.Ua.zb,ac:q.Ua.ac,Gb:q.Ua.Gb,Db:q.Ua.Db,Qb:q.Ua.Qb,Fb:q.Ua.Fb},stream:{fb:q.Ta.fb}},file:{node:{cb:q.Ua.cb,hb:q.Ua.hb},stream:{fb:q.Ta.fb,read:q.Ta.read,write:q.Ta.write,Ab:q.Ta.Ab,Bb:q.Ta.Bb}},link:{node:{cb:q.Ua.cb,hb:q.Ua.hb,nb:q.Ua.nb},stream:{}},Tb:{node:{cb:q.Ua.cb,hb:q.Ua.hb},stream:wr}}),h=Rn(n,a,h,s),Be(h.mode)?(h.Ua=q.gb.dir.node,h.Ta=q.gb.dir.stream,h.Ya={}):(h.mode&61440)===32768?(h.Ua=q.gb.file.node,h.Ta=q.gb.file.stream,h.Za=0,h.Ya=q.rc??(q.rc=new Uint8Array(0))):(h.mode&61440)===40960?(h.Ua=q.gb.link.node,h.Ta=q.gb.link.stream):(h.mode&61440)===8192&&(h.Ua=q.gb.Tb.node,h.Ta=q.gb.Tb.stream),h.jb=h.ab=h.$a=Date.now(),n&&(n.Ya[a]=h,n.jb=n.ab=n.$a=h.jb),h},Ua:{cb(n){var a={};return a.oc=(n.mode&61440)===8192?n.id:1,a.zc=n.id,a.mode=n.mode,a.Cc=1,a.uid=0,a.yc=0,a.wb=n.wb,Be(n.mode)?a.size=4096:(n.mode&61440)===32768?a.size=n.Za:(n.mode&61440)===40960?a.size=n.link.length:a.size=0,a.jb=new Date(n.jb),a.ab=new Date(n.ab),a.$a=new Date(n.$a),a.kc=4096,a.lc=Math.ceil(a.size/a.kc),a},hb(n,a){for(var h of["mode","atime","mtime","ctime"])a[h]!=null&&(n[h]=a[h]);a.size!==void 0&&(a=a.size,n.Za!=a&&(h=n.Ya,n.Ya=new Uint8Array(a),n.Ya.set(h.subarray(0,Math.min(a,n.Za))),n.Za=a))},ub(){throw q.Ib||(q.Ib=new L(44),q.Ib.stack="<generic error, no stack>"),q.Ib},zb(n,a,h,s){return q.createNode(n,a,h,s)},ac(n,a,h){try{var s=nt(a,h)}catch{}if(s&&Be(n.mode))for(var M in s.Ya)throw new L(55);delete n.parent.Ya[n.name],a.Ya[h]=n,n.name=h,a.$a=a.ab=n.parent.$a=n.parent.ab=Date.now()},Gb(n,a){delete n.Ya[a],n.$a=n.ab=Date.now()},Db(n,a){var h=nt(n,a),s;for(s in h.Ya)throw new L(55);delete n.Ya[a],n.$a=n.ab=Date.now()},Qb(n){return[".","..",...Object.keys(n.Ya)]},Fb(n,a,h){return n=q.createNode(n,a,41471,0),n.link=h,n},nb(n){if((n.mode&61440)!==40960)throw new L(28);return n.link}},Ta:{read(n,a,h,s,M){return M>=n.node.Za?0:(s=Math.min(n.node.Za-M,s),a.set(n.node.Ya.subarray(M,M+s),h),s)},write(n,a,h,s,M,H){if(a.buffer===D.buffer&&(H=!1),!s)return 0;if(n=n.node,n.ab=n.$a=Date.now(),H)n.Ya=a.subarray(h,h+s),n.Za=s;else if(n.Za||M){H=M+s;var A=n.Ya.length;A>=H||(H=Math.max(H,A*(A<1048576?2:1.125)>>>0),A&&(H=Math.max(H,256)),A=n.Ya.subarray(0,n.Za),n.Ya=new Uint8Array(H),n.Ya.set(A)),n.Ya.set(a.subarray(h,h+s),M),n.Za=Math.max(n.Za,M+s)}else n.Ya=a.slice(h,h+s),n.Za=s;return s},fb(n,a,h){if(h===1?a+=n.position:h===2&&(n.node.mode&61440)===32768&&(a+=n.node.Za),a<0)throw new L(28);return a},Ab(n,a,h,s,M){if((n.node.mode&61440)!==32768)throw new L(43);if(n=n.node.Ya,M&2||n.buffer!==D.buffer){M=!0,s=Math.ceil(a/65536)*65536;var H=On(65536,s);if(H&&ze.fill(0,H,H+s),s=H,!s)throw new L(48);n&&((h>0||h+a<n.length)&&(n=n.subarray?n.subarray(h,h+a):n.slice(h,h+a)),D.set(n,s))}else M=!1,s=n.byteOffset;return{Fc:s,bc:M}},Bb(n,a,h,s){return q.Ta.write(n,a,0,s,h,!1),0}}},Vn=[],Fn=n=>{var a=nn(n,0);return Hr.decode(n.buffer?n.subarray(0,a):new Uint8Array(n.slice(0,a)))},Er=[];function jn(n,a){Er[n]={input:[],output:[],sb:a},An(n,be)}var be={open(n){var a=Er[n.node.wb];if(!a)throw new L(43);n.bb=a,n.seekable=!1},close(n){n.bb.sb.tb(n.bb)},tb(n){n.bb.sb.tb(n.bb)},read(n,a,h,s){if(!n.bb||!n.bb.sb.Yb)throw new L(60);for(var M=0,H=0;H<s;H++){try{var A=n.bb.sb.Yb(n.bb)}catch{throw new L(29)}if(A===void 0&&!M)throw new L(6);if(A==null||(M++,a[h+H]=A,A===10))break}return M&&(n.node.jb=Date.now()),M},write(n,a,h,s){if(!n.bb||!n.bb.sb.Pb)throw new L(60);try{for(var M=0;M<s;M++)n.bb.sb.Pb(n.bb,a[h+M])}catch{throw new L(29)}return s&&(n.node.ab=n.node.$a=Date.now()),M}},$n={Yb(){e:{if(!Vn.length){var n=null;if(globalThis.window?.prompt&&(n=window.prompt("Input: "),n!==null&&(n+=`
`)),!n){n=null;break e}Vn=Tr(n)}n=Vn.shift()}return n},Pb(n,a){a===null||a===10?(Y(Fn(n.output)),n.output=[]):a!=0&&n.output.push(a)},tb(n){n.output?.length>0&&(Y(Fn(n.output)),n.output=[])},Oc(){return{Kc:25856,Mc:5,Jc:191,Lc:35387,Ic:[3,28,127,21,4,0,1,0,17,19,26,0,18,15,23,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},Pc(){return 0},Qc(){return[24,80]}},ke={Pb(n,a){a===null||a===10?(V(Fn(n.output)),n.output=[]):a!=0&&n.output.push(a)},tb(n){n.output?.length>0&&(V(Fn(n.output)),n.output=[])}},qn=()=>n=>(crypto.getRandomValues(n),0),qe=n=>(qe=qn())(n),Ft=null,Yn={},Qe=[],Fr=1,et=[],Jn=!1,wn=!0,tt={},L=class{name="ErrnoError";constructor(n){this.Wa=n}},wt=class{shared={};node=null;get flags(){return this.shared.flags}set flags(n){this.shared.flags=n}get position(){return this.shared.position}set position(n){this.shared.position=n}},yn=class{Ua={};Ta={};qb=null;constructor(n,a,h,s){n||=this,this.parent=n,this.kb=n.kb,this.id=Fr++,this.name=a,this.mode=h,this.wb=s,this.jb=this.ab=this.$a=Date.now()}get read(){return(this.mode&365)===365}set read(n){n?this.mode|=365:this.mode&=-366}get write(){return(this.mode&146)===146}set write(n){n?this.mode|=146:this.mode&=-147}Ec(){}};function Ge(n,a={}){if(!n)throw new L(44);a.Jb??(a.Jb=!0),n.charAt(0)==="/"||(n="//"+n);var h=0;e:for(;h<40;h++){n=n.split("/").filter(x=>!!x);for(var s=Ft,M="/",H=0;H<n.length;H++){var A=H===n.length-1;if(A&&a.parent)break;if(n[H]!==".")if(n[H]==="..")if(M=Kr(M),s===s.parent){n=M+"/"+n.slice(H+1).join("/"),h--;continue e}else s=s.parent;else{M=Zn(M+"/"+n[H]);try{s=nt(s,n[H])}catch(x){if(x?.Wa===44&&A&&a.Dc)return{path:M};throw x}if(!s.qb||A&&!a.Jb||(s=s.qb.root),(s.mode&61440)===40960&&(!A||a.pb)){if(!s.Ua.nb)throw new L(52);s=s.Ua.nb(s),s.charAt(0)==="/"||(s=Kr(M)+"/"+s),n=s+"/"+n.slice(H+1).join("/");continue e}}}return{path:M,node:s}}throw new L(32)}function Zt(n){for(var a;;){if(n===n.parent)return n=n.kb.$b,a?n[n.length-1]!=="/"?`${n}/${a}`:n+a:n;a=a?`${n.name}/${a}`:n.name,n=n.parent}}function rn(n,a){for(var h=0,s=0;s<a.length;s++)h=(h<<5)-h+a.charCodeAt(s)|0;return(n+h>>>0)%et.length}function yt(n){var a=rn(n.parent.id,n.name);if(et[a]===n)et[a]=n.rb;else for(a=et[a];a;){if(a.rb===n){a.rb=n.rb;break}a=a.rb}}function nt(n,a){var h=Be(n.mode)?(h=Rt(n,"x"))?h:n.Ua.ub?0:2:54;if(h)throw new L(h);for(h=et[rn(n.id,a)];h;h=h.rb){var s=h.name;if(h.parent.id===n.id&&s===a)return h}return n.Ua.ub(n,a)}function Rn(n,a,h,s){return n=new yn(n,a,h,s),a=rn(n.parent.id,n.name),n.rb=et[a],et[a]=n}function Be(n){return(n&61440)===16384}function Rt(n,a){return wn?0:a.includes("r")&&!(n.mode&292)||a.includes("w")&&!(n.mode&146)||a.includes("x")&&!(n.mode&73)?2:0}function Xn(n,a){if(!Be(n.mode))return 54;try{return nt(n,a),20}catch{}return Rt(n,"wx")}function Ln(n,a,h){try{var s=nt(n,a)}catch(M){return M.Wa}if(n=Rt(n,"wx"))return n;if(h){if(!Be(s.mode))return 54;if(s===s.parent||Zt(s)==="/")return 10}else if(Be(s.mode))return 31;return 0}function an(n){if(!n)throw new L(63);return n}function Ke(n){if(n=Qe[n],!n)throw new L(8);return n}function Mt(n,a=-1){if(n=Object.assign(new wt,n),a==-1)e:{for(a=0;a<=4096;a++)if(!Qe[a])break e;throw new L(33)}return n.lb=a,Qe[a]=n}function Vt(n,a=-1){return n=Mt(n,a),n.Ta?.Nc?.(n),n}function rt(n,a,h){var s=n?.Ta.hb;n=s?n:a,s??=a.Ua.hb,an(s);try{s(n,h)}catch(M){throw M instanceof RangeError?new L(22):M}}var wr={open(n){n.Ta=Yn[n.node.wb].Ta,n.Ta.open?.(n)},fb(){throw new L(70)}};function An(n,a){Yn[n]={Ta:a}}function er(n,a){var h=a==="/";if(h&&Ft)throw new L(10);if(!h&&a){var s=Ge(a,{Jb:!1});if(a=s.path,s=s.node,s.qb)throw new L(10);if(!Be(s.mode))throw new L(54)}a={type:n,Rc:{},$b:a,Bc:[]},n=n.kb(a),n.kb=a,a.root=n,h?Ft=n:s&&(s.qb=a,s.kb&&s.kb.Bc.push(a))}function ln(n,a,h){var s=Ge(n,{parent:!0}).node;if(n=En(n),!n)throw new L(28);if(n==="."||n==="..")throw new L(20);var M=Xn(s,n);if(M)throw new L(M);if(!s.Ua.zb)throw new L(63);return s.Ua.zb(s,n,a,h)}function yr(n,a=438){return ln(n,a&4095|32768,0)}function Ue(n,a=511){return ln(n,a&1023|16384,0)}function Lt(n,a,h){typeof h>"u"&&(h=a,a=438),ln(n,a|8192,h)}function We(n,a){if(!Ee(n))throw new L(44);var h=Ge(a,{parent:!0}).node;if(!h)throw new L(44);a=En(a);var s=Xn(h,a);if(s)throw new L(s);if(!h.Ua.Fb)throw new L(63);h.Ua.Fb(h,a,n)}function At(n){var a=Ge(n,{parent:!0}).node;n=En(n);var h=nt(a,n),s=Ln(a,n,!0);if(s)throw new L(s);if(!a.Ua.Db)throw new L(63);if(h.qb)throw new L(10);a.Ua.Db(a,n),yt(h)}function sn(n){var a=Ge(n,{parent:!0}).node;if(!a)throw new L(44);n=En(n);var h=nt(a,n),s=Ln(a,n,!1);if(s)throw new L(s);if(!a.Ua.Gb)throw new L(63);if(h.qb)throw new L(10);a.Ua.Gb(a,n),yt(h)}function hn(n,a=!1){return n=Ge(n,{pb:!a}).node,an(n.Ua.cb)(n)}function Rr(n,a,h){rt(n,a,{mode:h&4095|a.mode&-4096,$a:Date.now(),Ub:!1})}function Pn(n,a){n=typeof n=="string"?Ge(n,{pb:!0}).node:n,Rr(null,n,a)}function In(n,a,h){if(Be(a.mode))throw new L(31);if((a.mode&61440)!==32768)throw new L(28);var s=Rt(a,"w");if(s)throw new L(s);rt(n,a,{size:h,timestamp:Date.now()})}function fa(n,a,h,s=!1){n=Ge(n,{pb:!s}),rt(null,n.node,{jb:a,ab:h,Ub:s})}function Pt(n,a,h=438){if(n==="")throw new L(44);if(typeof a=="string"){var s={r:0,"r+":2,w:577,"w+":578,a:1089,"a+":1090}[a];if(typeof s>"u")throw Error(`Unknown file open mode: ${a}`);a=s}if(h=a&64?h&4095|32768:0,typeof n=="object")s=n;else{var M=n.endsWith("/");n=Ge(n,{pb:!(a&131072),Dc:!0}),s=n.node,n=n.path}var H=!1;if(a&64)if(s){if(a&128)throw new L(20)}else{if(M)throw new L(31);s=ln(n,h|511,0),H=!0}if(!s)throw new L(44);if((s.mode&61440)===8192&&(a&=-513),a&65536&&!Be(s.mode))throw new L(54);if(!H&&(s?(s.mode&61440)===40960?M=32:(M=["r","w","rw"][a&3],a&512&&(M+="w"),M=Be(s.mode)&&(M!=="r"||a&576)?31:Rt(s,M)):M=44,M))throw new L(M);return a&512&&!H&&(M=s,M=typeof M=="string"?Ge(M,{pb:!0}).node:M,In(null,M,0)),a&=-131713,M=Mt({node:s,path:Zt(s),flags:a,seekable:!0,position:0,Ta:s.Ta,Gc:[],error:!1}),M.Ta.open&&M.Ta.open(M),H&&Pn(s,h&511),!d.logReadFiles||a&1||n in tt||(tt[n]=1,V(`read file: ${n}`)),M}function Lr(n){if(n.lb===null)throw new L(8);n.Mb&&(n.Mb=null),n.node?.Ec();try{n.Ta.close&&n.Ta.close(n)}catch(a){throw a}finally{Qe[n.lb]=null}n.lb=null}function Ar(n,a,h){if(n.lb===null)throw new L(8);if(!n.seekable||!n.Ta.fb)throw new L(70);if(h!=0&&h!=1&&h!=2)throw new L(28);n.position=n.Ta.fb(n,a,h),n.Gc=[]}function Ht(n,a,h,s,M){if(s<0||M<0)throw new L(28);if(n.lb===null)throw new L(8);if((n.flags&2097155)===0)throw new L(8);if(Be(n.node.mode))throw new L(31);if(!n.Ta.write)throw new L(28);n.seekable&&n.flags&1024&&Ar(n,0,2);var H=typeof M<"u";if(!H)M=n.position;else if(!n.seekable)throw new L(70);return a=n.Ta.write(n,a,h,s,M,void 0),H||(n.position+=a),a}function da(){var n,a,h;Jn=!0,n??=d.stdin,a??=d.stdout,h??=d.stderr,n?ae("stdin",n):We("/dev/tty","/dev/stdin"),a?ae("stdout",null,a):We("/dev/tty","/dev/stdout"),h?ae("stderr",null,h):We("/dev/tty1","/dev/stderr"),Pt("/dev/stdin",0),Pt("/dev/stdout",1),Pt("/dev/stderr",1)}function Pr(n,a){var h="/",s=n;h&&(h=typeof h=="string"?h:Zt(h),s=n?Zn(h+"/"+n):h),n=_r(!0,!0),s=yr(s,n),a&&(typeof a=="string"&&(a=Tr(a)),a.subarray||(a=new Uint8Array(a)),Pn(s,n|146),h=Pt(s,577),Ht(h,a,0,a.length,0),Lr(h),Pn(s,n))}function ae(n,a,h){n=Zn("/dev/"+n);var s=_r(!!a,!!h);ae.Zb??(ae.Zb=64);var M=ae.Zb++<<8|0;An(M,{open(H){H.seekable=!1},close(){h?.buffer?.length&&h(10)},read(H,A,x,fe){for(var O=0,z=0;z<fe;z++){try{var Ie=a()}catch{throw new L(29)}if(Ie===void 0&&!O)throw new L(6);if(Ie==null)break;O++,A[x+z]=Ie}return O&&(H.node.jb=Date.now()),O},write(H,A,x,fe){for(var O=0;O<fe;O++)try{h(A[x+O])}catch{throw new L(29)}return fe&&(H.node.ab=H.node.$a=Date.now()),O}}),Lt(n,s,M)}var ie={},Te,Ye,le;function at(n,a,h=!1){if(a.charAt(0)==="/")return a;if(n=n===-100?"/":Ke(n).path,a.length==0){if(!h)throw new L(44);return n}return n+"/"+a}function un(n,a){le[n>>2]=a.oc,le[n+4>>2]=a.mode,le[n+8>>2]=a.Cc,le[n+12>>2]=a.uid,le[n+16>>2]=a.yc,le[n+20>>2]=a.wb,Ye[n+24>>3]=BigInt(a.size),Te[n+32>>2]=4096,Te[n+36>>2]=a.lc;var h=a.jb.getTime(),s=a.ab.getTime(),M=a.$a.getTime();return Ye[n+40>>3]=BigInt(Math.floor(h/1e3)),le[n+48>>2]=h%1e3*1e3*1e3,Ye[n+56>>3]=BigInt(Math.floor(s/1e3)),le[n+64>>2]=s%1e3*1e3*1e3,Ye[n+72>>3]=BigInt(Math.floor(M/1e3)),le[n+80>>2]=M%1e3*1e3*1e3,Ye[n+88>>3]=BigInt(a.zc),0}var cn=void 0,on,zn=()=>{var n=Te[+cn>>2];return cn+=4,n},tr=0,pa=[0,31,60,91,121,152,182,213,244,274,305,335],St=[0,31,59,90,120,151,181,212,243,273,304,334],nr=n=>{if(!(n instanceof _e||n=="unwind"))throw n},Ir=n=>{throw P=n,Et||tr>0||(d.onExit?.(n),X=!0),new _e(n)},it={},fn={},Gn=()=>{if(!It){var n={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:(globalThis.navigator?.language??"C").replace("-","_")+".UTF-8",_:T},a;for(a in fn)fn[a]===void 0?delete n[a]:n[a]=fn[a];var h=[];for(a in n)h.push(`${a}=${n[a]}`);It=h}return It},It,dn,rr;function pn(n){var a="i32";switch(a.endsWith("*")&&(a="*"),a){case"i1":D[n]=0;break;case"i8":D[n]=0;break;case"i16":on[n>>1]=0;break;case"i32":Te[n>>2]=0;break;case"i64":Ye[n>>3]=BigInt(0);break;case"float":dn[n>>2]=0;break;case"double":rr[n>>3]=0;break;case"*":le[n>>2]=0;break;default:pe(`invalid type for setValue: ${a}`)}}function ot(n,a="i8"){switch(a.endsWith("*")&&(a="*"),a){case"i1":return D[n];case"i8":return D[n];case"i16":return on[n>>1];case"i32":return Te[n>>2];case"i64":return Ye[n>>3];case"float":return dn[n>>2];case"double":return rr[n>>3];case"*":return le[n>>2];default:pe(`invalid type for getValue: ${a}`)}}var zr=(n,a,h,s)=>{var M={string:O=>{var z=0;if(O!=null&&O!==0){z=ct(O)+1;var Ie=Nt(z);Xe(O,ze,Ie,z),z=Ie}return z},array:O=>{var z=Nt(O.length);return D.set(O,z),z}};n=d["_"+n];var H=[],A=0;if(s)for(var x=0;x<s.length;x++){var fe=M[h[x]];fe?(A||=Ot(),H[x]=fe(s[x])):H[x]=s[x]}return h=n(...H),h=(function(O){return A&&mn(A),a==="string"?ge(O):a==="boolean"?!!O:O})(h)},Kt=n=>{var a=ct(n)+1,h=vt(a);return h&&Xe(n,ze,h,a),h},vn=[],zt,Nn=n=>{zt.delete(ft.get(n)),ft.set(n,null),vn.push(n)},Gr=n=>{var a=n.length;return[a%128|128,a>>7,...n]},vr={i:127,p:127,j:126,f:125,d:124,e:111},ar=n=>Gr(Array.from(n,a=>vr[a])),gn=(n,a)=>{if(!zt){zt=new WeakMap;var h=ft.length;if(zt)for(var s=0;s<0+h;s++){var M=ft.get(s);M&&zt.set(M,s)}}if(h=zt.get(n)||0)return h;h=vn.length?vn.pop():ft.grow(1);try{ft.set(h,n)}catch(H){if(!(H instanceof TypeError))throw H;a=Uint8Array.of(0,97,115,109,1,0,0,0,1,...Gr([1,96,...ar(a.slice(1)),...ar(a[0]==="v"?"":a[0])]),2,7,1,1,101,1,102,0,0,7,5,1,1,102,0,0),a=new WebAssembly.Module(a),a=new WebAssembly.Instance(a,{e:{f:n}}).exports.f,ft.set(h,a)}return zt.set(n,h),h};et.length=4096,er(q,"/"),Ue("/tmp"),Ue("/home"),Ue("/home/web_user"),(function(){Ue("/dev"),An(259,{read:()=>0,write:(s,M,H,A)=>A,fb:()=>0}),Lt("/dev/null",259),jn(1280,$n),jn(1536,ke),Lt("/dev/tty",1280),Lt("/dev/tty1",1536);var n=new Uint8Array(1024),a=0,h=()=>(a||(qe(n),a=n.byteLength),n[--a]);ae("random",h),ae("urandom",h),Ue("/dev/shm"),Ue("/dev/shm/tmp")})(),(function(){Ue("/proc");var n=Ue("/proc/self");Ue("/proc/self/fd"),er({kb(){var a=Rn(n,"fd",16895,73);return a.Ta={fb:q.Ta.fb},a.Ua={ub(h,s){h=+s;var M=Ke(h);return h={parent:null,kb:{$b:"fake"},Ua:{nb:()=>M.path},id:h+1},h.parent=h},Qb(){return Array.from(Qe.entries()).filter(([,h])=>h).map(([h])=>h.toString())}},a}},"/proc/self/fd")})(),d.noExitRuntime&&(Et=d.noExitRuntime),d.print&&(Y=d.print),d.printErr&&(V=d.printErr),d.wasmBinary&&(J=d.wasmBinary),d.thisProgram&&(T=d.thisProgram);var Gt=d.preInit;if(Gt)for(typeof Gt=="function"&&(d.preInit=Gt=[Gt]);Gt.length>0;)Gt.shift()();d.stackSave=()=>Ot(),d.stackRestore=n=>mn(n),d.stackAlloc=n=>Nt(n),d.cwrap=(n,a,h,s)=>{var M=!h||h.every(H=>H==="number"||H==="boolean");return a!=="string"&&M&&!s?d["_"+n]:(...H)=>zr(n,a,h,H)},d.addFunction=gn,d.removeFunction=Nn,d.UTF8ToString=ge,d.lengthBytesUTF8=ct,d.stringToNewUTF8=Kt,d.writeArrayToMemory=(n,a)=>{D.set(n,a)};var vt,lt,On,Nr,mn,Nt,Ot,Bt,ft,jt={a:(n,a,h,s)=>pe(`Assertion failed: ${ge(n)}, at: `+[a?ge(a):"unknown filename",h,s?ge(s):"unknown function"]),i:function(n,a){try{return n=ge(n),Pn(n,a),0}catch(h){if(typeof ie>"u"||h.name!=="ErrnoError")throw h;return-h.Wa}},D:function(n,a,h){try{if(a=ge(a),a=at(n,a),h&-8)return-28;var s=Ge(a,{pb:!0}).node;return s?(n="",h&4&&(n+="r"),h&2&&(n+="w"),h&1&&(n+="x"),n&&Rt(s,n)?-2:0):-44}catch(M){if(typeof ie>"u"||M.name!=="ErrnoError")throw M;return-M.Wa}},j:function(n,a){try{var h=Ke(n);return Rr(h,h.node,a),0}catch(s){if(typeof ie>"u"||s.name!=="ErrnoError")throw s;return-s.Wa}},h:function(n){try{var a=Ke(n);return rt(a,a.node,{timestamp:Date.now(),Ub:!1}),0}catch(h){if(typeof ie>"u"||h.name!=="ErrnoError")throw h;return-h.Wa}},b:function(n,a,h){cn=h;try{var s=Ke(n);switch(a){case 0:var M=zn();if(M<0)break;for(;Qe[M];)M++;return Vt(s,M).lb;case 1:case 2:return 0;case 3:return s.flags;case 4:return M=zn(),s.flags=s.flags&-289793|M&289792,0;case 12:return M=zn(),on[M+0>>1]=2,0;case 13:case 14:return 0}return-28}catch(H){if(typeof ie>"u"||H.name!=="ErrnoError")throw H;return-H.Wa}},g:function(n,a){try{var h=Ke(n),s=h.node,M=h.Ta.cb;n=M?h:s,M??=s.Ua.cb,an(M);var H=M(n);return un(a,H)}catch(A){if(typeof ie>"u"||A.name!=="ErrnoError")throw A;return-A.Wa}},J:function(n,a){a=a<-9007199254740992||a>9007199254740992?NaN:Number(a);try{if(isNaN(a))return-22;var h=Ke(n);if(a<0||(h.flags&2097155)===0)throw new L(28);return In(h,h.node,a),0}catch(s){if(typeof ie>"u"||s.name!=="ErrnoError")throw s;return-s.Wa}},I:function(n,a){try{if(!a)return-28;var h=ct("/")+1;return a<h?-68:(Xe("/",ze,n,a),h)}catch(s){if(typeof ie>"u"||s.name!=="ErrnoError")throw s;return-s.Wa}},F:()=>0,M:function(n,a){try{return n=ge(n),un(a,hn(n,!0))}catch(h){if(typeof ie>"u"||h.name!=="ErrnoError")throw h;return-h.Wa}},C:function(n,a,h){try{return a=ge(a),a=at(n,a),Ue(a,h&-19),0}catch(s){if(typeof ie>"u"||s.name!=="ErrnoError")throw s;return-s.Wa}},L:function(n,a,h,s){try{a=ge(a);var M=s&256;return a=at(n,a,s&4096),un(h,M?hn(a,!0):hn(a))}catch(H){if(typeof ie>"u"||H.name!=="ErrnoError")throw H;return-H.Wa}},x:function(n,a,h,s){cn=s;try{a=ge(a),a=at(n,a);var M=s?zn():0;return h&64&&(M&=-19),Pt(a,h,M).lb}catch(H){if(typeof ie>"u"||H.name!=="ErrnoError")throw H;return-H.Wa}},s:function(n,a,h,s){try{if(a=ge(a),a=at(n,a),s<=0)return-28;var M=Ge(a).node;if(!M)throw new L(44);if(!M.Ua.nb)throw new L(28);var H=M.Ua.nb(M),A=Math.min(s,ct(H)),x=D[h+A];return Xe(H,ze,h,s+1),D[h+A]=x,A}catch(fe){if(typeof ie>"u"||fe.name!=="ErrnoError")throw fe;return-fe.Wa}},r:function(n){try{return n=ge(n),At(n),0}catch(a){if(typeof ie>"u"||a.name!=="ErrnoError")throw a;return-a.Wa}},N:function(n,a){try{return n=ge(n),un(a,hn(n))}catch(h){if(typeof ie>"u"||h.name!=="ErrnoError")throw h;return-h.Wa}},o:function(n,a,h){try{if(a=ge(a),a=at(n,a),h)if(h===512)At(a);else return-28;else sn(a);return 0}catch(s){if(typeof ie>"u"||s.name!=="ErrnoError")throw s;return-s.Wa}},n:function(n,a,h,s){try{s&=256,a=ge(a),a=at(n,a,!0);var M=Date.now();if(h){let x=function(fe){var O=Te[fe+8>>2];return O==1073741823?M:O==1073741822?null:(le[fe>>2]+Te[fe+4>>2]*4294967296)*1e3+Math.floor(O/1e6)};var H=x(h),A=x(h+16)}else A=H=M;return(A??H)!==null&&fa(a,H,A,s),0}catch(x){if(typeof ie>"u"||x.name!=="ErrnoError")throw x;return-x.Wa}},w:()=>pe(""),v:()=>{Et=!1,tr=0},A:function(n,a){if(n=n<-9007199254740992||n>9007199254740992?NaN:Number(n),n=new Date(n*1e3),isNaN(n.getTime()))return 1;Te[a>>2]=n.getSeconds(),Te[a+4>>2]=n.getMinutes(),Te[a+8>>2]=n.getHours(),Te[a+12>>2]=n.getDate(),Te[a+16>>2]=n.getMonth(),Te[a+20>>2]=n.getFullYear()-1900,Te[a+24>>2]=n.getDay();var h=n.getFullYear();Te[a+28>>2]=(h%4!==0||h%100===0&&h%400!==0?St:pa)[n.getMonth()]+n.getDate()-1|0,Te[a+36>>2]=-(n.getTimezoneOffset()*60),h=new Date(n.getFullYear(),6,1).getTimezoneOffset();var s=new Date(n.getFullYear(),0,1).getTimezoneOffset();return Te[a+32>>2]=(h!=s&&n.getTimezoneOffset()==Math.min(s,h))|0,0},y:function(n,a,h,s,M,H,A){M=M<-9007199254740992||M>9007199254740992?NaN:Number(M);try{var x=Ke(s);if(a&2&&!(h&2)&&(x.flags&2097155)!==2)throw new L(2);if((x.flags&2097155)===1)throw new L(2);if(!x.Ta.Ab)throw new L(43);if(!n)throw new L(28);var fe=x.Ta.Ab(x,n,M,a,h),O=fe.Fc;return Te[H>>2]=fe.bc,le[A>>2]=O,0}catch(z){if(typeof ie>"u"||z.name!=="ErrnoError")throw z;return-z.Wa}},z:function(n,a,h,s,M,H){H=H<-9007199254740992||H>9007199254740992?NaN:Number(H);try{var A=Ke(M);if(h&2){if((A.node.mode&61440)!==32768)throw new L(43);s&2||A.Ta.Bb&&A.Ta.Bb(A,ze.subarray(n,n+a),H,a,s)}}catch(x){if(typeof ie>"u"||x.name!=="ErrnoError")throw x;return-x.Wa}},k:(n,a)=>{if(it[n]&&(clearTimeout(it[n].id),delete it[n]),!a)return 0;var h=setTimeout(()=>{delete it[n];var s=[n,performance.now()],M=Nr;if(!X)try{M(...s)}catch(H){nr(H)}finally{if(!(Et||tr>0))try{P=s=P,Ir(s)}catch(H){nr(H)}}},a);return it[n]={id:h,Sc:a},0},B:(n,a,h,s)=>{var M=new Date().getFullYear(),H=new Date(M,0,1).getTimezoneOffset();M=new Date(M,6,1).getTimezoneOffset(),le[n>>2]=Math.max(H,M)*60,Te[a>>2]=+(H!=M),a=A=>{var x=Math.abs(A);return`UTC${A>=0?"-":"+"}${String(Math.floor(x/60)).padStart(2,"0")}${String(x%60).padStart(2,"0")}`},n=a(H),a=a(M),M<H?(Xe(n,ze,h,17),Xe(a,ze,s,17)):(Xe(n,ze,s,17),Xe(a,ze,h,17))},d:()=>Date.now(),p:()=>2147483648,c:()=>performance.now(),l:n=>{var a=ze.length;if(n>>>=0,n>2147483648)return!1;for(var h=1;h<=4;h*=2){var s=a*(1+.2/h);s=Math.min(s,n+100663296);e:{s=(Math.min(2147483648,Math.ceil(Math.max(n,s)/65536)*65536)-Bt.buffer.byteLength+65535)/65536|0;try{Bt.grow(s),W();var M=1;break e}catch{}M=void 0}if(M)return!0}return!1},G:(n,a)=>{var h=0,s=0,M;for(M of Gn()){var H=a+h;le[n+s>>2]=H,h+=Xe(M,ze,H,1/0)+1,s+=4}return 0},H:(n,a)=>{var h=Gn();le[n>>2]=h.length,n=0;for(var s of h)n+=ct(s)+1;return le[a>>2]=n,0},e:function(n){try{var a=Ke(n);return Lr(a),0}catch(h){if(typeof ie>"u"||h.name!=="ErrnoError")throw h;return h.Wa}},m:function(n,a){try{var h=Ke(n);return D[a]=h.bb?2:Be(h.mode)?3:(h.mode&61440)===40960?7:4,on[a+2>>1]=0,Ye[a+8>>3]=BigInt(0),Ye[a+16>>3]=BigInt(0),0}catch(s){if(typeof ie>"u"||s.name!=="ErrnoError")throw s;return s.Wa}},t:function(n,a,h,s){try{e:{var M=Ke(n);n=a;for(var H,A=a=0;A<h;A++){var x=le[n>>2],fe=le[n+4>>2];n+=8;try{var O=M,z=x,Ie=fe,dt=H,kn=D;if(Ie<0||dt<0)throw new L(28);if(O.lb===null)throw new L(8);if((O.flags&2097155)===1)throw new L(8);if(Be(O.node.mode))throw new L(31);if(!O.Ta.read)throw new L(28);var $t=typeof dt<"u";if(!$t)dt=O.position;else if(!O.seekable)throw new L(70);var Ct=O.Ta.read(O,kn,z,Ie,dt);$t||(O.position+=Ct);var pt=Ct}catch(w){if(a>0&&w instanceof L&&(w.Wa==6||w.Wa==6))break;throw w}if(pt<0){var Bn=-1;break e}if(a+=pt,pt<fe)break;typeof H<"u"&&(H+=pt)}Bn=a}return le[s>>2]=Bn,0}catch(w){if(typeof ie>"u"||w.name!=="ErrnoError")throw w;return w.Wa}},E:function(n,a,h,s){a=a<-9007199254740992||a>9007199254740992?NaN:Number(a);try{if(isNaN(a))return 22;var M=Ke(n);return Ar(M,a,h),Ye[s>>3]=BigInt(M.position),M.Mb&&!a&&h===0&&(M.Mb=null),0}catch(H){if(typeof ie>"u"||H.name!=="ErrnoError")throw H;return H.Wa}},K:function(n){try{var a=Ke(n);return a.Ta?.tb?.(a)}catch(h){if(typeof ie>"u"||h.name!=="ErrnoError")throw h;return h.Wa}},q:function(n,a,h,s){try{var M=Ke(n);if(n=a,h==1)var H=Ht(M,D,le[n>>2],le[n+4>>2]);else{for(var A=a=0,x=n;A<h;A++,x+=8)a+=le[x+4>>2];var fe=new Uint8Array(a);for(A=x=0;A<h;A++,n+=8){var O=le[n>>2],z=le[n+4>>2];fe.set(ze.subarray(O,O+z),x),x+=z}H=Ht(M,fe,0,a)}return le[s>>2]=H,0}catch(Ie){if(typeof ie>"u"||Ie.name!=="ErrnoError")throw Ie;return Ie.Wa}},u:Ir,f:function(n){console.warn("sql.js: legacy function "+ge(n)+"() is deprecated and will be disabled by default in the next major version. Initialize with useOldExtensionFunctions: false to use native SQLite functions. See https://github.com/sql-js/sql.js/pull/647")}};async function bn(){re();var n=d.setStatus;n&&(n("Running..."),await new Promise(a=>setTimeout(a,1)),setTimeout(n,1,"")),X||(d.noFSInit||Jn||da(),je.P(),wn=!1,d.onRuntimeInitialized?.(),Se())}var je;return(async function(){function n(s){return s=je=s.exports,d._sqlite3_memory_used=s.R,d._sqlite3_free=s.S,d._sqlite3_value_text=s.T,d._sqlite3_prepare_v2=s.U,d._sqlite3_step=s.V,d._sqlite3_reset=s.W,d._sqlite3_exec=s.X,d._sqlite3_finalize=s.Y,d._sqlite3_column_name=s.Z,d._sqlite3_column_text=s._,d._sqlite3_column_type=s.$,d._sqlite3_errmsg=s.aa,d._sqlite3_backup_init=s.ba,d._sqlite3_backup_step=s.ca,d._sqlite3_backup_finish=s.da,d._sqlite3_clear_bindings=s.ea,d._sqlite3_value_blob=s.fa,d._sqlite3_value_bytes=s.ga,d._sqlite3_value_double=s.ha,d._sqlite3_value_int=s.ia,d._sqlite3_value_type=s.ja,d._sqlite3_result_blob=s.ka,d._sqlite3_result_double=s.la,d._sqlite3_result_error=s.ma,d._sqlite3_result_int=s.na,d._sqlite3_result_int64=s.oa,d._sqlite3_result_null=s.pa,d._sqlite3_result_text=s.qa,d._sqlite3_aggregate_context=s.ra,d._sqlite3_column_count=s.sa,d._sqlite3_data_count=s.ta,d._sqlite3_column_blob=s.ua,d._sqlite3_column_bytes=s.va,d._sqlite3_column_double=s.wa,d._sqlite3_bind_blob=s.xa,d._sqlite3_bind_double=s.ya,d._sqlite3_bind_int=s.za,d._sqlite3_bind_int64=s.Aa,d._sqlite3_bind_text=s.Ba,d._sqlite3_bind_parameter_index=s.Ca,d._sqlite3_sql=s.Da,d._sqlite3_normalized_sql=s.Ea,d._sqlite3_changes=s.Fa,d._sqlite3_close_v2=s.Ga,d._sqlite3_create_function_v2=s.Ha,d._sqlite3_update_hook=s.Ia,d._sqlite3_extended_errcode=s.Ja,d._sqlite3_open=s.Ka,vt=d._malloc=s.La,lt=d._free=s.Ma,d._RegisterExtensionFunctions=s.Na,On=s.Oa,Nr=s.Pa,mn=s.Qa,Nt=s.Ra,Ot=s.Sa,Bt=s.O,ft=s.Q,W(),je}var a={a:jt},h=d.instantiateWasm;return h?new Promise(s=>{h(a,M=>s(n(M)))}):(kt??=d.locateFile?d.locateFile("sql-wasm-browser.wasm",U):U+"sql-wasm-browser.wasm",(function(s){return n(s.instance)})(await se(a)))})().then(()=>bn()),b}),r)};t.exports=l,t.exports.default=l})(ka)),ka.exports}var _h=Th();const Eh=Kh(_h),Fh=""+new URL("sql-wasm-browser-Bu87Kycj.wasm",import.meta.url).href,ri=Sh.split(`
`).map(t=>{const[e,r,l]=t.split("	");return{icon:e,name:r,group:l,search:t.toLowerCase()}}),Oa={"":"Kein Icon","✓":"Haken","×":"Kreuz","●":"Punkt","♥":"Herz","☀️":"Sonne","📖":"Lesen","💡":"Idee","⭐":"Goldstern","🌱":"Pflanze","✏️":"Stift","🎨":"Palette","✅":"Häkchen","❌":"X","❤️":"Rotes Herz","★":"Stern","☀":"Sonne (Text)","☾":"Mond","◆":"Raute","▲":"Dreieck","⚑":"Fahne"},gr={...Object.fromEntries(ri.map(t=>[t.icon,t.name])),...Oa};function wh(t,e){return e?.trim()?t.kind==="text"||e==="yes"?t.yes:t.no:t.kind==="choice"&&!t.archived?t.empty_icon:""}const yh=[["Gedanken","text","",""],["Tageshighlight","text","",""],["Draußen gewesen?","choice","☀️",""],["Gelesen?","choice","📖",""],["Etwas Neues gelernt?","choice","💡",""],["Zeit für mich genommen?","choice","♥",""]],Ba=[`CREATE TABLE entries(day TEXT PRIMARY KEY, body TEXT NOT NULL) STRICT;
   CREATE TABLE fields(id INTEGER PRIMARY KEY, name TEXT NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 100),
     kind TEXT NOT NULL CHECK(kind IN ('text','choice')), position INTEGER NOT NULL,
     yes TEXT NOT NULL, no TEXT NOT NULL, archived INTEGER NOT NULL DEFAULT 0 CHECK(archived IN (0,1))) STRICT;
   CREATE TABLE answers(day TEXT NOT NULL, field INTEGER NOT NULL REFERENCES fields(id),
     value TEXT NOT NULL, PRIMARY KEY(day,field)) STRICT;
   CREATE TABLE notes(id INTEGER PRIMARY KEY, title TEXT NOT NULL UNIQUE COLLATE NOCASE
     CHECK(length(trim(title)) BETWEEN 1 AND 160), body TEXT NOT NULL) STRICT;`,"ALTER TABLE notes ADD COLUMN folder TEXT NOT NULL DEFAULT '';","ALTER TABLE fields ADD COLUMN empty_icon TEXT NOT NULL DEFAULT '';"];function Ma(t,e,r=Ba.length){for(let l=e;l<r;l++)t.run("BEGIN;"+Ba[l]+"PRAGMA user_version = "+(l+1)+"; COMMIT;")}function Ul(t){t.run("PRAGMA trusted_schema=OFF; PRAGMA foreign_keys=ON; PRAGMA secure_delete=ON; PRAGMA max_page_count=8191;")}function or(t,e){return t.exec(e)[0]?.values[0][0]}function Bi(t){return JSON.stringify(t.exec("SELECT type,name,sql FROM sqlite_schema ORDER BY name"))}async function Ca(t){const e=await Eh({locateFile:()=>Fh}),r=new e.Database(t);try{if(Ul(r),t){const i=Number(or(r,"PRAGMA user_version"));if(!Number.isInteger(i)||i<1||i>Ba.length||or(r,"PRAGMA page_size")!==4096||Number(or(r,"PRAGMA page_count"))*4096!==t.length)throw Error();const c=new e.Database;try{if(Ma(c,0,i),Bi(c)!==Bi(r))throw Error()}finally{c.close()}if(or(r,"PRAGMA integrity_check")!=="ok"||r.exec("PRAGMA foreign_key_check").length||r.exec("SELECT 1 FROM answers JOIN fields ON field=id WHERE kind='choice' AND value NOT IN ('yes','no') LIMIT 1").length)throw Error();Ma(r,i)}else r.run("PRAGMA page_size=4096"),Ma(r,0),yh.forEach(([i,c,f,b],p)=>r.run("INSERT INTO fields(name,kind,position,yes,no) VALUES (?,?,?,?,?)",[i,c,p,f,b]));const l=new Rh(r);if(l.fields().some(i=>!Object.hasOwn(gr,i.yes)||!Object.hasOwn(gr,i.no)||!Object.hasOwn(gr,i.empty_icon)))throw Error();return l}catch{throw r.close(),Error("SQLite-Struktur beschädigt oder Version nicht unterstützt.")}}class Rh{db;changed=()=>{};rejected=e=>{};constructor(e){this.db=e}close(){this.changed=()=>{},this.db.close()}snapshot(){const e=this.db.export();return Ul(this.db),e}read(e,r=[]){const l=this.db.prepare(e,r),i=[];try{for(;l.step();)i.push(l.getAsObject())}finally{l.free()}return i}write(e,r){try{this.db.run(e,r)}catch{return this.rejected("Änderung nicht übernommen. Eingabe und Speicherplatz prüfen (max. 32 MiB)."),!1}return this.changed(),!0}fields(){return this.read("SELECT * FROM fields ORDER BY position,id")}saveField(e,r){const{name:l,kind:i,yes:c,no:f,empty_icon:b}=e;return r?this.write("UPDATE fields SET name=?,yes=?,no=?,empty_icon=? WHERE id=? AND kind=?",[l.trim(),c,f,b,r,i]):this.write("INSERT INTO fields(name,kind,yes,no,empty_icon,position) SELECT ?,?,?,?,?,coalesce(max(position),0)+1 FROM fields",[l.trim(),i,c,f,b])}archive(e){this.write("UPDATE fields SET archived=1-archived WHERE id=?",[e.id])}swap(e,r){this.write("UPDATE fields SET position=CASE WHEN id=? THEN ? ELSE ? END WHERE id IN (?,?)",[e.id,r.position,e.position,e.id,r.id])}entry(e){return this.read("SELECT body FROM entries WHERE day=?",[e])[0]?.body??""}setEntry(e,r){this.write("INSERT OR REPLACE INTO entries(day,body) VALUES (?,?)",[e,r])}answers(e){return this.read("SELECT * FROM answers WHERE day=?",[e])}markers(e,r){const l=this.read(`SELECT day,field,
      CASE WHEN kind='text' THEN substr(trim(value, char(9,10,13,32)),1,1) ELSE value END AS value
      FROM answers JOIN fields ON field=id WHERE day BETWEEN ? AND ?`,[e,r]);return new Map(l.map(i=>[i.day+"/"+i.field,i.value]))}answer(e,r,l){l?this.write("INSERT OR REPLACE INTO answers(day,field,value) VALUES (?,?,?)",[e,r.id,l]):this.write("DELETE FROM answers WHERE day=? AND field=?",[e,r.id])}notes(){return this.read("SELECT * FROM notes ORDER BY title COLLATE NOCASE")}saveNote(e,r,l,i){if(i?this.write("UPDATE notes SET title=?,folder=?,body=? WHERE id=?",[e,r,l,i]):this.write("INSERT INTO notes(title,folder,body) VALUES (?,?,?)",[e,r,l]))return i??Number(or(this.db,"SELECT last_insert_rowid()"))}deleteNote(e){this.write("DELETE FROM notes WHERE id=?",[e])}}async function Wl(t,e){if(t.size>ni)throw Error("Datei größer als 32 MiB.");const{plain:r}=await xl(new Uint8Array(await t.arrayBuffer()),e);return Ca(r)}const Lh=[...new Set(ri.map(t=>t.group))];function Ha({label:t,value:e,choose:r}){const l=El(null),[i,c]=ee(!1),[f,b]=ee(""),[p,d]=ee(""),[K,y]=ee(96),g=f.toLowerCase().trim().split(/\s+/),F=i?ri.filter(T=>(!p||p===T.group)&&g.every(R=>T.search.includes(R))):[];return o("div",{class:"stack picker",children:[o("label",{children:[t,o("select",{"aria-label":t,value:e,onChange:T=>r(T.currentTarget.value),children:[Object.entries(Oa).map(([T,R])=>o("option",{value:T,children:[T," ",R]})),!Object.hasOwn(Oa,e)&&o("option",{value:e,children:[e," ",gr[e]]})]})]}),o("button",{class:"plain",type:"button","aria-label":"Alle Emojis · "+t,onClick:()=>{b(""),d(""),y(96),c(!0),l.current.showModal()},children:"Alle Emojis"}),o("dialog",{ref:l,"aria-label":"Emoji für "+t,onClose:()=>c(!1),children:o("div",{class:"stack",children:[o("div",{class:"row",children:[o("h2",{class:"grow",children:t}),o("button",{type:"button",onClick:()=>l.current.close(),children:"Schließen"})]}),o("input",{"aria-label":"Emoji suchen",type:"search",placeholder:"Suchen oder Emoji einfügen",value:f,onKeyDown:T=>{T.key==="Enter"&&T.preventDefault()},onInput:T=>{b(T.currentTarget.value),y(96)}}),o("select",{"aria-label":"Kategorie",value:p,onChange:T=>{d(T.currentTarget.value),y(96)},children:[o("option",{value:"",children:"Alle Kategorien"}),Lh.map(T=>o("option",{children:T}))]}),o("small",{"aria-live":"polite",children:[F.length," Treffer"]}),o("div",{class:"emoji-grid",children:F.slice(0,K).map(({icon:T,name:R})=>o("button",{type:"button",title:R,"aria-label":R,"aria-pressed":e===T,onClick:()=>{r(T),l.current.close()},children:T},T))}),K<F.length&&o("button",{type:"button",onClick:()=>y(K+96),children:"Mehr anzeigen"})]})})]})}function Ah({book:t,field:e,done:r}){const[l,i]=ee(e?.kind??"text"),[c,f]=ee(e?.name??""),[b,p]=ee(e?.yes??""),[d,K]=ee(e?.no??""),[y,g]=ee(e?.empty_icon??"");return o("form",{autoComplete:"off",class:"panel stack",onSubmit:F=>{F.preventDefault(),t.saveField({name:c,kind:l,yes:b,no:l==="choice"?d:"",empty_icon:l==="choice"?y:""},e?.id)&&r()},children:[o("h2",{children:e?"Feld bearbeiten":"Neues Feld"}),o("label",{children:["Bezeichnung",o("input",{required:!0,autoFocus:!0,maxLength:100,value:c,onInput:F=>f(F.currentTarget.value)})]}),o("label",{children:["Feldtyp",o("select",{disabled:!!e,value:l,onChange:F=>i(F.currentTarget.value),children:[o("option",{value:"text",children:"Mehrzeiliger Text"}),o("option",{value:"choice",children:"Ja/Nein-Frage"})]})]}),e&&o("small",{children:"Für einen anderen Typ das Feld archivieren und ein neues anlegen. Name und Zeichen gelten auch für frühere Tage."}),o("div",{class:"pickers",children:[o(Ha,{label:l==="choice"?"Bei Ja":"Bei Text",value:b,choose:p}),l==="choice"&&o(Ha,{label:"Bei Nein",value:d,choose:K}),l==="choice"&&o(Ha,{label:"Falls leer",value:y,choose:g})]}),o("div",{class:"row",children:[o("button",{class:"primary",disabled:!c.trim(),children:"Feld speichern"}),o("button",{type:"button",onClick:r,children:"Abbrechen"})]})]})}function Ph({book:t}){const[e,r]=ee(),l=t.fields(),i=l.filter(c=>!c.archived);return e?o(Ah,{book:t,field:e==="new"?void 0:e,done:()=>r(void 0)}):o("section",{class:"panel stack",children:[o("div",{class:"row wrap",children:[o("h2",{class:"grow",children:"Deine Tagesfelder"}),o("button",{class:"primary",onClick:()=>r("new"),children:[o(Pl,{}),"Neues Feld"]})]}),o("p",{children:"Du legst fest, welche Zeichen im Kalender erscheinen. „Falls leer“ zeigt ein Zeichen für offene Fragen, ohne eine Antwort zu speichern. Archivierte Felder behalten ihre früheren Antworten."}),[...i,...l.filter(c=>c.archived)].map((c,f)=>o("div",{class:"row field",children:[o("div",{class:"grow",children:[o("b",{children:c.name}),o("small",{children:[c.archived?"Archiviert · ":"",c.kind==="choice"?"Ja / Nein":"Text",c.yes&&(c.kind==="text"?" · Ausgefüllt ":" · Ja ")+c.yes,c.no&&" · Nein "+c.no,c.empty_icon&&" · Offen "+c.empty_icon]})]}),!c.archived&&o(Wt,{children:[o("button",{class:"icon","aria-label":c.name+" nach oben",disabled:!f,onClick:()=>t.swap(c,i[f-1]),children:o(Ys,{})}),o("button",{class:"icon","aria-label":c.name+" nach unten",disabled:f===i.length-1,onClick:()=>t.swap(c,i[f+1]),children:o($s,{})})]}),o("button",{class:"icon","aria-label":c.name+" bearbeiten",onClick:()=>r(c),children:o(Al,{})}),o("button",{class:"icon","aria-label":c.name+(c.archived?" reaktivieren":" archivieren"),onClick:()=>t.archive(c),children:c.archived?o(Vs,{}):o(js,{})})]},c.id))]})}function Ci(t,e){(e==null||e>t.length)&&(e=t.length);for(var r=0,l=Array(e);r<e;r++)l[r]=t[r];return l}function Ih(t,e){var r=t==null?null:typeof Symbol<"u"&&t[Symbol.iterator]||t["@@iterator"];if(Array.isArray(t)&&(r==null||r===(typeof Symbol<"u"&&[][Symbol.iterator])||r===[]["@@iterator"]))return t;if(r!=null){var l,i,c,f,b=[],p=!0,d=!1;try{if(c=(r=r.call(t)).next,e!==0)for(;!(p=(l=c.call(r)).done)&&(b.push(l.value),b.length!==e);p=!0);}catch(K){d=!0,i=K}finally{try{if(!p&&r.return!=null&&(f=r.return(),Object(f)!==f))return}finally{if(d)throw i}}return b}}function zh(){throw new TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function Gh(t,e){return Ih(t,e)||vh(t,e)||zh()}function vh(t,e){if(t){if(typeof t=="string")return Ci(t,e);var r={}.toString.call(t).slice(8,-1);return r==="Object"&&t.constructor&&(r=t.constructor.name),r==="Map"||r==="Set"?Array.from(t):r==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(r)?Ci(t,e):void 0}}const Zl=Object.entries,Nh=Object.keys,Di=Object.setPrototypeOf,Oh=Object.isFrozen,Vl=Object.getPrototypeOf,jl=Object.getOwnPropertyDescriptor;let Pe=Object.freeze,Fe=Object.seal,en=Object.create,$l=typeof Reflect<"u"&&Reflect,ra=$l.apply,Da=$l.construct;Pe||(Pe=function(e){return e});Fe||(Fe=function(e){return e});ra||(ra=function(e,r){for(var l=arguments.length,i=new Array(l>2?l-2:0),c=2;c<l;c++)i[c-2]=arguments[c];return e.apply(r,i)});Da||(Da=function(e){for(var r=arguments.length,l=new Array(r>1?r-1:0),i=1;i<r;i++)l[i-1]=arguments[i];return new e(...l)});const Ze=He(Array.prototype.forEach),Bh=He(Array.prototype.lastIndexOf),xi=He(Array.prototype.pop),ir=He(Array.prototype.push),Qi=He(Array.prototype.slice),Ch=He(Array.prototype.splice),Un=Array.isArray,Sa=ai(Set),Ka=He(Set.prototype.add),lr=He(Set.prototype.has),Dh=He(Set.prototype.delete),xh=ai(Map),Ui=He(Map.prototype.get),Wi=He(Map.prototype.set),Qt=He(String.prototype.toLowerCase),Ta=He(String.prototype.toString),Qh=He(String.prototype.match),sr=He(String.prototype.replace),_a=He(String.prototype.indexOf),Uh=He(String.prototype.trim),Wh=He(Number.prototype.toString),Zh=He(Boolean.prototype.toString),Zi=typeof BigInt>"u"?null:He(BigInt.prototype.toString),Vi=typeof Symbol>"u"?null:He(Symbol.prototype.toString),xe=He(Object.prototype.hasOwnProperty),hr=He(Object.prototype.toString),Vh=RegExp.prototype.test,ye=function(e,r){return e instanceof RegExp&&(e.lastIndex=0),ra(Vh,e,[r])},Tt=ai(TypeError);function He(t){return function(e){for(var r=arguments.length,l=new Array(r>1?r-1:0),i=1;i<r;i++)l[i-1]=arguments[i];return ra(t,e,l)}}function ai(t){return function(){for(var e=arguments.length,r=new Array(e),l=0;l<e;l++)r[l]=arguments[l];return Da(t,r)}}function ne(t,e){let r=arguments.length>2&&arguments[2]!==void 0?arguments[2]:Qt;if(Di&&Di(t,null),!Un(e))return t;let l=e.length;for(;l--;){let i=e[l];if(typeof i=="string"){const c=r(i);c!==i&&(Oh(e)||(e[l]=c),i=c)}t[i]=!0}return t}function jh(t){for(let e=0;e<t.length;e++)xe(t,e)||(t[e]=null);return t}function aa(t){const e=en(null);for(const l of Zl(t)){var r=Gh(l,2);const i=r[0],c=r[1];xe(t,i)&&(Un(c)?e[i]=jh(c):c&&typeof c=="object"&&c.constructor===Object?e[i]=aa(c):e[i]=c)}return e}function fr(t){const e=en(null),r=Nh(t);let l=r.length;for(;l--;)e[r[l]]=t[r[l]];return e}function $h(t){switch(typeof t){case"string":return t;case"number":return Wh(t);case"boolean":return Zh(t);case"bigint":return Zi?Zi(t):"0";case"symbol":return Vi?Vi(t):"Symbol()";case"undefined":return hr(t);case"function":case"object":{if(t===null)return hr(t);const e=t,r=ut(e,"toString");if(typeof r=="function"){const l=r(e);return typeof l=="string"?l:hr(l)}return hr(t)}default:return hr(t)}}function ut(t,e){for(;t!==null;){const l=jl(t,e);if(l){if(l.get)return He(l.get);if(typeof l.value=="function")return He(l.value)}t=Vl(t)}function r(){return null}return r}function qh(t,e){for(;t!==null;){const r=jl(t,e);if(r)return r.get?He(r.get):null;t=Vl(t)}return null}function Yh(t){if(!t)return!1;try{return ye(t,""),!0}catch{return!1}}const ji=Pe(["a","abbr","acronym","address","area","article","aside","audio","b","bdi","bdo","big","blink","blockquote","body","br","button","canvas","caption","center","cite","code","col","colgroup","content","data","datalist","dd","decorator","del","details","dfn","dialog","dir","div","dl","dt","element","em","fieldset","figcaption","figure","font","footer","form","h1","h2","h3","h4","h5","h6","head","header","hgroup","hr","html","i","img","input","ins","kbd","label","legend","li","main","map","mark","marquee","menu","menuitem","meter","nav","nobr","ol","optgroup","option","output","p","picture","pre","progress","q","rp","rt","ruby","s","samp","search","section","select","shadow","slot","small","source","spacer","span","strike","strong","style","sub","summary","sup","table","tbody","td","template","textarea","tfoot","th","thead","time","tr","track","tt","u","ul","var","video","wbr"]),Ea=Pe(["svg","a","altglyph","altglyphdef","altglyphitem","animatecolor","animatemotion","animatetransform","circle","clippath","defs","desc","ellipse","filter","font","g","glyph","glyphref","hkern","image","line","lineargradient","marker","mask","metadata","mpath","path","pattern","polygon","polyline","radialgradient","rect","stop","style","switch","symbol","text","textpath","title","tref","tspan","view","vkern"]),Fa=Pe(["feBlend","feColorMatrix","feComponentTransfer","feComposite","feConvolveMatrix","feDiffuseLighting","feDisplacementMap","feDistantLight","feDropShadow","feFlood","feFuncA","feFuncB","feFuncG","feFuncR","feGaussianBlur","feImage","feMerge","feMergeNode","feMorphology","feOffset","fePointLight","feSpecularLighting","feSpotLight","feTile","feTurbulence"]),Jh=Pe(["animate","color-profile","cursor","discard","font-face","font-face-format","font-face-name","font-face-src","font-face-uri","foreignobject","hatch","hatchpath","mesh","meshgradient","meshpatch","meshrow","missing-glyph","script","set","solidcolor","unknown","use"]),wa=Pe(["math","menclose","merror","mfenced","mfrac","mglyph","mi","mlabeledtr","mmultiscripts","mn","mo","mover","mpadded","mphantom","mroot","mrow","ms","mspace","msqrt","mstyle","msub","msup","msubsup","mtable","mtd","mtext","mtr","munder","munderover","mprescripts"]),Xh=Pe(["maction","maligngroup","malignmark","mlongdiv","mscarries","mscarry","msgroup","mstack","msline","msrow","semantics","annotation","annotation-xml","mprescripts","none"]),$i=Pe(["#text"]),qi=Pe(["accept","action","align","alt","autocapitalize","autocomplete","autopictureinpicture","autoplay","background","bgcolor","border","capture","cellpadding","cellspacing","checked","cite","class","clear","color","cols","colspan","command","commandfor","controls","controlslist","coords","crossorigin","datetime","decoding","default","dir","disabled","disablepictureinpicture","disableremoteplayback","download","draggable","enctype","enterkeyhint","exportparts","face","for","headers","height","hidden","high","href","hreflang","id","inert","inputmode","integrity","ismap","kind","label","lang","list","loading","loop","low","max","maxlength","media","method","min","minlength","multiple","muted","name","nonce","noshade","novalidate","nowrap","open","optimum","part","pattern","placeholder","playsinline","popover","popovertarget","popovertargetaction","poster","preload","pubdate","radiogroup","readonly","rel","required","rev","reversed","role","rows","rowspan","spellcheck","scope","selected","shape","size","sizes","slot","span","srclang","start","src","srcset","step","style","summary","tabindex","title","translate","type","usemap","valign","value","width","wrap","xmlns"]),ya=Pe(["accent-height","accumulate","additive","alignment-baseline","amplitude","ascent","attributename","attributetype","azimuth","basefrequency","baseline-shift","begin","bias","by","class","clip","clippathunits","clip-path","clip-rule","color","color-interpolation","color-interpolation-filters","color-profile","color-rendering","cx","cy","d","dx","dy","diffuseconstant","direction","display","divisor","dominant-baseline","dur","edgemode","elevation","end","exponent","fill","fill-opacity","fill-rule","filter","filterunits","flood-color","flood-opacity","font-family","font-size","font-size-adjust","font-stretch","font-style","font-variant","font-weight","fx","fy","g1","g2","glyph-name","glyphref","gradientunits","gradienttransform","height","href","id","image-rendering","in","in2","intercept","k","k1","k2","k3","k4","kerning","keypoints","keysplines","keytimes","lang","lengthadjust","letter-spacing","kernelmatrix","kernelunitlength","lighting-color","local","marker-end","marker-mid","marker-start","markerheight","markerunits","markerwidth","maskcontentunits","maskunits","max","mask","mask-type","media","method","mode","min","name","numoctaves","offset","operator","opacity","order","orient","orientation","origin","overflow","paint-order","path","pathlength","patterncontentunits","patterntransform","patternunits","pointer-events","points","preservealpha","preserveaspectratio","primitiveunits","r","rx","ry","radius","refx","refy","repeatcount","repeatdur","restart","result","rotate","scale","seed","shape-rendering","slope","specularconstant","specularexponent","spreadmethod","startoffset","stddeviation","stitchtiles","stop-color","stop-opacity","stroke-dasharray","stroke-dashoffset","stroke-linecap","stroke-linejoin","stroke-miterlimit","stroke-opacity","stroke","stroke-width","style","surfacescale","systemlanguage","tabindex","tablevalues","targetx","targety","transform","transform-origin","text-anchor","text-decoration","text-orientation","text-rendering","textlength","type","u1","u2","unicode","values","vector-effect","viewbox","visibility","version","vert-adv-y","vert-origin-x","vert-origin-y","width","word-spacing","wrap","writing-mode","xchannelselector","ychannelselector","x","x1","x2","xmlns","y","y1","y2","z","zoomandpan"]),Yi=Pe(["accent","accentunder","align","bevelled","close","columnalign","columnlines","columnspacing","columnspan","denomalign","depth","dir","display","displaystyle","encoding","fence","frame","height","href","id","largeop","length","linethickness","lquote","lspace","mathbackground","mathcolor","mathsize","mathvariant","maxsize","minsize","movablelimits","notation","numalign","open","rowalign","rowlines","rowspacing","rowspan","rspace","rquote","scriptlevel","scriptminsize","scriptsizemultiplier","selection","separator","separators","stretchy","subscriptshift","supscriptshift","symmetric","voffset","width","xmlns"]),Br=Pe(["xlink:href","xml:id","xlink:title","xml:space","xmlns:xlink"]),eu=Fe(/{{[\w\W]*|^[\w\W]*}}/g),tu=Fe(/<%[\w\W]*|^[\w\W]*%>/g),nu=Fe(/\${[\w\W]*/g),Ji=Fe(/{{|}}|\${|<%|%>/),ru=Fe(/[^\t\n\f\r ]/),Xi=Fe(/\u0000/g),au=Fe(/^data-[\-\w.\u00B7-\uFFFF]+$/),iu=Fe(/^aria-[\-\w]+$/),el=Fe(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i),lu=Fe(/^(?:\w+script|data):/i),su=Fe(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g),hu=Fe(/^html$/i),uu=Fe(/^[a-z][.\w]*(-[.\w]+)+$/i),Ra=Fe(/<[/\w!]/g),cu=Fe(/<[/\w]/g),ou=Fe(/<[/\w]|^-?>|--!?>|<!-$/g),fu=Fe(/<\/no(script|embed|frames)/i),tl=Fe(/\/>/i),du=Fe(/((--!?|])>)|<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i),pu=Fe(/^[\r\n\t ]+/),Me={element:1,text:3,processingInstruction:7,comment:8,document:9,documentFragment:11},gu=Pe(ne({},["style","script","xmp","iframe","noembed","noframes","plaintext","noscript"])),mu=Pe(ne({},["textarea","title"])),bu=Pe(ne({},["area","base","basefont","bgsound","br","col","embed","frame","hr","img","input","keygen","link","meta","param","source","track","wbr"])),ku=function(){return typeof window>"u"?null:window},Mu=function(e,r){if(typeof e!="object"||typeof e.createPolicy!="function")return null;let l=null;const i="data-tt-policy-suffix";r&&r.hasAttribute(i)&&(l=r.getAttribute(i));const c="dompurify"+(l?"#"+l:"");try{return e.createPolicy(c,{createHTML(f){return f},createScriptURL(f){return f}})}catch{return console.warn("TrustedTypes policy "+c+" could not be created."),null}},nl=function(){return{afterSanitizeAttributes:[],afterSanitizeElements:[],afterSanitizeShadowDOM:[],beforeSanitizeAttributes:[],beforeSanitizeElements:[],beforeSanitizeShadowDOM:[],uponSanitizeAttribute:[],uponSanitizeElement:[],uponSanitizeShadowNode:[]}},Yt=function(e,r,l,i){return xe(e,r)&&Un(e[r])?ne(i.base?fr(i.base):{},e[r],i.transform):l},La=function(e,r,l){const i=xe(e,r)?e[r]:void 0;return i&&typeof i=="object"?aa(i):l};function ql(){let t=arguments.length>0&&arguments[0]!==void 0?arguments[0]:ku();const e=w=>ql(w);if(e.version="3.5.1",e.removed=[],!t||!t.document||t.document.nodeType!==Me.document||!t.Element)return e.isSupported=!1,e;let r=t.document;const l=r,i=l.currentScript,c=t.HTMLTemplateElement,f=t.Node,b=t.Element,p=t.NodeFilter,d=t.DOMParser,K=t.MutationObserver,y=t.trustedTypes,g=b.prototype,F=ut(g,"remove"),T=ut(g,"removeChild"),R=ut(g,"removeAttributeNode"),U=ut(g,"nextSibling"),$=ut(g,"childNodes"),N=ut(g,"parentNode"),Y=ut(g,"shadowRoot"),V=ut(g,"attributes"),J=f&&f.prototype?ut(f.prototype,"nodeType"):null,X=f&&f.prototype?ut(f.prototype,"nodeName"):null,P=f&&f.prototype?ut(f.prototype,"ownerDocument"):null,W=function(u){return J?J(u):u.nodeType},re=function(u){return X?X(u):u.nodeName},Se=qh(g,"namespaceURI"),pe=function(u){return Se?Se(u):u.namespaceURI},kt=function(u){return W(u)===Me.element?V(u):null};if(typeof c=="function"){const w=r.createElement("template");w.content&&w.content.ownerDocument&&(r=w.content.ownerDocument)}let G,C="",se,_e=!1,D=0;const Ce=function(){if(D>0)throw Tt('A configured TRUSTED_TYPES_POLICY callback (createHTML or createScriptURL) must not call DOMPurify.sanitize, as that causes infinite recursion. Do not pass a policy whose callbacks wrap DOMPurify as TRUSTED_TYPES_POLICY; see the "DOMPurify and Trusted Types" section of the README.')},Oe=function(u){Ce(),D++;try{return G.createHTML(u)}finally{D--}},Et=function(u){return G&&Rn?Oe(u):u},ze=function(u){Ce(),D++;try{return G.createScriptURL(u)}finally{D--}},Hr=function(){return _e||(se=Mu(y,i),_e=!0),se},nn=r,ge=nn.implementation,Sr=nn.createNodeIterator,Zn=nn.createDocumentFragment,Kr=nn.getElementsByTagName,En=l.importNode;let Ee=nl();e.isSupported=typeof Zl=="function"&&typeof N=="function"&&ge&&ge.createHTMLDocument!==void 0;const ct=eu,Xe=tu,Tr=nu,_r=au,q=iu,Vn=lu,Fn=su,Er=uu;let jn=el,be=null;const $n=ne({},[...ji,...Ea,...Fa,...wa,...$i]);let ke=null;const qn=ne({},[...qi,...ya,...Yi,...Br]);let qe=null,Ft=null,Yn=null;const Qe=Object.seal(en(null,{tagCheck:{writable:!0,configurable:!1,enumerable:!0,value:null},attributeCheck:{writable:!0,configurable:!1,enumerable:!0,value:null}}));let Fr=!0,et=!0,Jn=!1,wn=!0,tt=!1,L=!0,wt=!1,yn=!1,Ge=null,Zt=null,rn=!1,yt=!1,nt=!1,Rn=!1,Be=!0,Rt=!1;const Xn="user-content-";let Ln=!0,an=!1,Ke=null,Mt=null,Vt=!1,rt=null;const wr=ne({},["annotation-xml","audio","colgroup","desc","foreignobject","head","iframe","math","mi","mn","mo","ms","mtext","noembed","noframes","noscript","plaintext","script","selectedcontent","style","svg","template","thead","title","video","xmp"]);let An=null;const er=ne({},["audio","video","img","source","image","track"]);let ln=null;const yr=ne({},["alt","class","for","id","label","name","pattern","placeholder","role","summary","title","value","style","xmlns"]),Ue="http://www.w3.org/1998/Math/MathML",Lt="http://www.w3.org/2000/svg",We="http://www.w3.org/1999/xhtml";let At=We,sn=!1,hn=null;const Rr=ne({},[Ue,Lt,We],Ta),Pn=Pe(ne({},["mi","mo","mn","ms","mtext"]));let In=null;const fa=Pe(ne({},["annotation-xml"]));let Pt=null;const Lr=Pe(en(null)),Ar=ne({},["title","style","font","a","script"]);let Ht=null;const da=["application/xhtml+xml","text/html"],Pr="text/html";let ae=null,ie=null,Te=null;const Ye=r.createElement("form"),le=function(u){return u instanceof RegExp||u instanceof Function},at=function(){let u=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};(!u||typeof u!="object")&&(u={}),u=aa(u),Ht=da.indexOf(u.PARSER_MEDIA_TYPE)===-1?Pr:u.PARSER_MEDIA_TYPE,ae=Ht==="application/xhtml+xml"?Ta:Qt,be=Yt(u,"ALLOWED_TAGS",$n,{transform:ae}),ke=Yt(u,"ALLOWED_ATTR",qn,{transform:ae}),hn=Yt(u,"ALLOWED_NAMESPACES",Rr,{transform:Ta}),ln=Yt(u,"ADD_URI_SAFE_ATTR",yr,{transform:ae,base:yr}),An=Yt(u,"ADD_DATA_URI_TAGS",er,{transform:ae,base:er}),rt=Yt(u,"FORBID_CONTENTS",wr,{transform:ae}),Ft=Yt(u,"FORBID_TAGS",en(null),{transform:ae}),Yn=Yt(u,"FORBID_ATTR",en(null),{transform:ae}),Vt=xe(u,"USE_PROFILES")?u.USE_PROFILES&&typeof u.USE_PROFILES=="object"?aa(u.USE_PROFILES):u.USE_PROFILES:!1,Fr=u.ALLOW_ARIA_ATTR!==!1,et=u.ALLOW_DATA_ATTR!==!1,Jn=u.ALLOW_UNKNOWN_PROTOCOLS||!1,wn=u.ALLOW_SELF_CLOSE_IN_ATTR!==!1,tt=u.SAFE_FOR_TEMPLATES||!1,L=u.SAFE_FOR_XML!==!1,wt=u.WHOLE_DOCUMENT||!1,yt=u.RETURN_DOM||!1,nt=u.RETURN_DOM_FRAGMENT||!1,Rn=u.RETURN_TRUSTED_TYPE||!1,rn=u.FORCE_BODY||!1,Be=u.SANITIZE_DOM!==!1,Rt=u.SANITIZE_NAMED_PROPS||!1,Ln=u.KEEP_CONTENT!==!1,an=u.IN_PLACE||!1,jn=Yh(u.ALLOWED_URI_REGEXP)?u.ALLOWED_URI_REGEXP:el,At=typeof u.NAMESPACE=="string"?u.NAMESPACE:We,In=La(u,"MATHML_TEXT_INTEGRATION_POINTS",Pn),Pt=La(u,"HTML_INTEGRATION_POINTS",fa);const m=La(u,"CUSTOM_ELEMENT_HANDLING",Lr);if(qe=en(null),xe(m,"tagNameCheck")&&le(m.tagNameCheck)&&(qe.tagNameCheck=m.tagNameCheck),xe(m,"attributeNameCheck")&&le(m.attributeNameCheck)&&(qe.attributeNameCheck=m.attributeNameCheck),xe(m,"allowCustomizedBuiltInElements")&&typeof m.allowCustomizedBuiltInElements=="boolean"&&(qe.allowCustomizedBuiltInElements=m.allowCustomizedBuiltInElements),Fe(qe),tt&&(et=!1),nt&&(yt=!0),Vt&&((xe(u,"ALLOWED_TAGS")||xe(u,"ALLOWED_ATTR"))&&typeof console<"u"&&typeof console.warn=="function"&&console.warn("DOMPurify: USE_PROFILES overrides ALLOWED_TAGS and ALLOWED_ATTR. Do not use these options together."),be=ne({},$i),ke=en(null),Vt.html===!0&&(ne(be,ji),ne(ke,qi)),Vt.svg===!0&&(ne(be,Ea),ne(ke,ya),ne(ke,Br)),Vt.svgFilters===!0&&(ne(be,Fa),ne(ke,ya),ne(ke,Br)),Vt.mathMl===!0&&(ne(be,wa),ne(ke,Yi),ne(ke,Br))),Qe.tagCheck=null,Qe.attributeCheck=null,xe(u,"ADD_TAGS")&&(typeof u.ADD_TAGS=="function"?Qe.tagCheck=u.ADD_TAGS:Un(u.ADD_TAGS)&&(be===$n&&(be=fr(be)),ne(be,u.ADD_TAGS,ae))),xe(u,"ADD_ATTR")&&(typeof u.ADD_ATTR=="function"?Qe.attributeCheck=u.ADD_ATTR:Un(u.ADD_ATTR)&&(ke===qn&&(ke=fr(ke)),ne(ke,u.ADD_ATTR,ae))),xe(u,"ADD_FORBID_CONTENTS")&&Un(u.ADD_FORBID_CONTENTS)&&(rt===wr&&(rt=fr(rt)),ne(rt,u.ADD_FORBID_CONTENTS,ae)),Ln&&(be["#text"]=!0),wt&&ne(be,["html","head","body"]),be.table&&(be.tbody=!0,delete Ft.tbody),u.TRUSTED_TYPES_POLICY){if(typeof u.TRUSTED_TYPES_POLICY.createHTML!="function")throw Tt('TRUSTED_TYPES_POLICY configuration option must provide a "createHTML" hook.');if(typeof u.TRUSTED_TYPES_POLICY.createScriptURL!="function")throw Tt('TRUSTED_TYPES_POLICY configuration option must provide a "createScriptURL" hook.');const S=G;G=u.TRUSTED_TYPES_POLICY;try{C=Oe("")}catch(_){throw G=S,_}}else u.TRUSTED_TYPES_POLICY===null?(G=void 0,C=""):(G===void 0&&(G=Hr()),G&&typeof C=="string"&&(C=Oe("")));ie=Pe(u)},un=ne({},[...Ea,...Fa,...Jh]),cn=ne({},[...wa,...Xh]),on=function(u,m,S){return m===We?u==="svg":m===Ue?u==="svg"&&(S==="annotation-xml"||In[S]):!!un[u]},zn=function(u,m,S){return m===We?u==="math":m===Lt?u==="math"&&Pt[S]:!!cn[u]},tr=function(u,m,S){return m===Lt&&!Pt[S]||m===Ue&&!In[S]?!1:!cn[u]&&(Ar[u]||!un[u])},pa=function(u){const m=pe(u),S=Qt(re(u)),_=N(u);let I=At,B="template";return _&&W(_)===Me.element&&(I=pe(_),B=Qt(re(_))),hn[m]?m===Lt?on(S,I,B):m===Ue?zn(S,I,B):m===We?tr(S,I,B):Ht==="application/xhtml+xml":!1},St=function(u){ir(e.removed,{element:u}),vr(u);try{N(u).removeChild(u)}catch{if(F(u),!N(u))throw Tt("a node selected for removal could not be detached from its tree and cannot be safely returned; refusing to sanitize in place")}},nr=function(u,m,S){try{R(u,m)}catch{try{u.removeAttribute(S)}catch{}}},Ir=function(u){It(u);const m=$(u);m&&Ze(Qi(m),S=>{try{T(u,S)}catch{}}),W(u)===Me.element&&fn(u,!1)},it=function(u,m,S){if(!S)try{S=m.getAttributeNode(u)}catch{S=null}if(ir(e.removed,{attribute:S||null,from:m}),S)nr(m,S,u);else try{m.removeAttribute(u)}catch{}if(u==="is")if(yt||nt)try{St(m)}catch{}else try{m.setAttribute(u,"")}catch{}},fn=function(u,m){const S=V(u);if(S)for(let _=S.length-1;_>=0;--_){const I=S[_],B=I&&I.name;typeof B=="string"&&!(m&&ke[ae(B)])&&nr(u,I,B)}},Gn=function(u,m){let S=arguments.length>2&&arguments[2]!==void 0?arguments[2]:!1;const _=[u];for(;_.length>0;){const I=_.pop();if(m(I)===!1)continue;if(S&&W(I)===Me.element){const Q=Y(I);jt(Q)&&_.push(Q)}const B=$(I);if(B)for(let Q=B.length-1;Q>=0;--Q)_.push(B[Q])}},It=function(u){Gn(u,m=>{W(m)===Me.element&&fn(m,!0)})},dn=function(u){const m=[];return Gn(u,S=>{m.push(S)},!0),m},rr=function(u){let m=null;return K&&Ze(u,S=>{W(S)===Me.element&&ae(re(S))==="selectedcontent"&&(m=m||new K(()=>{}),m.observe(S,{childList:!0}))}),m},pn=function(u){Ze(u.takeRecords(),m=>{Ze(m.addedNodes,It),Ze(m.removedNodes,It)}),u.disconnect()},ot=function(u,m){const S=Sa();Ze(dn(u),_=>{W(_)===Me.element&&Ka(S,_)}),Ze(m,_=>{W(_)===Me.element&&!lr(S,_)&&fn(_,!0)})},zr=function(u,m){let S=!1;return Ze(e.removed,_=>{_.element&&(S=S||_.element===u,It(_.element))}),ot(u,m),S},Kt=function(u,m){Ir(u),zr(u,m)},vn=8,zt=function(u,m){const S=Ke;let _=null;const I=()=>(_||(_=Sa(),Ze(m,B=>{Ka(_,B)})),_);for(let B=0;;B++){const Q=dn(u),he=[u];let gt=!1;if(Ze(Q,st=>{W(st)===Me.documentFragment?ir(he,st):!gt&&!lr(S,st)&&(gt=lr(I(),st))}),!gt)return;if(B>=vn)throw Tt("the tree kept changing during in-place sanitization; refusing to return it");Ze(he,(st,ht)=>{Nn(st,ht>0,u,I())})}},Nn=function(u,m,S,_){const I=vt(u);let B;for(;B=I.nextNode();)!lr(_,B)||lr(Ke,B)||(m&&je(Ee.uponSanitizeShadowNode,B,null),$t(B,S))},Gr=function(u){if(!Ke)return;Ka(Ke,u);const m=Ui(Mt,u);if(m!==void 0){if(m>=vn)throw Tt("the tree kept changing during in-place sanitization; refusing to return it");Wi(Mt,u,m+1)}},vr=function(u){Ke&&(Dh(Ke,u),Ui(Mt,u)===void 0&&Wi(Mt,u,0))},ar=function(u,m){return L?u==="patchsrc"?!0:u==="for"&&m!=="label"&&m!=="output":!1},gn=function(u){L&&Gn(u,m=>{const S=W(m);if(S===Me.processingInstruction||S===Me.comment&&ye(cu,m.data)){try{F(m)}catch{}return!1}if(S===Me.element){const _=m,I=ae(re(m));try{_.hasAttribute&&_.hasAttribute("patchsrc")&&_.removeAttribute("patchsrc"),_.hasAttribute&&_.hasAttribute("for")&&ar("for",I)&&_.removeAttribute("for")}catch{}}return!0})},Gt=function(u){let m=null,S=null;if(rn)u="<remove></remove>"+u;else{const B=Qh(u,pu);S=B&&B[0]}Ht==="application/xhtml+xml"&&At===We&&(u='<html xmlns="http://www.w3.org/1999/xhtml"><head></head><body>'+u+"</body></html>");const _=G?Oe(u):u;if(At===We)try{m=new d().parseFromString(_,Ht)}catch{}if(!m||!m.documentElement){m=ge.createDocument(At,"template",null);try{m.documentElement.innerHTML=sn?C:_}catch{}}const I=m.body||m.documentElement;return u&&S&&I.insertBefore(r.createTextNode(S),I.childNodes[0]||null),At===We?Kr.call(m,wt?"html":"body")[0]:wt?m.documentElement:I},vt=function(u){let m=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!1;const S=P?P(u):u.ownerDocument;return Sr.call(S||u,u,(m?0:p.SHOW_ELEMENT)|p.SHOW_COMMENT|p.SHOW_TEXT|p.SHOW_PROCESSING_INSTRUCTION|p.SHOW_CDATA_SECTION,null)},lt=function(u){return u=sr(u,ct," "),u=sr(u,Xe," "),u=sr(u,Tr," "),u},On=function(u){var m;Ot(u);const S=(m=u.querySelectorAll)===null||m===void 0?void 0:m.call(u,"template");S&&Ze(S,_=>{jt(_.content)&&On(_.content)})},Nr="table,tbody,thead,tfoot,tr,colgroup",mn=ne({},["caption","colgroup","col","thead","tbody","tfoot","tr","td","th","style","script","template"]),Nt=function(u){var m;if(Ht==="application/xhtml+xml")return;const S=(m=u.querySelectorAll)===null||m===void 0?void 0:m.call(u,Nr);!S||S.length===0||Ze(S,_=>{Ze(Qi($(_)),I=>{const B=W(I);if(!(B===Me.text?ye(ru,I.data):B===Me.element&&!mn[Qt(re(I))]))return;let Q=_;for(;Q&&Qt(re(Q))!=="table";)Q=Q===u?null:N(Q);const he=Q&&Q!==u?N(Q):null;if(he)try{he.insertBefore(I,Q)}catch{}})})},Ot=function(u){Nt(u),u.normalize();const m=vt(u,!0);let S=null,_=m.nextNode();for(;_;){let I=_.data;if(ye(Xi,I)&&(I=sr(I,Xi,""),_.data=I),ye(Ji,I)&&(I=lt(I),_.data=I),I&&W(_)===Me.text){if(S){const B=S.data,Q=B[B.length-1]+I[0];ye(Ji,Q)&&(S.data=lt(B+I[0]))}S=_}_=m.nextNode()}},Bt=function(u){const m=X?X(u):null;return typeof m!="string"||ae(m)!=="form"?!1:typeof u.nodeName!="string"||typeof u.textContent!="string"||typeof u.removeChild!="function"||u.attributes!==V(u)||typeof u.removeAttribute!="function"||typeof u.removeAttributeNode!="function"||typeof u.getAttributeNode!="function"||typeof u.setAttribute!="function"||typeof u.namespaceURI!="string"||typeof u.insertBefore!="function"||typeof u.hasChildNodes!="function"||u.nodeType!==J(u)||u.childNodes!==$(u)},ft=function(u){if(!J||typeof u!="object"||u===null)return null;try{const m=J(u);return typeof m=="number"?m:null}catch{return null}},jt=function(u){return ft(u)===Me.documentFragment},bn=function(u){return ft(u)!==null};function je(w,u,m){w.length!==0&&Ze(w,S=>{S.call(e,u,m,ie)})}const n=function(u,m){const S=!!bu[m],_=!!gu[m];return!S&&!_&&!mu[m]||pe(u)!==We?!1:S?u.hasChildNodes():bn(u.firstElementChild)?!0:_&&typeof u.textContent=="string"&&ye(Ra,u.textContent)},a=function(u,m,S,_){return!!(L&&S===Me.element&&!(m==="body"&&N(u)===_)&&u.hasChildNodes()&&!bn(u.firstElementChild)&&ye(Ra,u.textContent)&&ye(Ra,u.innerHTML)||L&&S===Me.element&&n(u,m)||S===Me.processingInstruction||L&&S===Me.comment&&ye(ou,u.data))},h=function(u,m){if(u instanceof RegExp)return ye(u,m);if(u instanceof Function){for(var S=arguments.length,_=new Array(S>2?S-2:0),I=2;I<S;I++)_[I-2]=arguments[I];return!!u(m,..._)}return!1},s=function(u,m,S){if(!Ft[m]&&O(m)&&h(qe.tagNameCheck,m))return!1;if(Ln&&!rt[m]&&!rt[Qt(m)]){const _=N(u),I=$(u);if(I&&_&&u!==S){const B=I.length;for(let Q=B-1;Q>=0;--Q)_.insertBefore(I[Q],U(u))}}return St(u),!0},M=function(u,m,S,_){return u.length===0?m:m===S||m===_?fr(m):m},H=function(u,m){return u===m||N(u)!==null?!1:(an&&It(u),vr(u),!0)},A=function(u,m){if(Gr(u),je(Ee.beforeSanitizeElements,u,null),H(u,m))return!0;if(Bt(u))return St(u),!0;const S=ae(re(u)),_=W(u);if(be=M(Ee.uponSanitizeElement,be,$n,Ge),je(Ee.uponSanitizeElement,u,{tagName:S,allowedTags:be}),H(u,m))return!0;if(a(u,S,_,m))return St(u),!0;if((Ft[S]||!(Qe.tagCheck instanceof Function&&Qe.tagCheck(S))&&!be[S])&&s(u,S,m))return!0;if(_===Me.element&&!pa(u)||(S==="noscript"||S==="noembed"||S==="noframes")&&ye(fu,u.innerHTML))return St(u),!0;if(tt&&_===Me.text){const I=u.textContent,B=lt(I);I!==B&&(ir(e.removed,{element:u.cloneNode()}),u.textContent=B)}return je(Ee.afterSanitizeElements,u,null),H(u,m)},x=function(u,m,S){if(Yn[m]||ar(m,u)||Be&&(m==="id"||m==="name")&&(S in r||S in Ye))return!1;const _=ke[m]||Qe.attributeCheck instanceof Function&&Qe.attributeCheck(m,u);if(et&&ye(_r,m)||Fr&&ye(q,m))return!0;if(!_)return O(u)&&h(qe.tagNameCheck,u)&&h(qe.attributeNameCheck,m,u)||m==="is"&&qe.allowCustomizedBuiltInElements&&h(qe.tagNameCheck,S);if(ln[m])return!0;const I=sr(S,Fn,"");return ye(jn,I)||(m==="src"||m==="xlink:href"||m==="href")&&u!=="script"&&_a(S,"data:")===0&&An[u]||Jn&&!ye(Vn,I)?!0:!S},fe=ne({},["annotation-xml","color-profile","font-face","font-face-format","font-face-name","font-face-src","font-face-uri","missing-glyph"]),O=function(u){return!fe[Qt(u)]&&ye(Er,u)},z=function(u,m,S,_){if(G&&typeof y=="object"&&typeof y.getAttributeType=="function"&&!S)switch(y.getAttributeType(u,m)){case"TrustedHTML":return Oe(_);case"TrustedScriptURL":return ze(_)}return _},Ie=function(u,m,S,_){try{return S?u.setAttributeNS(S,m,_):u.setAttribute(m,_),Bt(u)?(St(u),!1):!0}catch{return it(m,u),!1}},dt=function(u,m){return L&&ye(du,m)?!0:Qt(u)==="attributename"&&_a(m,"href")!==-1},kn=function(u,m){if(je(Ee.beforeSanitizeAttributes,u,null),H(u,m))return;const S=kt(u);if(!S||Bt(u))return;ke=M(Ee.uponSanitizeAttribute,ke,qn,Zt);const _={attrName:"",attrValue:"",keepAttr:!0,allowedAttributes:ke,forceKeepAttr:void 0};let I=S.length;const B=ae(re(u));for(;I--;){const Q=S[I];if(!Q)continue;const he=Q.name,gt=Q.namespaceURI,st=Q.value,ht=ae(he),$e=st;let Le=he==="value"?$e:Uh($e),ve=!1;if(_.attrName=ht,_.attrValue=Le,_.keepAttr=!0,_.forceKeepAttr=void 0,je(Ee.uponSanitizeAttribute,u,_),Le=_.attrValue,Rt&&(ht==="id"||ht==="name")&&_a(Le,Xn)!==0&&(it(he,u,Q),Le=Xn+Le,ve=!0),dt(he,Le)){it(he,u,Q);continue}if(!_.forceKeepAttr){if(!_.keepAttr){it(he,u,Q);continue}if(!wn&&ye(tl,Le)){it(he,u,Q);continue}if(tt&&(Le=lt(Le)),!x(B,ht,Le)){it(he,u,Q);continue}Le=z(B,ht,gt,Le),Le!==$e&&Ie(u,he,gt,Le)&&ve&&xi(e.removed)}}je(Ee.afterSanitizeAttributes,u,null),H(u,m)},$t=function(u,m){A(u,m),kn(u,m),jt(u.content)&&Ct(u.content)},Ct=function(u){let m=null;const S=vt(u);for(je(Ee.beforeSanitizeShadowDOM,u,null);m=S.nextNode();)if(je(Ee.uponSanitizeShadowNode,m,null),$t(m,u),W(m)===Me.element){const _=Y(m);jt(_)&&(pt(_),Ct(_))}tt&&Ot(u),je(Ee.afterSanitizeShadowDOM,u,null)},pt=function(u){const m=[{node:u,shadow:null}];for(;m.length>0;){const S=m.pop();if(S.shadow){Ct(S.shadow);continue}const _=S.node,I=W(_)===Me.element,B=$(_);if(B)for(let Q=B.length-1;Q>=0;--Q)m.push({node:B[Q],shadow:null});if(I){const Q=X?X(_):null;if(typeof Q=="string"&&ae(Q)==="template"){const he=_.content;jt(he)&&m.push({node:he,shadow:null})}}if(I){const Q=Y(_);jt(Q)&&m.push({node:null,shadow:Q},{node:Q,shadow:null})}}},Bn=function(u){let m=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},S=null,_=null,I=null,B=null;if(sn=!u,sn&&(u="<!-->"),typeof u!="string"&&!bn(u)&&(u=$h(u),typeof u!="string"))throw Tt("dirty is not a string, aborting");if(!e.isSupported)return u;yn?(be=Ge,ke=Zt):at(m),Te=ie,e.removed=[];const Q=an&&typeof u!="string"&&bn(u);let he=[];const gt=Ke,st=Mt;if(Q){gn(u),he=dn(u);const ve=re(u);if(typeof ve=="string"){const Mn=ae(ve);if(!be[Mn]||Ft[Mn])throw Kt(u,he),Tt("root node is forbidden and cannot be sanitized in-place")}if(Bt(u))throw Kt(u,he),Tt("root node is clobbered and cannot be sanitized in-place");Ke=Sa(),Mt=xh()}else if(bn(u)){S=Gt("<!---->");const ve=S.ownerDocument;_=ve.importNode(u,!0);const Mn=_.nodeType===Me.element&&pe(_)===We;Mn&&ve.body&&_.nodeName==="BODY"?(ve.documentElement.replaceChild(_,ve.body),S=_):Mn&&_.nodeName==="HTML"?(ve.replaceChild(_,ve.documentElement),S=_):S.appendChild(_),pt(S)}else{if(!yt&&!tt&&!wt&&u.indexOf("<")===-1)return Et(u);if(S=Gt(u),!S)return yt?null:Rn?C:""}S&&rn&&St(S.firstChild);const ht=Q?u:S;let $e=null;try{Q&&($e=rr(he),pt(u));const ve=vt(ht);for(;I=ve.nextNode();)$t(I,ht);Q&&zt(u,he)}catch(ve){throw Q&&Kt(u,he),ve}finally{$e&&pn($e),Ke=gt,Mt=st}if(Q){if(zr(u,he))throw Tt("a node selected for removal could not be safely returned; refusing to sanitize in place");return tt&&On(u),u}if(yt){if(tt&&On(S),nt)for(B=Zn.call(S.ownerDocument);S.firstChild;)B.appendChild(S.firstChild);else B=S;return(ke.shadowroot||ke.shadowrootmode)&&(B=En.call(l,B,!0)),B}tt&&Ot(S);let Le=wt?S.outerHTML:S.innerHTML;return wt&&be["!doctype"]&&S.ownerDocument&&S.ownerDocument.doctype&&S.ownerDocument.doctype.name&&ye(hu,S.ownerDocument.doctype.name)&&(Le="<!DOCTYPE "+S.ownerDocument.doctype.name+`>
`+Le),Et(Le)};return e.sanitize=function(w){let u=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{};const m=Te,S=be,_=ke,I=e.removed;Te=null;try{return Bn(w,u)}finally{Te=m,m&&(yn||at(m),be=S,ke=_,e.removed=I)}},e.setConfig=function(){let w=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};at(w),yn=!0,Ge=be,Zt=ke},e.clearConfig=function(){ie=null,yn=!1,Ge=null,Zt=null,G=se,C=""},e.isValidAttribute=function(w,u,m){ie||at({});const S=ae(w),_=ae(u);return typeof m=="string"&&(dt(u,m)||!wn&&ye(tl,m))?!1:x(S,_,m)},e.addHook=function(w,u){typeof u=="function"&&xe(Ee,w)&&ir(Ee[w],u)},e.removeHook=function(w,u){if(xe(Ee,w)){if(u!==void 0){const m=Bh(Ee[w],u);return m===-1?void 0:Ch(Ee[w],m,1)[0]}return xi(Ee[w])}},e.removeHooks=function(w){xe(Ee,w)&&(Ee[w]=[])},e.removeAllHooks=function(){Ee=nl()},e}var Hu=ql();function ii(){return{async:!1,breaks:!1,extensions:null,gfm:!0,hooks:null,pedantic:!1,renderer:null,silent:!1,tokenizer:null,walkTokens:null}}var _n=ii();function Yl(t){_n=t}var Hn={exec:()=>null};function te(t,e=""){let r=typeof t=="string"?t:t.source,l={replace:(i,c)=>{let f=typeof c=="string"?c:c.source;return f=f.replace(Ve.caret,"$1"),r=r.replace(i,f),l},getRegex:()=>new RegExp(r,e)};return l}var Su=(()=>{try{return!!new RegExp("(?<=1)(?<!1)")}catch{return!1}})(),Ve={codeRemoveIndent:/^(?: {1,4}| {0,3}\t)/gm,outputLinkReplace:/\\([\[\]])/g,indentCodeCompensation:/^(\s+)(?:```)/,beginningSpace:/^\s+/,endingHash:/#$/,startingSpaceChar:/^ /,endingSpaceChar:/ $/,nonSpaceChar:/[^ ]/,newLineCharGlobal:/\n/g,tabCharGlobal:/\t/g,multipleSpaceGlobal:/\s+/g,blankLine:/^[ \t]*$/,doubleBlankLine:/\n[ \t]*\n[ \t]*$/,blockquoteStart:/^ {0,3}>/,blockquoteSetextReplace:/\n {0,3}((?:=+|-+) *)(?=\n|$)/g,blockquoteSetextReplace2:/^ {0,3}>[ \t]?/gm,listReplaceNesting:/^ {1,4}(?=( {4})*[^ ])/g,listIsTask:/^\[[ xX]\] +\S/,listReplaceTask:/^\[[ xX]\] +/,listTaskCheckbox:/\[[ xX]\]/,anyLine:/\n.*\n/,hrefBrackets:/^<(.*)>$/,tableDelimiter:/[:|]/,tableAlignChars:/^\||\| *$/g,tableRowBlankLine:/\n[ \t]*$/,tableAlignRight:/^ *-+: *$/,tableAlignCenter:/^ *:-+: *$/,tableAlignLeft:/^ *:-+ *$/,startATag:/^<a /i,endATag:/^<\/a>/i,startPreScriptTag:/^<(pre|code|kbd|script)(\s|>)/i,endPreScriptTag:/^<\/(pre|code|kbd|script)(\s|>)/i,startAngleBracket:/^</,endAngleBracket:/>$/,pedanticHrefTitle:/^([^'"]*[^\s])\s+(['"])(.*)\2/,unicodeAlphaNumeric:/[\p{L}\p{N}]/u,escapeTest:/[&<>"']/,escapeReplace:/[&<>"']/g,escapeTestNoEncode:/[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/,escapeReplaceNoEncode:/[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/g,caret:/(^|[^\[])\^/g,percentDecode:/%25/g,findPipe:/\|/g,splitPipe:/ \|/,slashPipe:/\\\|/g,carriageReturn:/\r\n|\r/g,spaceLine:/^ +$/gm,notSpaceStart:/^\S*/,endingNewline:/\n$/,listItemRegex:t=>new RegExp(`^( {0,3}${t})((?:[	 ][^\\n]*)?(?:\\n|$))`),nextBulletRegex:t=>new RegExp(`^ {0,${Math.min(3,t-1)}}(?:[*+-]|\\d{1,9}[.)])((?:[ 	][^\\n]*)?(?:\\n|$))`),hrRegex:t=>new RegExp(`^ {0,${Math.min(3,t-1)}}((?:- *){3,}|(?:_ *){3,}|(?:\\* *){3,})(?:\\n+|$)`),fencesBeginRegex:t=>new RegExp(`^ {0,${Math.min(3,t-1)}}(?:\`\`\`|~~~)`),headingBeginRegex:t=>new RegExp(`^ {0,${Math.min(3,t-1)}}#`),htmlBeginRegex:t=>new RegExp(`^ {0,${Math.min(3,t-1)}}<(?:[a-z].*>|!--)`,"i"),blockquoteBeginRegex:t=>new RegExp(`^ {0,${Math.min(3,t-1)}}>`)},Ku=/^(?:[ \t]*(?:\n|$))+/,Tu=/^((?: {4}| {0,3}\t)[^\n]+(?:\n(?:[ \t]*(?:\n|$))*)?)+/,_u=/^ {0,3}(`{3,}(?=[^`\n]*(?:\n|$))|~{3,})([^\n]*)(?:\n|$)(?:|([\s\S]*?)(?:\n|$))(?: {0,3}\1[~`]* *(?=\n|$)|$)/,Mr=/^ {0,3}((?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/,Eu=/^ {0,3}(#{1,6})(?=\s|$)(.*)(?:\n+|$)/,li=/ {0,3}(?:[*+-]|\d{1,9}[.)])/,Jl=/^(?!bull |blockCode|fences|blockquote|heading|html|table)((?:.|\n(?!\s*?\n|bull |blockCode|fences|blockquote|heading|html|table))+?)\n {0,3}(=+|-+) *(?:\n+|$)/,Xl=te(Jl).replace(/bull/g,li).replace(/blockCode/g,/(?: {4}| {0,3}\t)/).replace(/fences/g,/ {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g,/ {0,3}>/).replace(/heading/g,/ {0,3}#{1,6}/).replace(/html/g,/ {0,3}<[^\n>]+>\n/).replace(/\|table/g,"").getRegex(),Fu=te(Jl).replace(/bull/g,li).replace(/blockCode/g,/(?: {4}| {0,3}\t)/).replace(/fences/g,/ {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g,/ {0,3}>/).replace(/heading/g,/ {0,3}#{1,6}/).replace(/html/g,/ {0,3}<[^\n>]+>\n/).replace(/table/g,/ {0,3}\|?(?:[:\- ]*\|)+[\:\- ]*\n/).getRegex(),si=/^([^\n]+(?:\n(?!hr|heading|lheading|blockquote|fences|list|html|table| +\n)[^\n]+)*)/,wu=/^[^\n]+/,hi=/(?!\s*\])(?:\\[\s\S]|[^\[\]\\])+/,yu=te(/^ {0,3}\[(label)\]: *(?:\n[ \t]*)?([^<\s][^\s]*|<.*?>)(?:(?: +(?:\n[ \t]*)?| *\n[ \t]*)(title))? *(?:\n+|$)/).replace("label",hi).replace("title",/(?:"(?:\\"?|[^"\\])*"|'[^'\n]*(?:\n[^'\n]+)*\n?'|\([^()]*\))/).getRegex(),Ru=te(/^(bull)([ \t][^\n]+?)?(?:\n|$)/).replace(/bull/g,li).getRegex(),ca="address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul",ui=/<!--(?:-?>|[\s\S]*?(?:-->|$))/,Lu=te("^ {0,3}(?:<(script|pre|style|textarea)[\\s>][\\s\\S]*?(?:</\\1>[^\\n]*\\n+|$)|comment[^\\n]*(\\n+|$)|<\\?[\\s\\S]*?(?:\\?>\\n*|$)|<![A-Z][\\s\\S]*?(?:>\\n*|$)|<!\\[CDATA\\[[\\s\\S]*?(?:\\]\\]>\\n*|$)|</?(tag)(?: +|\\n|/?>)[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|<(?!script|pre|style|textarea)([a-z][\\w-]*)(?:attribute)*? */?>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|</(?!script|pre|style|textarea)[a-z][\\w-]*\\s*>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$))","i").replace("comment",ui).replace("tag",ca).replace("attribute",/ +[a-zA-Z:_][\w.:-]*(?: *= *"[^"\n]*"| *= *'[^'\n]*'| *= *[^\s"'=<>`]+)?/).getRegex(),es=te(si).replace("hr",Mr).replace("heading"," {0,3}#{1,6}(?:\\s|$)").replace("|lheading","").replace("|table","").replace("blockquote"," {0,3}>").replace("fences"," {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list"," {0,3}(?:[*+-]|1[.)])[ \\t]").replace("html","</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag",ca).getRegex(),Au=te(/^( {0,3}> ?(paragraph|[^\n]*)(?:\n|$))+/).replace("paragraph",es).getRegex(),ci={blockquote:Au,code:Tu,def:yu,fences:_u,heading:Eu,hr:Mr,html:Lu,lheading:Xl,list:Ru,newline:Ku,paragraph:es,table:Hn,text:wu},rl=te("^ *([^\\n ].*)\\n {0,3}((?:\\| *)?:?-+:? *(?:\\| *:?-+:? *)*(?:\\| *)?)(?:\\n((?:(?! *\\n|hr|heading|blockquote|code|fences|list|html).*(?:\\n|$))*)\\n*|$)").replace("hr",Mr).replace("heading"," {0,3}#{1,6}(?:\\s|$)").replace("blockquote"," {0,3}>").replace("code","(?: {4}| {0,3}	)[^\\n]").replace("fences"," {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list"," {0,3}(?:[*+-]|1[.)])[ \\t]").replace("html","</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag",ca).getRegex(),Pu={...ci,lheading:Fu,table:rl,paragraph:te(si).replace("hr",Mr).replace("heading"," {0,3}#{1,6}(?:\\s|$)").replace("|lheading","").replace("table",rl).replace("blockquote"," {0,3}>").replace("fences"," {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list"," {0,3}(?:[*+-]|1[.)])[ \\t]").replace("html","</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag",ca).getRegex()},Iu={...ci,html:te(`^ *(?:comment *(?:\\n|\\s*$)|<(tag)[\\s\\S]+?</\\1> *(?:\\n{2,}|\\s*$)|<tag(?:"[^"]*"|'[^']*'|\\s[^'"/>\\s]*)*?/?> *(?:\\n{2,}|\\s*$))`).replace("comment",ui).replace(/tag/g,"(?!(?:a|em|strong|small|s|cite|q|dfn|abbr|data|time|code|var|samp|kbd|sub|sup|i|b|u|mark|ruby|rt|rp|bdi|bdo|span|br|wbr|ins|del|img)\\b)\\w+(?!:|[^\\w\\s@]*@)\\b").getRegex(),def:/^ *\[([^\]]+)\]: *<?([^\s>]+)>?(?: +(["(][^\n]+[")]))? *(?:\n+|$)/,heading:/^(#{1,6})(.*)(?:\n+|$)/,fences:Hn,lheading:/^(.+?)\n {0,3}(=+|-+) *(?:\n+|$)/,paragraph:te(si).replace("hr",Mr).replace("heading",` *#{1,6} *[^
]`).replace("lheading",Xl).replace("|table","").replace("blockquote"," {0,3}>").replace("|fences","").replace("|list","").replace("|html","").replace("|tag","").getRegex()},zu=/^\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/,Gu=/^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/,ts=/^( {2,}|\\)\n(?!\s*$)/,vu=/^(`+|[^`])(?:(?= {2,}\n)|[\s\S]*?(?:(?=[\\<!\[`*_]|\b_|$)|[^ ](?= {2,}\n)))/,oa=/[\p{P}\p{S}]/u,oi=/[\s\p{P}\p{S}]/u,ns=/[^\s\p{P}\p{S}]/u,Nu=te(/^((?![*_])punctSpace)/,"u").replace(/punctSpace/g,oi).getRegex(),rs=/(?!~)[\p{P}\p{S}]/u,Ou=/(?!~)[\s\p{P}\p{S}]/u,Bu=/(?:[^\s\p{P}\p{S}]|~)/u,as=/(?![*_])[\p{P}\p{S}]/u,Cu=/(?![*_])[\s\p{P}\p{S}]/u,Du=/(?:[^\s\p{P}\p{S}]|[*_])/u,xu=te(/link|precode-code|html/,"g").replace("link",/\[(?:[^\[\]`]|(?<a>`+)[^`]+\k<a>(?!`))*?\]\((?:\\[\s\S]|[^\\\(\)]|\((?:\\[\s\S]|[^\\\(\)])*\))*\)/).replace("precode-",Su?"(?<!`)()":"(^^|[^`])").replace("code",/(?<b>`+)[^`]+\k<b>(?!`)/).replace("html",/<(?! )[^<>]*?>/).getRegex(),is=/^(?:\*+(?:((?!\*)punct)|[^\s*]))|^_+(?:((?!_)punct)|([^\s_]))/,Qu=te(is,"u").replace(/punct/g,oa).getRegex(),Uu=te(is,"u").replace(/punct/g,rs).getRegex(),ls="^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)punctSpace(\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|notPunctSpace(\\*+)(?=notPunctSpace)",Wu=te(ls,"gu").replace(/notPunctSpace/g,ns).replace(/punctSpace/g,oi).replace(/punct/g,oa).getRegex(),Zu=te(ls,"gu").replace(/notPunctSpace/g,Bu).replace(/punctSpace/g,Ou).replace(/punct/g,rs).getRegex(),Vu=te("^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)punctSpace(_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)","gu").replace(/notPunctSpace/g,ns).replace(/punctSpace/g,oi).replace(/punct/g,oa).getRegex(),ju=te(/^~~?(?:((?!~)punct)|[^\s~])/,"u").replace(/punct/g,as).getRegex(),$u="^[^~]+(?=[^~])|(?!~)punct(~~?)(?=[\\s]|$)|notPunctSpace(~~?)(?!~)(?=punctSpace|$)|(?!~)punctSpace(~~?)(?=notPunctSpace)|[\\s](~~?)(?!~)(?=punct)|(?!~)punct(~~?)(?!~)(?=punct)|notPunctSpace(~~?)(?=notPunctSpace)",qu=te($u,"gu").replace(/notPunctSpace/g,Du).replace(/punctSpace/g,Cu).replace(/punct/g,as).getRegex(),Yu=te(/\\(punct)/,"gu").replace(/punct/g,oa).getRegex(),Ju=te(/^<(scheme:[^\s\x00-\x1f<>]*|email)>/).replace("scheme",/[a-zA-Z][a-zA-Z0-9+.-]{1,31}/).replace("email",/[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+(@)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+(?![-_])/).getRegex(),Xu=te(ui).replace("(?:-->|$)","-->").getRegex(),ec=te("^comment|^</[a-zA-Z][\\w:-]*\\s*>|^<[a-zA-Z][\\w-]*(?:attribute)*?\\s*/?>|^<\\?[\\s\\S]*?\\?>|^<![a-zA-Z]+\\s[\\s\\S]*?>|^<!\\[CDATA\\[[\\s\\S]*?\\]\\]>").replace("comment",Xu).replace("attribute",/\s+[a-zA-Z:_][\w.:-]*(?:\s*=\s*"[^"]*"|\s*=\s*'[^']*'|\s*=\s*[^\s"'=<>`]+)?/).getRegex(),ia=/(?:\[(?:\\[\s\S]|[^\[\]\\])*\]|\\[\s\S]|`+[^`]*?`+(?!`)|[^\[\]\\`])*?/,tc=te(/^!?\[(label)\]\(\s*(href)(?:(?:[ \t]+(?:\n[ \t]*)?|\n[ \t]*)(title))?\s*\)/).replace("label",ia).replace("href",/<(?:\\.|[^\n<>\\])+>|[^ \t\n\x00-\x1f]*/).replace("title",/"(?:\\"?|[^"\\])*"|'(?:\\'?|[^'\\])*'|\((?:\\\)?|[^)\\])*\)/).getRegex(),ss=te(/^!?\[(label)\]\[(ref)\]/).replace("label",ia).replace("ref",hi).getRegex(),hs=te(/^!?\[(ref)\](?:\[\])?/).replace("ref",hi).getRegex(),nc=te("reflink|nolink(?!\\()","g").replace("reflink",ss).replace("nolink",hs).getRegex(),al=/[hH][tT][tT][pP][sS]?|[fF][tT][pP]/,fi={_backpedal:Hn,anyPunctuation:Yu,autolink:Ju,blockSkip:xu,br:ts,code:Gu,del:Hn,delLDelim:Hn,delRDelim:Hn,emStrongLDelim:Qu,emStrongRDelimAst:Wu,emStrongRDelimUnd:Vu,escape:zu,link:tc,nolink:hs,punctuation:Nu,reflink:ss,reflinkSearch:nc,tag:ec,text:vu,url:Hn},rc={...fi,link:te(/^!?\[(label)\]\((.*?)\)/).replace("label",ia).getRegex(),reflink:te(/^!?\[(label)\]\s*\[([^\]]*)\]/).replace("label",ia).getRegex()},xa={...fi,emStrongRDelimAst:Zu,emStrongLDelim:Uu,delLDelim:ju,delRDelim:qu,url:te(/^((?:protocol):\/\/|www\.)(?:[a-zA-Z0-9\-]+\.?)+[^\s<]*|^email/).replace("protocol",al).replace("email",/[A-Za-z0-9._+-]+(@)[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![-_])/).getRegex(),_backpedal:/(?:[^?!.,:;*_'"~()&]+|\([^)]*\)|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)]+(?!$))+/,del:/^(~~?)(?=[^\s~])((?:\\[\s\S]|[^\\])*?(?:\\[\s\S]|[^\s~\\]))\1(?=[^~]|$)/,text:te(/^([`~]+|[^`~])(?:(?= {2,}\n)|(?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)|[\s\S]*?(?:(?=[\\<!\[`*~_]|\b_|protocol:\/\/|www\.|$)|[^ ](?= {2,}\n)|[^a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-](?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)))/).replace("protocol",al).getRegex()},ac={...xa,br:te(ts).replace("{2,}","*").getRegex(),text:te(xa.text).replace("\\b_","\\b_| {2,}\\n").replace(/\{2,\}/g,"*").getRegex()},Cr={normal:ci,gfm:Pu,pedantic:Iu},ur={normal:fi,gfm:xa,breaks:ac,pedantic:rc},ic={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},il=t=>ic[t];function _t(t,e){if(e){if(Ve.escapeTest.test(t))return t.replace(Ve.escapeReplace,il)}else if(Ve.escapeTestNoEncode.test(t))return t.replace(Ve.escapeReplaceNoEncode,il);return t}function ll(t){try{t=encodeURI(t).replace(Ve.percentDecode,"%")}catch{return null}return t}function sl(t,e){let r=t.replace(Ve.findPipe,(c,f,b)=>{let p=!1,d=f;for(;--d>=0&&b[d]==="\\";)p=!p;return p?"|":" |"}),l=r.split(Ve.splitPipe),i=0;if(l[0].trim()||l.shift(),l.length>0&&!l.at(-1)?.trim()&&l.pop(),e)if(l.length>e)l.splice(e);else for(;l.length<e;)l.push("");for(;i<l.length;i++)l[i]=l[i].trim().replace(Ve.slashPipe,"|");return l}function cr(t,e,r){let l=t.length;if(l===0)return"";let i=0;for(;i<l&&t.charAt(l-i-1)===e;)i++;return t.slice(0,l-i)}function lc(t,e){if(t.indexOf(e[1])===-1)return-1;let r=0;for(let l=0;l<t.length;l++)if(t[l]==="\\")l++;else if(t[l]===e[0])r++;else if(t[l]===e[1]&&(r--,r<0))return l;return r>0?-2:-1}function sc(t,e=0){let r=e,l="";for(let i of t)if(i==="	"){let c=4-r%4;l+=" ".repeat(c),r+=c}else l+=i,r++;return l}function hl(t,e,r,l,i){let c=e.href,f=e.title||null,b=t[1].replace(i.other.outputLinkReplace,"$1");l.state.inLink=!0;let p={type:t[0].charAt(0)==="!"?"image":"link",raw:r,href:c,title:f,text:b,tokens:l.inlineTokens(b)};return l.state.inLink=!1,p}function hc(t,e,r){let l=t.match(r.other.indentCodeCompensation);if(l===null)return e;let i=l[1];return e.split(`
`).map(c=>{let f=c.match(r.other.beginningSpace);if(f===null)return c;let[b]=f;return b.length>=i.length?c.slice(i.length):c}).join(`
`)}var la=class{options;rules;lexer;constructor(t){this.options=t||_n}space(t){let e=this.rules.block.newline.exec(t);if(e&&e[0].length>0)return{type:"space",raw:e[0]}}code(t){let e=this.rules.block.code.exec(t);if(e){let r=e[0].replace(this.rules.other.codeRemoveIndent,"");return{type:"code",raw:e[0],codeBlockStyle:"indented",text:this.options.pedantic?r:cr(r,`
`)}}}fences(t){let e=this.rules.block.fences.exec(t);if(e){let r=e[0],l=hc(r,e[3]||"",this.rules);return{type:"code",raw:r,lang:e[2]?e[2].trim().replace(this.rules.inline.anyPunctuation,"$1"):e[2],text:l}}}heading(t){let e=this.rules.block.heading.exec(t);if(e){let r=e[2].trim();if(this.rules.other.endingHash.test(r)){let l=cr(r,"#");(this.options.pedantic||!l||this.rules.other.endingSpaceChar.test(l))&&(r=l.trim())}return{type:"heading",raw:e[0],depth:e[1].length,text:r,tokens:this.lexer.inline(r)}}}hr(t){let e=this.rules.block.hr.exec(t);if(e)return{type:"hr",raw:cr(e[0],`
`)}}blockquote(t){let e=this.rules.block.blockquote.exec(t);if(e){let r=cr(e[0],`
`).split(`
`),l="",i="",c=[];for(;r.length>0;){let f=!1,b=[],p;for(p=0;p<r.length;p++)if(this.rules.other.blockquoteStart.test(r[p]))b.push(r[p]),f=!0;else if(!f)b.push(r[p]);else break;r=r.slice(p);let d=b.join(`
`),K=d.replace(this.rules.other.blockquoteSetextReplace,`
    $1`).replace(this.rules.other.blockquoteSetextReplace2,"");l=l?`${l}
${d}`:d,i=i?`${i}
${K}`:K;let y=this.lexer.state.top;if(this.lexer.state.top=!0,this.lexer.blockTokens(K,c,!0),this.lexer.state.top=y,r.length===0)break;let g=c.at(-1);if(g?.type==="code")break;if(g?.type==="blockquote"){let F=g,T=F.raw+`
`+r.join(`
`),R=this.blockquote(T);c[c.length-1]=R,l=l.substring(0,l.length-F.raw.length)+R.raw,i=i.substring(0,i.length-F.text.length)+R.text;break}else if(g?.type==="list"){let F=g,T=F.raw+`
`+r.join(`
`),R=this.list(T);c[c.length-1]=R,l=l.substring(0,l.length-g.raw.length)+R.raw,i=i.substring(0,i.length-F.raw.length)+R.raw,r=T.substring(c.at(-1).raw.length).split(`
`);continue}}return{type:"blockquote",raw:l,tokens:c,text:i}}}list(t){let e=this.rules.block.list.exec(t);if(e){let r=e[1].trim(),l=r.length>1,i={type:"list",raw:"",ordered:l,start:l?+r.slice(0,-1):"",loose:!1,items:[]};r=l?`\\d{1,9}\\${r.slice(-1)}`:`\\${r}`,this.options.pedantic&&(r=l?r:"[*+-]");let c=this.rules.other.listItemRegex(r),f=!1;for(;t;){let p=!1,d="",K="";if(!(e=c.exec(t))||this.rules.block.hr.test(t))break;d=e[0],t=t.substring(d.length);let y=sc(e[2].split(`
`,1)[0],e[1].length),g=t.split(`
`,1)[0],F=!y.trim(),T=0;if(this.options.pedantic?(T=2,K=y.trimStart()):F?T=e[1].length+1:(T=y.search(this.rules.other.nonSpaceChar),T=T>4?1:T,K=y.slice(T),T+=e[1].length),F&&this.rules.other.blankLine.test(g)&&(d+=g+`
`,t=t.substring(g.length+1),p=!0),!p){let R=this.rules.other.nextBulletRegex(T),U=this.rules.other.hrRegex(T),$=this.rules.other.fencesBeginRegex(T),N=this.rules.other.headingBeginRegex(T),Y=this.rules.other.htmlBeginRegex(T),V=this.rules.other.blockquoteBeginRegex(T);for(;t;){let J=t.split(`
`,1)[0],X;if(g=J,this.options.pedantic?(g=g.replace(this.rules.other.listReplaceNesting,"  "),X=g):X=g.replace(this.rules.other.tabCharGlobal,"    "),$.test(g)||N.test(g)||Y.test(g)||V.test(g)||R.test(g)||U.test(g))break;if(X.search(this.rules.other.nonSpaceChar)>=T||!g.trim())K+=`
`+X.slice(T);else{if(F||y.replace(this.rules.other.tabCharGlobal,"    ").search(this.rules.other.nonSpaceChar)>=4||$.test(y)||N.test(y)||U.test(y))break;K+=`
`+g}F=!g.trim(),d+=J+`
`,t=t.substring(J.length+1),y=X.slice(T)}}i.loose||(f?i.loose=!0:this.rules.other.doubleBlankLine.test(d)&&(f=!0)),i.items.push({type:"list_item",raw:d,task:!!this.options.gfm&&this.rules.other.listIsTask.test(K),loose:!1,text:K,tokens:[]}),i.raw+=d}let b=i.items.at(-1);if(b)b.raw=b.raw.trimEnd(),b.text=b.text.trimEnd();else return;i.raw=i.raw.trimEnd();for(let p of i.items){if(this.lexer.state.top=!1,p.tokens=this.lexer.blockTokens(p.text,[]),p.task){if(p.text=p.text.replace(this.rules.other.listReplaceTask,""),p.tokens[0]?.type==="text"||p.tokens[0]?.type==="paragraph"){p.tokens[0].raw=p.tokens[0].raw.replace(this.rules.other.listReplaceTask,""),p.tokens[0].text=p.tokens[0].text.replace(this.rules.other.listReplaceTask,"");for(let K=this.lexer.inlineQueue.length-1;K>=0;K--)if(this.rules.other.listIsTask.test(this.lexer.inlineQueue[K].src)){this.lexer.inlineQueue[K].src=this.lexer.inlineQueue[K].src.replace(this.rules.other.listReplaceTask,"");break}}let d=this.rules.other.listTaskCheckbox.exec(p.raw);if(d){let K={type:"checkbox",raw:d[0]+" ",checked:d[0]!=="[ ]"};p.checked=K.checked,i.loose?p.tokens[0]&&["paragraph","text"].includes(p.tokens[0].type)&&"tokens"in p.tokens[0]&&p.tokens[0].tokens?(p.tokens[0].raw=K.raw+p.tokens[0].raw,p.tokens[0].text=K.raw+p.tokens[0].text,p.tokens[0].tokens.unshift(K)):p.tokens.unshift({type:"paragraph",raw:K.raw,text:K.raw,tokens:[K]}):p.tokens.unshift(K)}}if(!i.loose){let d=p.tokens.filter(y=>y.type==="space"),K=d.length>0&&d.some(y=>this.rules.other.anyLine.test(y.raw));i.loose=K}}if(i.loose)for(let p of i.items){p.loose=!0;for(let d of p.tokens)d.type==="text"&&(d.type="paragraph")}return i}}html(t){let e=this.rules.block.html.exec(t);if(e)return{type:"html",block:!0,raw:e[0],pre:e[1]==="pre"||e[1]==="script"||e[1]==="style",text:e[0]}}def(t){let e=this.rules.block.def.exec(t);if(e){let r=e[1].toLowerCase().replace(this.rules.other.multipleSpaceGlobal," "),l=e[2]?e[2].replace(this.rules.other.hrefBrackets,"$1").replace(this.rules.inline.anyPunctuation,"$1"):"",i=e[3]?e[3].substring(1,e[3].length-1).replace(this.rules.inline.anyPunctuation,"$1"):e[3];return{type:"def",tag:r,raw:e[0],href:l,title:i}}}table(t){let e=this.rules.block.table.exec(t);if(!e||!this.rules.other.tableDelimiter.test(e[2]))return;let r=sl(e[1]),l=e[2].replace(this.rules.other.tableAlignChars,"").split("|"),i=e[3]?.trim()?e[3].replace(this.rules.other.tableRowBlankLine,"").split(`
`):[],c={type:"table",raw:e[0],header:[],align:[],rows:[]};if(r.length===l.length){for(let f of l)this.rules.other.tableAlignRight.test(f)?c.align.push("right"):this.rules.other.tableAlignCenter.test(f)?c.align.push("center"):this.rules.other.tableAlignLeft.test(f)?c.align.push("left"):c.align.push(null);for(let f=0;f<r.length;f++)c.header.push({text:r[f],tokens:this.lexer.inline(r[f]),header:!0,align:c.align[f]});for(let f of i)c.rows.push(sl(f,c.header.length).map((b,p)=>({text:b,tokens:this.lexer.inline(b),header:!1,align:c.align[p]})));return c}}lheading(t){let e=this.rules.block.lheading.exec(t);if(e)return{type:"heading",raw:e[0],depth:e[2].charAt(0)==="="?1:2,text:e[1],tokens:this.lexer.inline(e[1])}}paragraph(t){let e=this.rules.block.paragraph.exec(t);if(e){let r=e[1].charAt(e[1].length-1)===`
`?e[1].slice(0,-1):e[1];return{type:"paragraph",raw:e[0],text:r,tokens:this.lexer.inline(r)}}}text(t){let e=this.rules.block.text.exec(t);if(e)return{type:"text",raw:e[0],text:e[0],tokens:this.lexer.inline(e[0])}}escape(t){let e=this.rules.inline.escape.exec(t);if(e)return{type:"escape",raw:e[0],text:e[1]}}tag(t){let e=this.rules.inline.tag.exec(t);if(e)return!this.lexer.state.inLink&&this.rules.other.startATag.test(e[0])?this.lexer.state.inLink=!0:this.lexer.state.inLink&&this.rules.other.endATag.test(e[0])&&(this.lexer.state.inLink=!1),!this.lexer.state.inRawBlock&&this.rules.other.startPreScriptTag.test(e[0])?this.lexer.state.inRawBlock=!0:this.lexer.state.inRawBlock&&this.rules.other.endPreScriptTag.test(e[0])&&(this.lexer.state.inRawBlock=!1),{type:"html",raw:e[0],inLink:this.lexer.state.inLink,inRawBlock:this.lexer.state.inRawBlock,block:!1,text:e[0]}}link(t){let e=this.rules.inline.link.exec(t);if(e){let r=e[2].trim();if(!this.options.pedantic&&this.rules.other.startAngleBracket.test(r)){if(!this.rules.other.endAngleBracket.test(r))return;let c=cr(r.slice(0,-1),"\\");if((r.length-c.length)%2===0)return}else{let c=lc(e[2],"()");if(c===-2)return;if(c>-1){let f=(e[0].indexOf("!")===0?5:4)+e[1].length+c;e[2]=e[2].substring(0,c),e[0]=e[0].substring(0,f).trim(),e[3]=""}}let l=e[2],i="";if(this.options.pedantic){let c=this.rules.other.pedanticHrefTitle.exec(l);c&&(l=c[1],i=c[3])}else i=e[3]?e[3].slice(1,-1):"";return l=l.trim(),this.rules.other.startAngleBracket.test(l)&&(this.options.pedantic&&!this.rules.other.endAngleBracket.test(r)?l=l.slice(1):l=l.slice(1,-1)),hl(e,{href:l&&l.replace(this.rules.inline.anyPunctuation,"$1"),title:i&&i.replace(this.rules.inline.anyPunctuation,"$1")},e[0],this.lexer,this.rules)}}reflink(t,e){let r;if((r=this.rules.inline.reflink.exec(t))||(r=this.rules.inline.nolink.exec(t))){let l=(r[2]||r[1]).replace(this.rules.other.multipleSpaceGlobal," "),i=e[l.toLowerCase()];if(!i){let c=r[0].charAt(0);return{type:"text",raw:c,text:c}}return hl(r,i,r[0],this.lexer,this.rules)}}emStrong(t,e,r=""){let l=this.rules.inline.emStrongLDelim.exec(t);if(!(!l||l[3]&&r.match(this.rules.other.unicodeAlphaNumeric))&&(!(l[1]||l[2])||!r||this.rules.inline.punctuation.exec(r))){let i=[...l[0]].length-1,c,f,b=i,p=0,d=l[0][0]==="*"?this.rules.inline.emStrongRDelimAst:this.rules.inline.emStrongRDelimUnd;for(d.lastIndex=0,e=e.slice(-1*t.length+i);(l=d.exec(e))!=null;){if(c=l[1]||l[2]||l[3]||l[4]||l[5]||l[6],!c)continue;if(f=[...c].length,l[3]||l[4]){b+=f;continue}else if((l[5]||l[6])&&i%3&&!((i+f)%3)){p+=f;continue}if(b-=f,b>0)continue;f=Math.min(f,f+b+p);let K=[...l[0]][0].length,y=t.slice(0,i+l.index+K+f);if(Math.min(i,f)%2){let F=y.slice(1,-1);return{type:"em",raw:y,text:F,tokens:this.lexer.inlineTokens(F)}}let g=y.slice(2,-2);return{type:"strong",raw:y,text:g,tokens:this.lexer.inlineTokens(g)}}}}codespan(t){let e=this.rules.inline.code.exec(t);if(e){let r=e[2].replace(this.rules.other.newLineCharGlobal," "),l=this.rules.other.nonSpaceChar.test(r),i=this.rules.other.startingSpaceChar.test(r)&&this.rules.other.endingSpaceChar.test(r);return l&&i&&(r=r.substring(1,r.length-1)),{type:"codespan",raw:e[0],text:r}}}br(t){let e=this.rules.inline.br.exec(t);if(e)return{type:"br",raw:e[0]}}del(t,e,r=""){let l=this.rules.inline.delLDelim.exec(t);if(l&&(!l[1]||!r||this.rules.inline.punctuation.exec(r))){let i=[...l[0]].length-1,c,f,b=i,p=this.rules.inline.delRDelim;for(p.lastIndex=0,e=e.slice(-1*t.length+i);(l=p.exec(e))!=null;){if(c=l[1]||l[2]||l[3]||l[4]||l[5]||l[6],!c||(f=[...c].length,f!==i))continue;if(l[3]||l[4]){b+=f;continue}if(b-=f,b>0)continue;f=Math.min(f,f+b);let d=[...l[0]][0].length,K=t.slice(0,i+l.index+d+f),y=K.slice(i,-i);return{type:"del",raw:K,text:y,tokens:this.lexer.inlineTokens(y)}}}}autolink(t){let e=this.rules.inline.autolink.exec(t);if(e){let r,l;return e[2]==="@"?(r=e[1],l="mailto:"+r):(r=e[1],l=r),{type:"link",raw:e[0],text:r,href:l,tokens:[{type:"text",raw:r,text:r}]}}}url(t){let e;if(e=this.rules.inline.url.exec(t)){let r,l;if(e[2]==="@")r=e[0],l="mailto:"+r;else{let i;do i=e[0],e[0]=this.rules.inline._backpedal.exec(e[0])?.[0]??"";while(i!==e[0]);r=e[0],e[1]==="www."?l="http://"+e[0]:l=e[0]}return{type:"link",raw:e[0],text:r,href:l,tokens:[{type:"text",raw:r,text:r}]}}}inlineText(t){let e=this.rules.inline.text.exec(t);if(e){let r=this.lexer.state.inRawBlock;return{type:"text",raw:e[0],text:e[0],escaped:r}}}},mt=class Qa{tokens;options;state;inlineQueue;tokenizer;constructor(e){this.tokens=[],this.tokens.links=Object.create(null),this.options=e||_n,this.options.tokenizer=this.options.tokenizer||new la,this.tokenizer=this.options.tokenizer,this.tokenizer.options=this.options,this.tokenizer.lexer=this,this.inlineQueue=[],this.state={inLink:!1,inRawBlock:!1,top:!0};let r={other:Ve,block:Cr.normal,inline:ur.normal};this.options.pedantic?(r.block=Cr.pedantic,r.inline=ur.pedantic):this.options.gfm&&(r.block=Cr.gfm,this.options.breaks?r.inline=ur.breaks:r.inline=ur.gfm),this.tokenizer.rules=r}static get rules(){return{block:Cr,inline:ur}}static lex(e,r){return new Qa(r).lex(e)}static lexInline(e,r){return new Qa(r).inlineTokens(e)}lex(e){e=e.replace(Ve.carriageReturn,`
`),this.blockTokens(e,this.tokens);for(let r=0;r<this.inlineQueue.length;r++){let l=this.inlineQueue[r];this.inlineTokens(l.src,l.tokens)}return this.inlineQueue=[],this.tokens}blockTokens(e,r=[],l=!1){for(this.options.pedantic&&(e=e.replace(Ve.tabCharGlobal,"    ").replace(Ve.spaceLine,""));e;){let i;if(this.options.extensions?.block?.some(f=>(i=f.call({lexer:this},e,r))?(e=e.substring(i.raw.length),r.push(i),!0):!1))continue;if(i=this.tokenizer.space(e)){e=e.substring(i.raw.length);let f=r.at(-1);i.raw.length===1&&f!==void 0?f.raw+=`
`:r.push(i);continue}if(i=this.tokenizer.code(e)){e=e.substring(i.raw.length);let f=r.at(-1);f?.type==="paragraph"||f?.type==="text"?(f.raw+=(f.raw.endsWith(`
`)?"":`
`)+i.raw,f.text+=`
`+i.text,this.inlineQueue.at(-1).src=f.text):r.push(i);continue}if(i=this.tokenizer.fences(e)){e=e.substring(i.raw.length),r.push(i);continue}if(i=this.tokenizer.heading(e)){e=e.substring(i.raw.length),r.push(i);continue}if(i=this.tokenizer.hr(e)){e=e.substring(i.raw.length),r.push(i);continue}if(i=this.tokenizer.blockquote(e)){e=e.substring(i.raw.length),r.push(i);continue}if(i=this.tokenizer.list(e)){e=e.substring(i.raw.length),r.push(i);continue}if(i=this.tokenizer.html(e)){e=e.substring(i.raw.length),r.push(i);continue}if(i=this.tokenizer.def(e)){e=e.substring(i.raw.length);let f=r.at(-1);f?.type==="paragraph"||f?.type==="text"?(f.raw+=(f.raw.endsWith(`
`)?"":`
`)+i.raw,f.text+=`
`+i.raw,this.inlineQueue.at(-1).src=f.text):this.tokens.links[i.tag]||(this.tokens.links[i.tag]={href:i.href,title:i.title},r.push(i));continue}if(i=this.tokenizer.table(e)){e=e.substring(i.raw.length),r.push(i);continue}if(i=this.tokenizer.lheading(e)){e=e.substring(i.raw.length),r.push(i);continue}let c=e;if(this.options.extensions?.startBlock){let f=1/0,b=e.slice(1),p;this.options.extensions.startBlock.forEach(d=>{p=d.call({lexer:this},b),typeof p=="number"&&p>=0&&(f=Math.min(f,p))}),f<1/0&&f>=0&&(c=e.substring(0,f+1))}if(this.state.top&&(i=this.tokenizer.paragraph(c))){let f=r.at(-1);l&&f?.type==="paragraph"?(f.raw+=(f.raw.endsWith(`
`)?"":`
`)+i.raw,f.text+=`
`+i.text,this.inlineQueue.pop(),this.inlineQueue.at(-1).src=f.text):r.push(i),l=c.length!==e.length,e=e.substring(i.raw.length);continue}if(i=this.tokenizer.text(e)){e=e.substring(i.raw.length);let f=r.at(-1);f?.type==="text"?(f.raw+=(f.raw.endsWith(`
`)?"":`
`)+i.raw,f.text+=`
`+i.text,this.inlineQueue.pop(),this.inlineQueue.at(-1).src=f.text):r.push(i);continue}if(e){let f="Infinite loop on byte: "+e.charCodeAt(0);if(this.options.silent){console.error(f);break}else throw new Error(f)}}return this.state.top=!0,r}inline(e,r=[]){return this.inlineQueue.push({src:e,tokens:r}),r}inlineTokens(e,r=[]){let l=e,i=null;if(this.tokens.links){let p=Object.keys(this.tokens.links);if(p.length>0)for(;(i=this.tokenizer.rules.inline.reflinkSearch.exec(l))!=null;)p.includes(i[0].slice(i[0].lastIndexOf("[")+1,-1))&&(l=l.slice(0,i.index)+"["+"a".repeat(i[0].length-2)+"]"+l.slice(this.tokenizer.rules.inline.reflinkSearch.lastIndex))}for(;(i=this.tokenizer.rules.inline.anyPunctuation.exec(l))!=null;)l=l.slice(0,i.index)+"++"+l.slice(this.tokenizer.rules.inline.anyPunctuation.lastIndex);let c;for(;(i=this.tokenizer.rules.inline.blockSkip.exec(l))!=null;)c=i[2]?i[2].length:0,l=l.slice(0,i.index+c)+"["+"a".repeat(i[0].length-c-2)+"]"+l.slice(this.tokenizer.rules.inline.blockSkip.lastIndex);l=this.options.hooks?.emStrongMask?.call({lexer:this},l)??l;let f=!1,b="";for(;e;){f||(b=""),f=!1;let p;if(this.options.extensions?.inline?.some(K=>(p=K.call({lexer:this},e,r))?(e=e.substring(p.raw.length),r.push(p),!0):!1))continue;if(p=this.tokenizer.escape(e)){e=e.substring(p.raw.length),r.push(p);continue}if(p=this.tokenizer.tag(e)){e=e.substring(p.raw.length),r.push(p);continue}if(p=this.tokenizer.link(e)){e=e.substring(p.raw.length),r.push(p);continue}if(p=this.tokenizer.reflink(e,this.tokens.links)){e=e.substring(p.raw.length);let K=r.at(-1);p.type==="text"&&K?.type==="text"?(K.raw+=p.raw,K.text+=p.text):r.push(p);continue}if(p=this.tokenizer.emStrong(e,l,b)){e=e.substring(p.raw.length),r.push(p);continue}if(p=this.tokenizer.codespan(e)){e=e.substring(p.raw.length),r.push(p);continue}if(p=this.tokenizer.br(e)){e=e.substring(p.raw.length),r.push(p);continue}if(p=this.tokenizer.del(e,l,b)){e=e.substring(p.raw.length),r.push(p);continue}if(p=this.tokenizer.autolink(e)){e=e.substring(p.raw.length),r.push(p);continue}if(!this.state.inLink&&(p=this.tokenizer.url(e))){e=e.substring(p.raw.length),r.push(p);continue}let d=e;if(this.options.extensions?.startInline){let K=1/0,y=e.slice(1),g;this.options.extensions.startInline.forEach(F=>{g=F.call({lexer:this},y),typeof g=="number"&&g>=0&&(K=Math.min(K,g))}),K<1/0&&K>=0&&(d=e.substring(0,K+1))}if(p=this.tokenizer.inlineText(d)){e=e.substring(p.raw.length),p.raw.slice(-1)!=="_"&&(b=p.raw.slice(-1)),f=!0;let K=r.at(-1);K?.type==="text"?(K.raw+=p.raw,K.text+=p.text):r.push(p);continue}if(e){let K="Infinite loop on byte: "+e.charCodeAt(0);if(this.options.silent){console.error(K);break}else throw new Error(K)}}return r}},sa=class{options;parser;constructor(t){this.options=t||_n}space(t){return""}code({text:t,lang:e,escaped:r}){let l=(e||"").match(Ve.notSpaceStart)?.[0],i=t.replace(Ve.endingNewline,"")+`
`;return l?'<pre><code class="language-'+_t(l)+'">'+(r?i:_t(i,!0))+`</code></pre>
`:"<pre><code>"+(r?i:_t(i,!0))+`</code></pre>
`}blockquote({tokens:t}){return`<blockquote>
${this.parser.parse(t)}</blockquote>
`}html({text:t}){return t}def(t){return""}heading({tokens:t,depth:e}){return`<h${e}>${this.parser.parseInline(t)}</h${e}>
`}hr(t){return`<hr>
`}list(t){let e=t.ordered,r=t.start,l="";for(let f=0;f<t.items.length;f++){let b=t.items[f];l+=this.listitem(b)}let i=e?"ol":"ul",c=e&&r!==1?' start="'+r+'"':"";return"<"+i+c+`>
`+l+"</"+i+`>
`}listitem(t){return`<li>${this.parser.parse(t.tokens)}</li>
`}checkbox({checked:t}){return"<input "+(t?'checked="" ':"")+'disabled="" type="checkbox"> '}paragraph({tokens:t}){return`<p>${this.parser.parseInline(t)}</p>
`}table(t){let e="",r="";for(let i=0;i<t.header.length;i++)r+=this.tablecell(t.header[i]);e+=this.tablerow({text:r});let l="";for(let i=0;i<t.rows.length;i++){let c=t.rows[i];r="";for(let f=0;f<c.length;f++)r+=this.tablecell(c[f]);l+=this.tablerow({text:r})}return l&&(l=`<tbody>${l}</tbody>`),`<table>
<thead>
`+e+`</thead>
`+l+`</table>
`}tablerow({text:t}){return`<tr>
${t}</tr>
`}tablecell(t){let e=this.parser.parseInline(t.tokens),r=t.header?"th":"td";return(t.align?`<${r} align="${t.align}">`:`<${r}>`)+e+`</${r}>
`}strong({tokens:t}){return`<strong>${this.parser.parseInline(t)}</strong>`}em({tokens:t}){return`<em>${this.parser.parseInline(t)}</em>`}codespan({text:t}){return`<code>${_t(t,!0)}</code>`}br(t){return"<br>"}del({tokens:t}){return`<del>${this.parser.parseInline(t)}</del>`}link({href:t,title:e,tokens:r}){let l=this.parser.parseInline(r),i=ll(t);if(i===null)return l;t=i;let c='<a href="'+t+'"';return e&&(c+=' title="'+_t(e)+'"'),c+=">"+l+"</a>",c}image({href:t,title:e,text:r,tokens:l}){l&&(r=this.parser.parseInline(l,this.parser.textRenderer));let i=ll(t);if(i===null)return _t(r);t=i;let c=`<img src="${t}" alt="${_t(r)}"`;return e&&(c+=` title="${_t(e)}"`),c+=">",c}text(t){return"tokens"in t&&t.tokens?this.parser.parseInline(t.tokens):"escaped"in t&&t.escaped?t.text:_t(t.text)}},di=class{strong({text:t}){return t}em({text:t}){return t}codespan({text:t}){return t}del({text:t}){return t}html({text:t}){return t}text({text:t}){return t}link({text:t}){return""+t}image({text:t}){return""+t}br(){return""}checkbox({raw:t}){return t}},bt=class Ua{options;renderer;textRenderer;constructor(e){this.options=e||_n,this.options.renderer=this.options.renderer||new sa,this.renderer=this.options.renderer,this.renderer.options=this.options,this.renderer.parser=this,this.textRenderer=new di}static parse(e,r){return new Ua(r).parse(e)}static parseInline(e,r){return new Ua(r).parseInline(e)}parse(e){let r="";for(let l=0;l<e.length;l++){let i=e[l];if(this.options.extensions?.renderers?.[i.type]){let f=i,b=this.options.extensions.renderers[f.type].call({parser:this},f);if(b!==!1||!["space","hr","heading","code","table","blockquote","list","html","def","paragraph","text"].includes(f.type)){r+=b||"";continue}}let c=i;switch(c.type){case"space":{r+=this.renderer.space(c);break}case"hr":{r+=this.renderer.hr(c);break}case"heading":{r+=this.renderer.heading(c);break}case"code":{r+=this.renderer.code(c);break}case"table":{r+=this.renderer.table(c);break}case"blockquote":{r+=this.renderer.blockquote(c);break}case"list":{r+=this.renderer.list(c);break}case"checkbox":{r+=this.renderer.checkbox(c);break}case"html":{r+=this.renderer.html(c);break}case"def":{r+=this.renderer.def(c);break}case"paragraph":{r+=this.renderer.paragraph(c);break}case"text":{r+=this.renderer.text(c);break}default:{let f='Token with "'+c.type+'" type was not found.';if(this.options.silent)return console.error(f),"";throw new Error(f)}}}return r}parseInline(e,r=this.renderer){let l="";for(let i=0;i<e.length;i++){let c=e[i];if(this.options.extensions?.renderers?.[c.type]){let b=this.options.extensions.renderers[c.type].call({parser:this},c);if(b!==!1||!["escape","html","link","image","strong","em","codespan","br","del","text"].includes(c.type)){l+=b||"";continue}}let f=c;switch(f.type){case"escape":{l+=r.text(f);break}case"html":{l+=r.html(f);break}case"link":{l+=r.link(f);break}case"image":{l+=r.image(f);break}case"checkbox":{l+=r.checkbox(f);break}case"strong":{l+=r.strong(f);break}case"em":{l+=r.em(f);break}case"codespan":{l+=r.codespan(f);break}case"br":{l+=r.br(f);break}case"del":{l+=r.del(f);break}case"text":{l+=r.text(f);break}default:{let b='Token with "'+f.type+'" type was not found.';if(this.options.silent)return console.error(b),"";throw new Error(b)}}}return l}},dr=class{options;block;constructor(t){this.options=t||_n}static passThroughHooks=new Set(["preprocess","postprocess","processAllTokens","emStrongMask"]);static passThroughHooksRespectAsync=new Set(["preprocess","postprocess","processAllTokens"]);preprocess(t){return t}postprocess(t){return t}processAllTokens(t){return t}emStrongMask(t){return t}provideLexer(){return this.block?mt.lex:mt.lexInline}provideParser(){return this.block?bt.parse:bt.parseInline}},us=class{defaults=ii();options=this.setOptions;parse=this.parseMarkdown(!0);parseInline=this.parseMarkdown(!1);Parser=bt;Renderer=sa;TextRenderer=di;Lexer=mt;Tokenizer=la;Hooks=dr;constructor(...t){this.use(...t)}walkTokens(t,e){let r=[];for(let l of t)switch(r=r.concat(e.call(this,l)),l.type){case"table":{let i=l;for(let c of i.header)r=r.concat(this.walkTokens(c.tokens,e));for(let c of i.rows)for(let f of c)r=r.concat(this.walkTokens(f.tokens,e));break}case"list":{let i=l;r=r.concat(this.walkTokens(i.items,e));break}default:{let i=l;this.defaults.extensions?.childTokens?.[i.type]?this.defaults.extensions.childTokens[i.type].forEach(c=>{let f=i[c].flat(1/0);r=r.concat(this.walkTokens(f,e))}):i.tokens&&(r=r.concat(this.walkTokens(i.tokens,e)))}}return r}use(...t){let e=this.defaults.extensions||{renderers:{},childTokens:{}};return t.forEach(r=>{let l={...r};if(l.async=this.defaults.async||l.async||!1,r.extensions&&(r.extensions.forEach(i=>{if(!i.name)throw new Error("extension name required");if("renderer"in i){let c=e.renderers[i.name];c?e.renderers[i.name]=function(...f){let b=i.renderer.apply(this,f);return b===!1&&(b=c.apply(this,f)),b}:e.renderers[i.name]=i.renderer}if("tokenizer"in i){if(!i.level||i.level!=="block"&&i.level!=="inline")throw new Error("extension level must be 'block' or 'inline'");let c=e[i.level];c?c.unshift(i.tokenizer):e[i.level]=[i.tokenizer],i.start&&(i.level==="block"?e.startBlock?e.startBlock.push(i.start):e.startBlock=[i.start]:i.level==="inline"&&(e.startInline?e.startInline.push(i.start):e.startInline=[i.start]))}"childTokens"in i&&i.childTokens&&(e.childTokens[i.name]=i.childTokens)}),l.extensions=e),r.renderer){let i=this.defaults.renderer||new sa(this.defaults);for(let c in r.renderer){if(!(c in i))throw new Error(`renderer '${c}' does not exist`);if(["options","parser"].includes(c))continue;let f=c,b=r.renderer[f],p=i[f];i[f]=(...d)=>{let K=b.apply(i,d);return K===!1&&(K=p.apply(i,d)),K||""}}l.renderer=i}if(r.tokenizer){let i=this.defaults.tokenizer||new la(this.defaults);for(let c in r.tokenizer){if(!(c in i))throw new Error(`tokenizer '${c}' does not exist`);if(["options","rules","lexer"].includes(c))continue;let f=c,b=r.tokenizer[f],p=i[f];i[f]=(...d)=>{let K=b.apply(i,d);return K===!1&&(K=p.apply(i,d)),K}}l.tokenizer=i}if(r.hooks){let i=this.defaults.hooks||new dr;for(let c in r.hooks){if(!(c in i))throw new Error(`hook '${c}' does not exist`);if(["options","block"].includes(c))continue;let f=c,b=r.hooks[f],p=i[f];dr.passThroughHooks.has(c)?i[f]=d=>{if(this.defaults.async&&dr.passThroughHooksRespectAsync.has(c))return(async()=>{let y=await b.call(i,d);return p.call(i,y)})();let K=b.call(i,d);return p.call(i,K)}:i[f]=(...d)=>{if(this.defaults.async)return(async()=>{let y=await b.apply(i,d);return y===!1&&(y=await p.apply(i,d)),y})();let K=b.apply(i,d);return K===!1&&(K=p.apply(i,d)),K}}l.hooks=i}if(r.walkTokens){let i=this.defaults.walkTokens,c=r.walkTokens;l.walkTokens=function(f){let b=[];return b.push(c.call(this,f)),i&&(b=b.concat(i.call(this,f))),b}}this.defaults={...this.defaults,...l}}),this}setOptions(t){return this.defaults={...this.defaults,...t},this}lexer(t,e){return mt.lex(t,e??this.defaults)}parser(t,e){return bt.parse(t,e??this.defaults)}parseMarkdown(t){return(e,r)=>{let l={...r},i={...this.defaults,...l},c=this.onError(!!i.silent,!!i.async);if(this.defaults.async===!0&&l.async===!1)return c(new Error("marked(): The async option was set to true by an extension. Remove async: false from the parse options object to return a Promise."));if(typeof e>"u"||e===null)return c(new Error("marked(): input parameter is undefined or null"));if(typeof e!="string")return c(new Error("marked(): input parameter is of type "+Object.prototype.toString.call(e)+", string expected"));if(i.hooks&&(i.hooks.options=i,i.hooks.block=t),i.async)return(async()=>{let f=i.hooks?await i.hooks.preprocess(e):e,b=await(i.hooks?await i.hooks.provideLexer():t?mt.lex:mt.lexInline)(f,i),p=i.hooks?await i.hooks.processAllTokens(b):b;i.walkTokens&&await Promise.all(this.walkTokens(p,i.walkTokens));let d=await(i.hooks?await i.hooks.provideParser():t?bt.parse:bt.parseInline)(p,i);return i.hooks?await i.hooks.postprocess(d):d})().catch(c);try{i.hooks&&(e=i.hooks.preprocess(e));let f=(i.hooks?i.hooks.provideLexer():t?mt.lex:mt.lexInline)(e,i);i.hooks&&(f=i.hooks.processAllTokens(f)),i.walkTokens&&this.walkTokens(f,i.walkTokens);let b=(i.hooks?i.hooks.provideParser():t?bt.parse:bt.parseInline)(f,i);return i.hooks&&(b=i.hooks.postprocess(b)),b}catch(f){return c(f)}}}onError(t,e){return r=>{if(r.message+=`
Please report this to https://github.com/markedjs/marked.`,t){let l="<p>An error occurred:</p><pre>"+_t(r.message+"",!0)+"</pre>";return e?Promise.resolve(l):l}if(e)return Promise.reject(r);throw r}}},Tn=new us;function de(t,e){return Tn.parse(t,e)}de.options=de.setOptions=function(t){return Tn.setOptions(t),de.defaults=Tn.defaults,Yl(de.defaults),de};de.getDefaults=ii;de.defaults=_n;de.use=function(...t){return Tn.use(...t),de.defaults=Tn.defaults,Yl(de.defaults),de};de.walkTokens=function(t,e){return Tn.walkTokens(t,e)};de.parseInline=Tn.parseInline;de.Parser=bt;de.parser=bt.parse;de.Renderer=sa;de.TextRenderer=di;de.Lexer=mt;de.lexer=mt.lex;de.Tokenizer=la;de.Hooks=dr;de.parse=de;de.options;de.setOptions;de.use;de.walkTokens;de.parseInline;bt.parse;mt.lex;function Dr(t){return t.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;")}function ul(t){try{return uc(t)}catch{return{html:"<p>Vorschau nicht möglich. Der Markdown-Text bleibt erhalten.</p>",targets:[]}}}function uc(t){const e=[],r=new us({extensions:[{name:"wiki",level:"inline",start(i){return i.indexOf("[[")},tokenizer(i){const c=/^\[\[([^\[\]\n]{1,160})\]\]/.exec(i);if(c?.[1].trim())return{type:"wiki",raw:c[0],text:c[1].trim()}},renderer(i){return e.push(i.text),'<button type="button" data-wiki="'+(e.length-1)+'">'+Dr(i.text)+"</button>"}}],renderer:{html:i=>Dr(i.text),image:i=>Dr(i.text),link(i){const c=this.parser.parseInline(i.tokens);return/^https?:\/\//i.test(i.href)?'<a rel="noopener noreferrer" target="_blank" href="'+Dr(i.href)+'">'+c+"</a>":c}}});return{html:Hu.sanitize(r.parse(t,{async:!1}),{ALLOWED_TAGS:["p","br","strong","em","del","ul","ol","li","pre","code","blockquote","hr","h1","h2","h3","h4","h5","h6","table","thead","tbody","th","td","tr","button","a"],ALLOWED_ATTR:["data-wiki","type","href","rel","target"],ALLOW_DATA_ATTR:!1,ALLOW_ARIA_ATTR:!1}),targets:e}}function cs(){return o("div",{class:"brand",children:[o(wl,{size:29,strokeWidth:1.7}),"diary"]})}function Wa({label:t,login:e,confirm:r}){const[l,i]=ee(!1);return o("label",{children:[t,o("span",{class:"control",children:[o(ih,{}),o("input",{type:l?"text":"password",required:!0,name:e?"password":void 0,id:e?"login-password":r?"confirm":"password",autoComplete:e?"current-password":"off",spellcheck:!1,autoCapitalize:"off",placeholder:"••••••••••••","aria-label":t}),o("button",{type:"button",class:"icon","aria-label":l?"Passwort verbergen":"Passwort anzeigen",onClick:()=>i(!l),children:l?o(th,{}):o(nh,{})})]})]})}function Za(t,e=!1){return t.querySelector(e?"#confirm":"#password").value}function os(t,e){const r=document.createElement("a");r.download=t,r.href=URL.createObjectURL(new Blob([e],{type:typeof e=="string"?"text/markdown;charset=utf-8":"application/octet-stream"})),r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),3e4)}function Va(t){os("diary-"+new Date().toISOString().replace(/[:.]/g,"-")+".diary",t)}function fs(t){return t instanceof Error?t.message:"Vorgang fehlgeschlagen."}function Jt(t){return t.toLowerCase()}function cc({book:t,focus:e}){const r=t.notes(),[l,i]=ee(),[c,f]=ee(""),[b,p]=ee(""),[d,K]=ee(!1),[y,g]=ee(),[F,T]=ee(""),R=r.find(P=>P.id===l)??r[0],U=r.filter(P=>(!b||P.folder===b)&&(!c||Jt(P.title+`
`+P.body).includes(Jt(c)))),$=Array.from(new Set(r.map(P=>P.folder).filter(Boolean))),N=R&&r.filter(P=>P!==R&&P.body.includes("[[")&&ul(P.body).targets.some(W=>Jt(W)===Jt(R.title)));function Y(P){i(P),K(!1),g(void 0),T(""),p(""),f("")}Ga(()=>{e&&document.querySelector("#search")?.focus()},[e]);function V(P){const W=r.find(re=>Jt(re.title)===Jt(P));W?Y(W.id):g({title:P})}async function J(P){if(P){if(P.size>4*1024*1024)return T("Markdown-Datei größer als 4 MiB.");try{const W=new TextDecoder("utf-8",{fatal:!0}).decode(await P.arrayBuffer());if(W.includes("\0"))throw Error();g({title:P.name.replace(/\.md$/i,"").slice(0,160),body:W})}catch{T("Keine lesbare UTF-8-Datei.")}}}const X=d&&R?ul(R.body):void 0;return o("div",{class:"notes",children:[o("section",{class:"panel stack",children:[o("span",{class:"control",children:[o(sh,{}),o("input",{autoComplete:"off",type:"search",id:"search","aria-label":"Notizen durchsuchen",placeholder:"Suchen …",value:c,onInput:P=>f(P.currentTarget.value)})]}),$.length>0&&o("select",{"aria-label":"Ordner filtern",value:b,onChange:P=>p(P.currentTarget.value),children:[o("option",{value:"",children:"Alle Ordner"}),$.map(P=>o("option",{children:P}))]}),o("div",{class:"row",children:[o("button",{class:"primary grow",onClick:()=>g({}),children:[o(Pl,{}),"Neue Notiz"]}),o("label",{class:"file icon",title:"Markdown importieren",children:[o(ei,{}),o("input",{"aria-label":"Markdown importieren",type:"file",accept:".md,text/markdown",onChange:P=>{J(P.currentTarget.files?.[0]),P.currentTarget.value=""}})]})]}),F&&o("p",{role:"alert",children:F}),o("div",{class:"list",children:[U.map(P=>o("button",{"aria-pressed":R?.id===P.id&&!y,onClick:()=>Y(P.id),children:[o(Rl,{}),o("span",{children:[P.title,P.folder&&o("small",{children:P.folder})]})]},P.id)),!U.length&&o("small",{children:r.length?"Keine Treffer":"Noch keine Notizen"})]})]}),y?o("form",{autoComplete:"off",class:"panel stack",onSubmit:P=>{P.preventDefault();const W=new FormData(P.currentTarget),re=String(W.get("title")).trim();if(!re||/[\[\]]/.test(re))return T("Titel ohne eckige Klammern eingeben.");if(r.some(pe=>pe.id!==y.id&&Jt(pe.title)===Jt(re)))return T("Diesen Titel gibt es schon.");const Se=t.saveNote(re,String(W.get("folder")).trim(),y.body??"",y.id);Se&&Y(Se)},children:[o("h2",{children:y.id?"Notiz umbenennen":"Neue Notiz"}),o("label",{children:["Titel",o("input",{name:"title",autoFocus:!0,required:!0,maxLength:160,defaultValue:y.title})]}),o("label",{children:["Ordner (optional)",o("input",{name:"folder",list:"folders",maxLength:80,defaultValue:y.folder})]}),o("datalist",{id:"folders",children:$.map(P=>o("option",{value:P}))}),y.id&&o("small",{children:"Vorhandene Wikilinks behalten ihren bisherigen Zielnamen."}),o("div",{class:"row",children:[o("button",{class:"primary",children:"Speichern"}),o("button",{type:"button",onClick:()=>{g(void 0),T("")},children:"Abbrechen"})]})]},y.title):R?o("section",{class:"panel stack",children:[o("div",{class:"row wrap",children:[o("h2",{class:"grow",children:R.title}),o("button",{class:"icon","aria-label":"Notiz umbenennen",onClick:()=>g(R),children:o(Al,{})}),o("button",{class:"icon","aria-label":"Markdown exportieren",onClick:()=>os(R.title.replace(/[^\p{L}\p{N} ._-]/gu,"_")+".md",R.body),children:o(yl,{})}),o("button",{class:"icon","aria-label":"Notiz löschen",onClick:()=>{confirm("„"+R.title+"“ wirklich löschen?")&&t.deleteNote(R.id)},children:o(uh,{})})]}),o("div",{class:"options",children:[o("button",{"aria-pressed":!d,onClick:()=>K(!1),children:"Schreiben"}),o("button",{"aria-pressed":d,onClick:()=>K(!0),children:"Vorschau"})]}),X?o("article",{onClick:P=>{const W=P.target.closest("button")?.dataset.wiki;W!==void 0&&V(X.targets[Number(W)])},dangerouslySetInnerHTML:{__html:X.html||"<p>Diese Notiz ist leer.</p>"}}):o("textarea",{autoComplete:"off",class:"editor","aria-label":"Markdown",placeholder:"Markdown schreiben und mit [[Titel]] verlinken …",value:R.body,onInput:P=>t.saveNote(R.title,R.folder,P.currentTarget.value,R.id)}),N?.length?o("div",{class:"row wrap",children:[o("small",{children:"Rückverweise"}),N.map(P=>o("button",{onClick:()=>Y(P.id),children:P.title}))]}):null]},R.id):o("section",{class:"panel stack",children:[o("h2",{children:"Platz für deine Gedanken"}),o("p",{children:"Lege eine Notiz an oder importiere eine Markdown-Datei. Verknüpfe Notizen mit [[Titel]] und öffne den Link in der Vorschau."})]})]})}function Aa(t,e,r,l,i){return Array.from({length:t},(c,f)=>{const b=f/t*620-10,p=Math.abs(b-313)/310,d=r*(.25+.75*Math.abs(Math.sin(i*f+3)))*(.2+p);return o("use",{href:"#fir",fill:l,transform:`translate(${b} ${e-p*p*55}) scale(${d})`})})}function oc(){return o("svg",{class:"landscape",viewBox:"0 0 600 600",preserveAspectRatio:"xMidYMid slice","aria-hidden":"true",children:[o("defs",{children:[o("radialGradient",{id:"aura",children:[o("stop",{"stop-color":"#fff5c3","stop-opacity":".6"}),o("stop",{offset:"1","stop-color":"#ffe4a9","stop-opacity":"0"})]}),o("linearGradient",{id:"sky",x2:"0",y2:"1",children:[o("stop",{"stop-color":"#171d4e"}),o("stop",{offset:".37","stop-color":"#747bd9"}),o("stop",{offset:".65","stop-color":"#f6ce92"})]}),o("linearGradient",{id:"lake",x2:"0",y2:"1",children:[o("stop",{"stop-color":"#a7abed"}),o("stop",{offset:"1","stop-color":"#292f6a"})]}),o("path",{id:"fir",d:"M0 -100L-4 -80 -2 -82 -8 -65 -4 -68 -12 -51 -6 -54 -16 -37 -10 -40 -18 -23 -11 -26 -22 -8 -2 -12 -2 0 2 0 2 -12 21 -9 12 -28 18 -25 9 -42 15 -38 6 -56 11 -52 4 -70 8 -67 2 -83 4 -80Z"}),o("filter",{id:"grain",children:o("feTurbulence",{type:"fractalNoise",baseFrequency:".7",numOctaves:"3",stitchTiles:"stitch"})})]}),o("rect",{width:"600",height:"600",fill:"url(#sky)"}),Array.from({length:76},(t,e)=>o("circle",{cx:e*137%600,cy:e*e*73%241,r:e%4*.32+.35,fill:"#f0f5ff",opacity:".7"})),o("path",{fill:"#9d9cdb",d:"M0 302L111 220 166 271 189 260 264 322 364 246 403 275 468 221 600 288V423H0Z"}),o("path",{fill:"#6469b6",d:"M0 293L59 238 92 255 172 186 195 210 207 216 280 288 307 295 372 342 471 251 600 291V423H0Z"}),o("path",{fill:"#d4cff1",d:"M92 255L172 186 195 210 207 216 244 253 190 222 170 199 174 221 152 215 123 248 137 221Z"}),o("path",{fill:"#454e96",d:"M0 242L99 293 119 289 219 342 270 367 370 321 390 315 521 236 600 242V425H0Z"}),o("path",{fill:"#333e81",d:"M0 294Q168 340 297 403Q449 330 600 294V420H0Z"}),Aa(135,416,.65,"#333e81",71),o("path",{d:"M0 416Q300 399 600 416V600H0Z",fill:"url(#lake)"}),Array.from({length:88},(t,e)=>o("path",{stroke:e%4?"#d7d8fc":"#ffe3ab",opacity:".46",d:`M${e*131%500+42} ${415+e*e*7%180}h${7+e%36}`})),o("path",{fill:"#202858",d:"M0 335L95 377 198 411 264 437 0 447ZM600 310L492 384 358 424 600 436Z"}),Aa(88,424,1.15,"#202858",17),o("path",{fill:"#10183e",d:"M0 373L117 427 151 459 222 473 0 512ZM600 350L469 446 417 458 600 473Z"}),Aa(45,445,1.8,"#10183e",184),o("path",{fill:"#0b1130",d:"M0 470L136 502 195 549 291 574 384 595 472 526 600 476V600H0Z"}),o("g",{fill:"#0b1130",children:[58,110,162,454,508,552].map((t,e)=>o("use",{href:"#fir",transform:`translate(${t} 556) scale(${[3,2.4,1.3,1.1,2.4,3.8][e]})`}))}),o("g",{transform:"translate(368 223)",children:[o("circle",{r:"125",fill:"url(#aura)"}),o("circle",{r:"33",fill:"#fff4cc"}),o("path",{d:"M-25 -5q-5 15 13 21l8 9 -9 -1q-17 -9 -12 -29M4 -24q12 -1 16 9l-9 -4 -7 4Z",fill:"#f3e5b7"})]}),o("rect",{width:"600",height:"600",filter:"url(#grain)",opacity:".14"})]})}function xn(t=new Date){return[String(t.getFullYear()).padStart(4,"0"),String(t.getMonth()+1).padStart(2,"0"),String(t.getDate()).padStart(2,"0")].join("-")}function Qn(t){return new Date((t.length===11?"+0":"")+t+"T12:00:00")}function Cn(t,e){const r=Qn(t);return r.setDate(r.getDate()+e),xn(r)}const fc=new Intl.DateTimeFormat("de-DE",{dateStyle:"long"});function Pa(t,e){return Qn(t).toLocaleDateString("de-DE",e)}function cl(t,e){return t.name+" · "+(t.kind==="text"?"Text vorhanden":e===void 0?"Offen":e?"Ja":"Nein")}function dc({book:t,day:e,select:r,fields:l}){const[i,c]=ee(e.slice(0,7)),f=i+"-01",b=Cn(f,-((Qn(f).getDay()+6)%7)),p=t.fields(),d=t.markers(b,Cn(b,41)),K=new Map(t.answers(e).map(T=>[T.field,T.value])),y=xn(),g=T=>{!/^\d{4}-\d\d-\d\d$/.test(T)||T<"1000-01-01"||T>"9999-12-31"||(r(T),c(T.slice(0,7)))};function F(T){const R=Qn(f);R.setMonth(R.getMonth()+T),R.getFullYear()>=1e3&&R.getFullYear()<=9999&&c(xn(R).slice(0,7))}return Wr(()=>{function T(R){if(!(document.querySelector(".workspace[inert]")||R.target.closest("input,textarea,select,[contenteditable]")||R.ctrlKey||R.metaKey||R.altKey)){if(R.key==="ArrowLeft"||R.key==="ArrowRight"){R.preventDefault();const U=R.key==="ArrowLeft"?-1:1;R.shiftKey?F(U):g(Cn(e,U))}R.key.toLowerCase()==="h"&&g(xn())}}return window.addEventListener("keydown",T),()=>window.removeEventListener("keydown",T)},[e,i]),o("div",{class:"journal",children:[o("section",{class:"panel calendar","aria-label":"Monatskalender",children:[o("div",{class:"banner",children:[o(oc,{}),o("div",{class:"row",children:[o("h2",{children:Pa(f,{month:"long",year:"numeric"})}),o("button",{class:"icon","aria-label":"Voriger Monat",onClick:()=>F(-1),children:o(vi,{})}),o("button",{class:"icon","aria-label":"Nächster Monat",onClick:()=>F(1),children:o(Gi,{})})]})]}),o("div",{class:"grid",children:[["Mo","Di","Mi","Do","Fr","Sa","So"].map(T=>o("b",{children:T})),Array.from({length:42},(T,R)=>{const U=Cn(b,R),$=p.flatMap(Y=>{const V=d.get(U+"/"+Y.id),J=wh(Y,V);return J?[{symbol:J,label:cl(Y,V?V!=="no":void 0)}]:[]}),N=[fc.format(Qn(U)),...$.map(Y=>Y.label)].join(", ");return o("button",{class:"day"+(U.startsWith(i)?"":" outside"),title:N,"aria-label":N,"aria-pressed":U===e,"aria-current":U===y?"date":void 0,onClick:()=>g(U),children:[o("span",{children:Qn(U).getDate()}),o("small",{children:[$.slice(0,3).map(Y=>Y.symbol).join(""),$.length>3&&"+"]})]})})]}),o("div",{class:"dates row",children:[o(Js,{}),o("input",{"aria-label":"Datum auswählen",type:"date",value:e,min:"1000-01-01",max:"9999-12-31",onChange:T=>g(T.currentTarget.value)}),o("button",{onClick:()=>g(xn()),children:"Heute"})]}),o("details",{children:[o("summary",{children:"Kalenderzeichen"}),o("p",{children:"Der Ring markiert heute, die gefüllte Fläche den gewählten Tag. Ein + zeigt weitere Zeichen an."}),p.flatMap(T=>[T.yes,T.no,T.archived?"":T.empty_icon].map((R,U)=>R&&o("p",{children:[o("strong",{children:[R," ",gr[R]]})," · ",cl(T,U===2?void 0:U===0)]})))]})]}),o("section",{class:"panel entry",children:[o("div",{class:"row heading",children:[o("div",{class:"grow",children:[o("small",{children:[e===y?"Heute · ":"",Pa(e,{weekday:"long"})]}),o("h2",{children:Pa(e,{day:"numeric",month:"long",year:"numeric"})})]}),o("button",{class:"icon","aria-label":"Voriger Tag",onClick:()=>g(Cn(e,-1)),children:o(vi,{})}),o("button",{class:"icon","aria-label":"Nächster Tag",onClick:()=>g(Cn(e,1)),children:o(Gi,{})})]}),o("label",{children:[o("span",{children:[o(rh,{}),"Tagesrückblick"]}),o("textarea",{autoComplete:"off",rows:4,value:t.entry(e),placeholder:"Was möchtest du festhalten?",onInput:T=>t.setEntry(e,T.currentTarget.value)})]}),p.filter(T=>!T.archived).map(T=>{const R=K.get(T.id)??"";return T.kind==="text"?o("label",{children:[o("span",{children:[o(hh,{}),T.name]}),o("textarea",{autoComplete:"off",rows:2,placeholder:"Text eintragen …",value:R,onInput:U=>t.answer(e,T,U.currentTarget.value)})]},T.id):o("div",{class:"question",role:"group","aria-label":T.name,children:[o("span",{children:[o(lh,{}),T.name]}),o("div",{class:"options",children:[["","Offen"],["yes","Ja"],["no","Nein"]].map(([U,$])=>o("button",{"aria-pressed":R===U,onClick:()=>t.answer(e,T,U),children:$}))})]},T.id)}),p.filter(T=>T.archived&&K.has(T.id)).map(T=>o("div",{class:"archived",children:[o("small",{children:[T.name," · archiviert"]}),o("p",{children:T.kind==="text"?K.get(T.id):K.get(T.id)==="yes"?"Ja":"Nein"})]})),o("button",{class:"plain",onClick:l,children:[o(Il,{}),"Felder anpassen"]})]},e)]})}const ol={Tagebuch:wl,Notizen:Rl,Felder:Il,Sicherung:ah};function pc({vault:t,user:e,csrf:r,leave:l,replace:i}){const[c,f]=ee(!1),b=El(!1),[p,d]=ee(),{book:K,secret:y}=t,[g]=ee(()=>new Hh(K,y,Ol(e),r,t.revision,t.draft,t.initial)),[F,T]=ee("Tagebuch"),[R,U]=ee(0),[$,N]=ee(xn()),[Y,V]=ee(g.status),[J,X]=ee(!1),[P,W]=ee("");Wr(()=>{K.changed=g.change,K.rejected=D=>{W(D),V(g.status),window.scrollTo(0,0)},g.notify=()=>V(g.status),(!t.revision||t.draft||t.restored)&&(g.change(),g.flush());function G(D){(D.ctrlKey||D.metaKey)&&D.key.toLowerCase()==="k"&&!document.querySelector(".workspace[inert]")&&(D.preventDefault(),T("Notizen"),U(Ce=>Ce+1))}function C(D){!g.status.clean&&!g.status.local&&(D.preventDefault(),D.returnValue=!0)}function se(){document.hidden&&g.flush()}function _e(){g.flush(!0)}return window.addEventListener("keydown",G),window.addEventListener("beforeunload",C),window.addEventListener("online",_e),document.addEventListener("visibilitychange",se),()=>{window.removeEventListener("keydown",G),window.removeEventListener("beforeunload",C),window.removeEventListener("online",_e),document.removeEventListener("visibilitychange",se),g.close()}},[g]),Wr(()=>{let C=Date.now()+6e5,se;const _e=new BroadcastChannel("diary-lock");function D(Oe){if(!b.current){if(Date.now()>=C||Oe?.type==="message"){b.current=!0,W(""),f(!0);return}Oe?.isTrusted&&["keydown","pointerdown","input","wheel"].includes(Oe.type)&&(C=Date.now()+6e5),clearTimeout(se),se=window.setTimeout(D,C-Date.now())}}const Ce=["keydown","pointerdown","input","wheel","focus","pageshow"];return Ce.forEach(Oe=>window.addEventListener(Oe,D,!0)),document.addEventListener("visibilitychange",D),_e.onmessage=D,D(),()=>{clearTimeout(se),Ce.forEach(Oe=>window.removeEventListener(Oe,D,!0)),document.removeEventListener("visibilitychange",D),_e.close()}},[]),Wr(()=>{if(!c||J||p)return;let G=!0;return(async()=>{const C=await g.flush(!0);if(G)if(C.clean||C.local)l(!1,!1);else{const se=await g.backup();G&&(g.close(),d(se))}})().catch(()=>W("Sicherung fehlgeschlagen. Tab offen lassen und erneut versuchen.")),()=>{G=!1}},[c,J,p]);async function re(G){if(!J){X(!0),W("");try{await G()}catch(C){W(fs(C))}finally{X(!1)}}}async function Se(){Va(await g.backup())}function pe(G){re(async()=>{const C=await g.flush(!0);if(!C.clean){if(C.local){if(!confirm("Upload nicht bestätigt. Der verschlüsselte Stand bleibt in diesem Browser zur Wiederherstellung. Trotzdem schließen?"))return}else if(await Se(),!confirm("Weder Upload noch lokaler Speicher verfügbar. Nur schließen, wenn du den Backup-Download geprüft hast. Jetzt schließen?"))return}l(G)})}function kt(G){const C=G.querySelector("input[type=file]").files?.[0];if(!C)return;const se=Za(G);G.reset(),re(async()=>{const _e=await Wl(C,se);let D=!1;try{if(!(await g.flush(!0)).clean)throw Error("Zuerst den aktuellen Stand synchronisieren.");if(!confirm("Geprüftes Backup einspielen? Alle Notizen, Felder und Einträge werden ersetzt. Das aktuelle Tresor-Passwort bleibt gültig.")||(await Se(),b.current))return;D=!0,i({book:_e,secret:y,revision:g.base,restored:!0})}finally{D||_e.close()}})}return c?o("main",{class:"auth",children:o("section",{class:"panel stack",children:[o("h1",{children:"Tresor gesperrt"}),p?o(Wt,{children:[o("p",{role:"alert",children:"Änderungen sind nur in diesem Tab verfügbar. Lade vor dem Schließen das verschlüsselte Backup herunter."}),o("button",{onClick:()=>Va(p),children:"Backup herunterladen"}),o("button",{onClick:()=>{confirm("Backup gesichert? Ungesicherte Änderungen gehen verloren.")&&l(!1,!1)},children:"Zur Anmeldung"})]}):P?o(Wt,{children:[o("p",{role:"alert",children:P}),o("button",{onClick:()=>re(async()=>{}),children:"Erneut versuchen"})]}):o("p",{children:"Änderungen werden gesichert …"})]})}):o("div",{class:"workspace",inert:J,"aria-busy":J,onInputCapture:()=>W(""),children:[o("aside",{children:[o(cs,{}),o("nav",{children:Object.keys(ol).map(G=>{const C=ol[G];return o("button",{"aria-current":F===G?"page":void 0,onClick:()=>T(G),children:[o(C,{}),G]})})}),o("div",{class:"account",children:[o("span",{class:"avatar",children:e.username[0].toUpperCase()}),o("span",{class:"grow",children:e.username}),o("button",{class:"icon","aria-label":"Abmelden",title:"Abmelden",onClick:()=>pe(!0),children:o(Ll,{})})]})]}),o("main",{children:[o("header",{class:"row",children:[o("h1",{class:"grow",children:F}),o("span",{class:"status",role:"status",children:[Y.clean?o(Xs,{}):o(eh,{}),Y.label]}),o("button",{onClick:()=>pe(!1),"aria-label":"Sperren",children:[o(Xa,{}),o("span",{children:"Sperren"})]})]}),(P||Y.error)&&o("div",{role:"alert",class:"alert",children:[P||Y.error,o("div",{class:"row wrap",children:[Y.error&&!Y.conflict&&o("button",{onClick:()=>re(async()=>{await g.flush(!0)}),children:"Erneut versuchen"}),o("button",{onClick:()=>re(Se),children:"Backup exportieren"}),Y.error&&o("button",{onClick:()=>pe(!1),children:Y.conflict?"Serverstand laden":"Zur Anmeldung"})]})]}),F==="Tagebuch"&&o(dc,{book:K,day:$,select:N,fields:()=>T("Felder")}),F==="Notizen"&&o(cc,{book:K,focus:R}),F==="Felder"&&o(Ph,{book:K}),F==="Sicherung"&&o("section",{class:"panel stack",children:[o("h2",{children:"Verschlüsseltes Backup"}),o("p",{children:"Enthält alle Notizen, Tagesrückblicke, Felder und Antworten. Bewahre die Datei getrennt vom Tresor-Passwort auf."}),o("button",{class:"primary",onClick:()=>re(Se),children:[o(yl,{}),"Backup herunterladen"]}),o("hr",{}),o("h2",{children:"Wiederherstellen"}),o("p",{children:"Vor dem Ersetzen wird der aktuelle Stand als Backup heruntergeladen. Dein jetziges Tresor-Passwort bleibt erhalten."}),o("form",{autoComplete:"off",class:"stack",onSubmit:G=>{G.preventDefault(),kt(G.currentTarget)},children:[o("label",{children:["Backup-Datei",o("input",{type:"file",required:!0,accept:".diary"})]}),o(Wa,{label:"Passwort des Backups"}),o("button",{children:[o(ei,{}),"Backup prüfen"]})]})]}),F==="Tagebuch"&&o("footer",{children:"← → Tag wechseln   ·   Umschalt + ← → Monat wechseln   ·   H Heute   ·   Strg / ⌘ + K Suche"})]})]})}const gc=""+new URL("twilight-12404b09.webp",import.meta.url).href;function mc(){const[t,e]=ee(!1);return o("div",{class:"info",children:[o("button",{class:"icon",type:"button","aria-label":"Wie ist mein Tresor geschützt?","aria-describedby":"privacy","aria-expanded":t,onFocus:()=>e(!0),onBlur:()=>e(!1),onMouseEnter:()=>e(!0),onMouseLeave:()=>e(!1),onClick:()=>e(!0),onKeyDown:r=>{r.key==="Escape"&&e(!1)},children:o(Xa,{})}),o("span",{role:"tooltip",id:"privacy",hidden:!t,children:"Dein Login öffnet das Konto. Erst dein separates Tresor-Passwort entschlüsselt die Inhalte im Browser. Der Server sieht verschlüsselte Seiten, ihre Größe und wann sie sich ändern."})]})}function bc(){const[t,e]=ee(),[r,l]=ee(),[i,c]=ee(0),[f,b]=ee([]),[p,d]=ee(),[K,y]=ee(!1),[g,F]=ee(),[T,R]=ee(""),[U,$]=ee(!1),[N,Y]=ee(!1),V=t?.user,J=V&&g===!1&&!p,X=J&&K;async function P(G){if(!window.isSecureContext||!crypto.subtle)throw Error("Für die Verschlüsselung ist HTTPS oder localhost erforderlich.");const C=G??await ph();if(y(!1),e(C),d(void 0),b([]),F(void 0),C.user){$(!1);const se=await kh(C.user).catch(()=>($(!0),[]));b(se);const _e=await Vr(C.csrf,!0);F(_e.revision>0)}}async function W(G){Y(!0),R("");try{await G()}catch(C){C instanceof ta&&(C.status===403||C.status===409||C.status===401&&V)&&await P().catch(()=>e(void 0)),R(fs(C))}finally{Y(!1)}}Ga(()=>{W(()=>P())},[]),Ga(()=>{if(r)return;const G=new BroadcastChannel("diary-lock");return G.onmessage=()=>{W(()=>P())},()=>G.close()},[r]);function re(G,C=!0){l(void 0),F(void 0),W(async()=>{if(G&&await mh(t.csrf),C){const se=new BroadcastChannel("diary-lock");se.postMessage("lock"),se.close()}await P()})}async function Se(G){const C=V?Za(G):String(new FormData(G).get("password"));if(!V){const _e=String(new FormData(G).get("username"));await P(await gh(t.csrf,_e,C));return}if(X){const _e=G.querySelector("input[type=file]")?.files?.[0];if(!_e)throw Error("Bitte eine .diary-Datei auswählen.");G.querySelector("#password").value="";const D=await Wl(_e,C);let Ce=!1;try{if(!confirm("Backup geprüft. Den Tresor für "+V.username+" aus dieser Datei anlegen? Das Backup-Passwort bleibt dein Tresor-Passwort."))return;if((await Vr(t.csrf,!0)).revision)throw F(!0),Error("Inzwischen wurde ein Tresor angelegt. Bitte entsperren.");const Et=await Na(C);l({book:D,secret:Et,revision:0}),Ce=!0,b([]),y(!1)}finally{Ce||D.close()}return}if(J&&(C.length<12||C!==Za(G,!0)))throw Error("Mindestens 12 Zeichen eingeben und identisch wiederholen.");const se=await Vr(t.csrf);if(J&&se.revision)throw F(!0),Error("Inzwischen wurde ein Tresor angelegt. Bitte entsperren.");if(J)l({secret:await Na(C),book:await Ca(),revision:0});else{const{secret:_e,plain:D}=await xl(p?.bytes??se.bytes,C),Ce=await Ca(D);p&&Ql(se.bytes,p.bytes)?(await na(p).catch(()=>{}),l({book:Ce,secret:_e,revision:se.revision,initial:{bytes:se.bytes,plain:D}})):l({book:Ce,secret:_e,revision:p?.revision??se.revision,draft:p,initial:p?void 0:{bytes:se.bytes,plain:D}})}b([]),d(void 0)}if(r&&V)return o(pc,{user:V,csrf:t.csrf,vault:r,leave:re,replace:G=>{l(G),c(C=>C+1)}},i);const pe=t&&(!V||g!==void 0),kt=V?X?"Backup prüfen":J?"Tresor anlegen":p?"Lokalen Stand öffnen":"Entsperren":"Anmelden";return o("main",{class:"auth",children:o("div",{class:"welcome",children:[o("div",{class:"art",children:[o("div",{class:"station",children:o("img",{src:gc,width:"1254",height:"1254",alt:"Abendhimmel"})}),o(cs,{})]}),o("div",{class:"gate",inert:N,"aria-busy":N,children:[V&&o("div",{class:"row identity",children:[o(Xa,{}),V.username,o("button",{class:"plain",disabled:N,onClick:()=>re(!0),children:[o(Ll,{}),"Abmelden"]})]}),pe&&o("form",{class:"stack",autoComplete:V?"off":"on",onSubmit:G=>{G.preventDefault();const C=G.currentTarget;W(()=>Se(C))},children:[o("div",{children:[o("h1",{children:V?X?"Backup importieren":J?"Tresor anlegen":"Tresor entsperren":"Willkommen zurück"}),o("p",{children:V?X?"Wähle deine .diary-Datei. Das Passwort des Backups bleibt dein Tresor-Passwort. Die Prüfung erfolgt auf diesem Gerät.":J?"Wähle ein eigenes Passwort, getrennt vom Login. Bei Verlust bleiben deine Daten unlesbar. Auch ein Login-Reset hilft dann nicht.":p?"Du öffnest eine lokale Sicherung. Bei einem Konflikt bleibt der Serverstand erhalten.":"Dein Tresor-Passwort bleibt in diesem Browser.":"Melde dich bei deinem Tagebuch an."})]}),!V&&o("label",{children:["Benutzername",o("span",{class:"control",children:[o(ch,{}),o("input",{name:"username",required:!0,autoComplete:"username",autoCapitalize:"off",placeholder:"Dein Benutzername"})]})]}),J&&o("button",{class:"plain",type:"button",onClick:()=>{R(""),y(!X)},children:X?"Zurück zum leeren Tresor":o(Wt,{children:[o(ei,{}),"Backup importieren"]})}),X&&o("label",{children:["Backup-Datei",o("input",{type:"file",required:!0,onChange:()=>R("")})]}),o(Wa,{label:V?X?"Passwort des Backups":J?"Tresor-Passwort (mind. 12 Zeichen)":"Tresor-Passwort":"Login-Passwort",login:!V}),J&&!X&&o(Wa,{label:"Tresor-Passwort wiederholen",confirm:!0}),T&&o("p",{role:"alert",children:T}),o("button",{class:"primary",disabled:N,children:[N?"Bitte warten …":kt,o(qs,{})]}),!V&&o(mc,{})]},kt),!pe&&(T?o(Wt,{children:[o("p",{role:"alert",children:T}),o("button",{disabled:N,onClick:()=>W(()=>P()),children:"Erneut versuchen"})]}):"Laden …"),V&&U&&o("p",{role:"alert",children:"Lokale Wiederherstellung ist in diesem Browser nicht verfügbar."}),V&&f.length>0&&o("div",{class:"drafts",children:[o("h3",{children:"Lokale Sicherungen"}),o("p",{children:"Offene Änderungen aus diesem Browser. Prüfe vor dem Fortfahren auch andere Tabs."}),p&&o("button",{onClick:()=>d(void 0),children:"Serverstand wählen"}),f.map(G=>o("div",{class:"row wrap",children:[o("button",{"aria-pressed":p===G,onClick:()=>{y(!1),R(""),d(G)},children:new Date(G.time).toLocaleString("de-DE")}),o("button",{onClick:()=>Va(G.bytes),children:"Export"}),o("button",{disabled:N,onClick:()=>{confirm("Lokale Sicherung unwiderruflich löschen?")&&W(async()=>{await na(G),await P()})},children:"Löschen"})]},G.id))]})]})]})})}Ns(o(bc,{}),document.getElementById("app"));
