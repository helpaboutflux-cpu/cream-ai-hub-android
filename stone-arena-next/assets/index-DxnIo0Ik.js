(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=1e3,t=1001,n=1002,r=1003,i=1004,a=1005,o=1006,s=1007,c=1008,l=1009,u=1010,d=1011,f=1012,p=1013,m=1014,h=1015,g=1016,_=1017,v=1018,y=1020,b=35902,x=35899,S=1021,C=1022,w=1023,T=1026,E=1027,D=1028,ee=1029,te=1030,O=1031,ne=1033,k=33776,re=33777,A=33778,ie=33779,j=35840,ae=35841,oe=35842,se=35843,ce=36196,le=37492,ue=37496,de=37488,M=37489,fe=37490,pe=37491,me=37808,he=37809,ge=37810,_e=37811,ve=37812,ye=37813,be=37814,xe=37815,Se=37816,Ce=37817,we=37818,Te=37819,Ee=37820,De=37821,Oe=36492,ke=36494,Ae=36495,je=36283,Me=36284,Ne=36285,Pe=36286,Fe=2300,N=2301,Ie=2302,Le=2303,Re=2400,P=2401,ze=2402,F=3200,Be=`srgb`,Ve=`srgb-linear`,He=`linear`,Ue=`srgb`,We=7680,Ge=35044,Ke=35048,qe=2e3;function Je(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function Ye(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function Xe(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function Ze(){let e=Xe(`canvas`);return e.style.display=`block`,e}var Qe={};function $e(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function et(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function I(...e){e=et(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function L(...e){e=et(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function tt(...e){let t=e.join(` `);t in Qe||(Qe[t]=!0,I(...e))}function nt(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var rt={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3},it=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},at=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),ot=1234567,st=Math.PI/180,ct=180/Math.PI;function lt(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(at[e&255]+at[e>>8&255]+at[e>>16&255]+at[e>>24&255]+`-`+at[t&255]+at[t>>8&255]+`-`+at[t>>16&15|64]+at[t>>24&255]+`-`+at[n&63|128]+at[n>>8&255]+`-`+at[n>>16&255]+at[n>>24&255]+at[r&255]+at[r>>8&255]+at[r>>16&255]+at[r>>24&255]).toLowerCase()}function R(e,t,n){return Math.max(t,Math.min(n,e))}function ut(e,t){return(e%t+t)%t}function dt(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)}function ft(e,t,n){return e===t?0:(n-e)/(t-e)}function pt(e,t,n){return(1-n)*e+n*t}function mt(e,t,n,r){return pt(e,t,1-Math.exp(-n*r))}function ht(e,t=1){return t-Math.abs(ut(e,t*2)-t)}function gt(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function _t(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function vt(e,t){return e+Math.floor(Math.random()*(t-e+1))}function yt(e,t){return e+Math.random()*(t-e)}function bt(e){return e*(.5-Math.random())}function xt(e){e!==void 0&&(ot=e);let t=ot+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function St(e){return e*st}function Ct(e){return e*ct}function wt(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e}function Tt(e){return 2**Math.ceil(Math.log(e)/Math.LN2)}function Et(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function Dt(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:I(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}}function Ot(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/4294967295;case Uint16Array:return e/65535;case Uint8Array:case Uint8ClampedArray:return e/255;case Int32Array:return Math.max(e/2147483647,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw Error(`THREE.MathUtils: Invalid component type.`)}}function kt(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*4294967295);case Uint16Array:return Math.round(e*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(e*255);case Int32Array:return Math.round(e*2147483647);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw Error(`THREE.MathUtils: Invalid component type.`)}}var At={DEG2RAD:st,RAD2DEG:ct,generateUUID:lt,clamp:R,euclideanModulo:ut,mapLinear:dt,inverseLerp:ft,lerp:pt,damp:mt,pingpong:ht,smoothstep:gt,smootherstep:_t,randInt:vt,randFloat:yt,randFloatSpread:bt,seededRandom:xt,degToRad:St,radToDeg:Ct,isPowerOfTwo:wt,ceilPowerOfTwo:Tt,floorPowerOfTwo:Et,setQuaternionFromProperEuler:Dt,normalize:kt,denormalize:Ot},z=class e{static{e.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=R(this.x,e.x,t.x),this.y=R(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=R(this.x,e,t),this.y=R(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(R(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(R(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},jt=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:I(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(R(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},B=class e{static{e.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Nt.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Nt.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=R(this.x,e.x,t.x),this.y=R(this.y,e.y,t.y),this.z=R(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=R(this.x,e,t),this.y=R(this.y,e,t),this.z=R(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(R(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Mt.copy(this).projectOnVector(e),this.sub(Mt)}reflect(e){return this.sub(Mt.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(R(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Mt=new B,Nt=new jt,V=class e{static{e.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return tt(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(Pt.makeScale(e,t)),this}rotate(e){return tt(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(Pt.makeRotation(-e)),this}translate(e,t){return tt(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(Pt.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Pt=new V,Ft=new V().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),It=new V().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Lt(){let e={enabled:!0,workingColorSpace:Ve,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n?e:(this.spaces[t].transfer===`srgb`&&(e.r=zt(e.r),e.g=zt(e.g),e.b=zt(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=Bt(e.r),e.g=Bt(e.g),e.b=Bt(e.b)),e)},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?He:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[t].toXYZ).multiply(this.spaces[n].fromXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(t,n){return tt(`ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace().`),e.workingToColorSpace(t,n)},toWorkingColorSpace:function(t,n){return tt(`ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking().`),e.colorSpaceToWorking(t,n)}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[Ve]:{primaries:t,whitePoint:r,transfer:He,toXYZ:Ft,fromXYZ:It,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:Be},outputColorSpaceConfig:{drawingBufferColorSpace:Be}},[Be]:{primaries:t,whitePoint:r,transfer:Ue,toXYZ:Ft,fromXYZ:It,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:Be}}}),e}var Rt=Lt();function zt(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function Bt(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var Vt,Ht=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Vt===void 0&&(Vt=Xe(`canvas`)),Vt.width=e.width,Vt.height=e.height;let t=Vt.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=Vt}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=Xe(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=zt(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(zt(t[e]/255)*255):t[e]=zt(t[e]);return{data:t,width:e.width,height:e.height}}return I(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},Ut=0,Wt=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Ut++}),this.uuid=lt(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width,t.height,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Gt(r[t].image)):e.push(Gt(r[t]))}else e=Gt(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Gt(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Ht.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(I(`Texture: Unable to serialize Texture.`),{})}var Kt=0,qt=new B,Jt=class r extends it{constructor(e=r.DEFAULT_IMAGE,n=r.DEFAULT_MAPPING,i=t,a=t,s=o,u=c,d=w,f=l,p=r.DEFAULT_ANISOTROPY,m=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Kt++}),this.uuid=lt(),this.name=``,this.source=new Wt(e),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=i,this.wrapT=a,this.magFilter=s,this.minFilter=u,this.anisotropy=p,this.format=d,this.internalFormat=null,this.type=f,this.offset=new z(0,0),this.repeat=new z(1,1),this.center=new z(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new V,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=m,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(qt).x}get height(){return this.source.getSize(qt).y}get depth(){return this.source.getSize(qt).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){I(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];if(r===void 0){I(`Texture.setValues(): property '${t}' does not exist.`);continue}r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(r){if(this.mapping!==300)return r;if(r.applyMatrix3(this.matrix),r.x<0||r.x>1)switch(this.wrapS){case e:r.x-=Math.floor(r.x);break;case t:r.x=r.x<0?0:1;break;case n:Math.abs(Math.floor(r.x)%2)===1?r.x=Math.ceil(r.x)-r.x:r.x-=Math.floor(r.x)}if(r.y<0||r.y>1)switch(this.wrapT){case e:r.y-=Math.floor(r.y);break;case t:r.y=r.y<0?0:1;break;case n:Math.abs(Math.floor(r.y)%2)===1?r.y=Math.ceil(r.y)-r.y:r.y-=Math.floor(r.y)}return this.flipY&&(r.y=1-r.y),r}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Jt.DEFAULT_IMAGE=null,Jt.DEFAULT_MAPPING=300,Jt.DEFAULT_ANISOTROPY=1;var Yt=class e{static{e.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=R(this.x,e.x,t.x),this.y=R(this.y,e.y,t.y),this.z=R(this.z,e.z,t.z),this.w=R(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=R(this.x,e,t),this.y=R(this.y,e,t),this.z=R(this.z,e,t),this.w=R(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(R(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Xt=class extends it{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:o,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Yt(0,0,e,t),this.scissorTest=!1,this.viewport=new Yt(0,0,e,t),this.textures=[];let r=new Jt({width:e,height:t,depth:n.depth}),i=n.count;for(let e=0;e<i;e++)this.textures[e]=r.clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:o,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Wt(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},Zt=class extends Xt{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Qt=class extends Jt{constructor(e=null,n=1,i=1,a=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:n,height:i,depth:a},this.magFilter=r,this.minFilter=r,this.wrapR=t,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},$t=class extends Jt{constructor(e=null,n=1,i=1,a=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:n,height:i,depth:a},this.magFilter=r,this.minFilter=r,this.wrapR=t,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},en=class e{static{e.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/tn.setFromMatrixColumn(e,0).length(),i=1/tn.setFromMatrixColumn(e,1).length(),a=1/tn.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(rn,e,an)}lookAt(e,t,n){let r=this.elements;return cn.subVectors(e,t),cn.lengthSq()===0&&(cn.z=1),cn.normalize(),on.crossVectors(n,cn),on.lengthSq()===0&&(Math.abs(n.z)===1?cn.x+=1e-4:cn.z+=1e-4,cn.normalize(),on.crossVectors(n,cn)),on.normalize(),sn.crossVectors(cn,on),r[0]=on.x,r[4]=sn.x,r[8]=cn.x,r[1]=on.y,r[5]=sn.y,r[9]=cn.y,r[2]=on.z,r[6]=sn.z,r[10]=cn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],ee=r[13],te=r[2],O=r[6],ne=r[10],k=r[14],re=r[3],A=r[7],ie=r[11],j=r[15];return i[0]=a*x+o*T+s*te+c*re,i[4]=a*S+o*E+s*O+c*A,i[8]=a*C+o*D+s*ne+c*ie,i[12]=a*w+o*ee+s*k+c*j,i[1]=l*x+u*T+d*te+f*re,i[5]=l*S+u*E+d*O+f*A,i[9]=l*C+u*D+d*ne+f*ie,i[13]=l*w+u*ee+d*k+f*j,i[2]=p*x+m*T+h*te+g*re,i[6]=p*S+m*E+h*O+g*A,i[10]=p*C+m*D+h*ne+g*ie,i[14]=p*w+m*ee+h*k+g*j,i[3]=_*x+v*T+y*te+b*re,i[7]=_*S+v*E+y*O+b*A,i[11]=_*C+v*D+y*ne+b*ie,i[15]=_*w+v*ee+y*k+b*j,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,ee=d*g-f*h,te=_*ee-v*D+y*E+b*T-x*w+S*C;if(te===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let O=1/te;return e[0]=(o*ee-s*D+c*E)*O,e[1]=(r*D-n*ee-i*E)*O,e[2]=(m*S-h*x+g*b)*O,e[3]=(d*x-u*S-f*b)*O,e[4]=(s*T-a*ee-c*w)*O,e[5]=(t*ee-r*T+i*w)*O,e[6]=(h*y-p*S-g*v)*O,e[7]=(l*S-d*y+f*v)*O,e[8]=(a*D-o*T+c*C)*O,e[9]=(n*T-t*D-i*C)*O,e[10]=(p*x-m*y+g*_)*O,e[11]=(u*y-l*x-f*_)*O,e[12]=(o*w-a*E-s*C)*O,e[13]=(t*E-n*w+r*C)*O,e[14]=(m*v-p*b-h*_)*O,e[15]=(l*b-u*v+d*_)*O,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=tn.set(r[0],r[1],r[2]).length(),o=tn.set(r[4],r[5],r[6]).length(),s=tn.set(r[8],r[9],r[10]).length();i<0&&(a=-a),nn.copy(this);let c=1/a,l=1/o,u=1/s;return nn.elements[0]*=c,nn.elements[1]*=c,nn.elements[2]*=c,nn.elements[4]*=l,nn.elements[5]*=l,nn.elements[6]*=l,nn.elements[8]*=u,nn.elements[9]*=u,nn.elements[10]*=u,t.setFromRotationMatrix(nn),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=qe,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=qe,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},tn=new B,nn=new en,rn=new B(0,0,0),an=new B(1,1,1),on=new B,sn=new B,cn=new B,ln=new en,un=new jt,dn=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(R(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-R(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(R(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-R(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(R(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-R(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:I(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return ln.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ln,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return un.setFromEuler(this),this.setFromQuaternion(un,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};dn.DEFAULT_ORDER=`XYZ`;var fn=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&(1<<e|0))}},pn=0,mn=new B,hn=new jt,gn=new en,_n=new B,vn=new B,yn=new B,bn=new jt,xn=new B(1,0,0),Sn=new B(0,1,0),Cn=new B(0,0,1),wn={type:`added`},Tn={type:`removed`},En={type:`childadded`,child:null},Dn={type:`childremoved`,child:null},On=class e extends it{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:pn++}),this.uuid=lt(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new B,n=new dn,r=new jt,i=new B(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new en},normalMatrix:{value:new V}}),this.matrix=new en,this.matrixWorld=new en,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new fn,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return hn.setFromAxisAngle(e,t),this.quaternion.multiply(hn),this}rotateOnWorldAxis(e,t){return hn.setFromAxisAngle(e,t),this.quaternion.premultiply(hn),this}rotateX(e){return this.rotateOnAxis(xn,e)}rotateY(e){return this.rotateOnAxis(Sn,e)}rotateZ(e){return this.rotateOnAxis(Cn,e)}translateOnAxis(e,t){return mn.copy(e).applyQuaternion(this.quaternion),this.position.add(mn.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(xn,e)}translateY(e){return this.translateOnAxis(Sn,e)}translateZ(e){return this.translateOnAxis(Cn,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(gn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?_n.copy(e):_n.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),vn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?gn.lookAt(vn,_n,this.up):gn.lookAt(_n,vn,this.up),this.quaternion.setFromRotationMatrix(gn),r&&(gn.extractRotation(r.matrixWorld),hn.setFromRotationMatrix(gn),this.quaternion.premultiply(hn.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(L(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(wn),En.child=e,this.dispatchEvent(En),En.child=null):L(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Tn),Dn.child=e,this.dispatchEvent(Dn),Dn.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),gn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),gn.multiply(e.parent.matrixWorld)),e.applyMatrix4(gn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(wn),En.child=e,this.dispatchEvent(En),En.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vn,e,yn),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vn,bn,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};On.DEFAULT_UP=new B(0,1,0),On.DEFAULT_MATRIX_AUTO_UPDATE=!0,On.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var kn=class extends On{constructor(){super(),this.isGroup=!0,this.type=`Group`}},An={type:`move`},jn=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new kn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new kn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new B,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new B),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new kn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new B,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new B,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.rotation,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.rotation,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(An)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new kn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Mn={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Nn={h:0,s:0,l:0},Pn={h:0,s:0,l:0};function Fn(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var H=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Be){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Rt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Rt.workingColorSpace){return this.r=e,this.g=t,this.b=n,Rt.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Rt.workingColorSpace){if(e=ut(e,1),t=R(t,0,1),n=R(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=Fn(i,r,e+1/3),this.g=Fn(i,r,e),this.b=Fn(i,r,e-1/3)}return Rt.colorSpaceToWorking(this,r),this}setStyle(e,t=Be){function n(t){t!==void 0&&parseFloat(t)<1&&I(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseInt(i[1],10))/100,Math.min(100,parseInt(i[2],10))/100,Math.min(100,parseInt(i[3],10))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:I(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);I(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Be){let n=Mn[e.toLowerCase()];return n===void 0?I(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=zt(e.r),this.g=zt(e.g),this.b=zt(e.b),this}copyLinearToSRGB(e){return this.r=Bt(e.r),this.g=Bt(e.g),this.b=Bt(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Be){return Rt.workingToColorSpace(In.copy(this),e),Math.round(R(In.r*255,0,255))*65536+Math.round(R(In.g*255,0,255))*256+Math.round(R(In.b*255,0,255))}getHexString(e=Be){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Rt.workingColorSpace){Rt.workingToColorSpace(In.copy(this),t);let n=In.r,r=In.g,i=In.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=Rt.workingColorSpace){return Rt.workingToColorSpace(In.copy(this),t),e.r=In.r,e.g=In.g,e.b=In.b,e}getStyle(e=Be){Rt.workingToColorSpace(In.copy(this),e);let t=In.r,n=In.g,r=In.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(Nn),this.setHSL(Nn.h+e,Nn.s+t,Nn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Nn),e.getHSL(Pn);let n=pt(Nn.h,Pn.h,t),r=pt(Nn.s,Pn.s,t),i=pt(Nn.l,Pn.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},In=new H;H.NAMES=Mn;var Ln=class extends On{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new dn,this.environmentIntensity=1,this.environmentRotation=new dn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Rn=new B,zn=new B,Bn=new B,Vn=new B,Hn=new B,Un=new B,Wn=new B,Gn=new B,Kn=new B,qn=new B,Jn=new Yt,Yn=new Yt,Xn=new Yt,Zn=class e{constructor(e=new B,t=new B,n=new B){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),Rn.subVectors(e,t),r.cross(Rn);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){Rn.subVectors(r,t),zn.subVectors(n,t),Bn.subVectors(e,t);let a=Rn.dot(Rn),o=Rn.dot(zn),s=Rn.dot(Bn),c=zn.dot(zn),l=zn.dot(Bn),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Vn)!==null&&Vn.x>=0&&Vn.y>=0&&Vn.x+Vn.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,Vn)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,Vn.x),s.addScaledVector(a,Vn.y),s.addScaledVector(o,Vn.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return Jn.setScalar(0),Yn.setScalar(0),Xn.setScalar(0),Jn.fromBufferAttribute(e,t),Yn.fromBufferAttribute(e,n),Xn.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Jn,i.x),a.addScaledVector(Yn,i.y),a.addScaledVector(Xn,i.z),a}static isFrontFacing(e,t,n,r){return Rn.subVectors(n,t),zn.subVectors(e,t),Rn.cross(zn).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Rn.subVectors(this.c,this.b),zn.subVectors(this.a,this.b),Rn.cross(zn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Hn.subVectors(r,n),Un.subVectors(i,n),Gn.subVectors(e,n);let s=Hn.dot(Gn),c=Un.dot(Gn);if(s<=0&&c<=0)return t.copy(n);Kn.subVectors(e,r);let l=Hn.dot(Kn),u=Un.dot(Kn);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0)return a=s/(s-l),t.copy(n).addScaledVector(Hn,a);qn.subVectors(e,i);let f=Hn.dot(qn),p=Un.dot(qn);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Un,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return Wn.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(Wn,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Hn,a).addScaledVector(Un,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Qn=class{constructor(e=new B(1/0,1/0,1/0),t=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(er.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(er.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=er.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,er):er.fromBufferAttribute(r,t),er.applyMatrix4(e.matrixWorld),this.expandByPoint(er);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),tr.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),tr.copy(e.boundingBox)),tr.applyMatrix4(e.matrixWorld),this.union(tr)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,er),er.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(cr),lr.subVectors(this.max,cr),nr.subVectors(e.a,cr),rr.subVectors(e.b,cr),ir.subVectors(e.c,cr),ar.subVectors(rr,nr),or.subVectors(ir,rr),sr.subVectors(nr,ir);let t=[0,-ar.z,ar.y,0,-or.z,or.y,0,-sr.z,sr.y,ar.z,0,-ar.x,or.z,0,-or.x,sr.z,0,-sr.x,-ar.y,ar.x,0,-or.y,or.x,0,-sr.y,sr.x,0];return!fr(t,nr,rr,ir,lr)||(t=[1,0,0,0,1,0,0,0,1],!fr(t,nr,rr,ir,lr))?!1:(ur.crossVectors(ar,or),t=[ur.x,ur.y,ur.z],fr(t,nr,rr,ir,lr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,er).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(er).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:($n[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),$n[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),$n[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),$n[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),$n[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),$n[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),$n[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),$n[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints($n),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},$n=[new B,new B,new B,new B,new B,new B,new B,new B],er=new B,tr=new Qn,nr=new B,rr=new B,ir=new B,ar=new B,or=new B,sr=new B,cr=new B,lr=new B,ur=new B,dr=new B;function fr(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){dr.fromArray(e,a);let o=i.x*Math.abs(dr.x)+i.y*Math.abs(dr.y)+i.z*Math.abs(dr.z),s=t.dot(dr),c=n.dot(dr),l=r.dot(dr);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var pr=new B,mr=new z,hr=0,gr=class extends it{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:hr++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=Ge,this.updateRanges=[],this.gpuType=h,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)mr.fromBufferAttribute(this,t),mr.applyMatrix3(e),this.setXY(t,mr.x,mr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)pr.fromBufferAttribute(this,t),pr.applyMatrix3(e),this.setXYZ(t,pr.x,pr.y,pr.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)pr.fromBufferAttribute(this,t),pr.applyMatrix4(e),this.setXYZ(t,pr.x,pr.y,pr.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)pr.fromBufferAttribute(this,t),pr.applyNormalMatrix(e),this.setXYZ(t,pr.x,pr.y,pr.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)pr.fromBufferAttribute(this,t),pr.transformDirection(e),this.setXYZ(t,pr.x,pr.y,pr.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Ot(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=kt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Ot(t,this.array)),t}setX(e,t){return this.normalized&&(t=kt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Ot(t,this.array)),t}setY(e,t){return this.normalized&&(t=kt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Ot(t,this.array)),t}setZ(e,t){return this.normalized&&(t=kt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Ot(t,this.array)),t}setW(e,t){return this.normalized&&(t=kt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=kt(t,this.array),n=kt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=kt(t,this.array),n=kt(n,this.array),r=kt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=kt(t,this.array),n=kt(n,this.array),r=kt(r,this.array),i=kt(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}},_r=class extends gr{constructor(e,t,n){super(new Uint16Array(e),t,n)}},vr=class extends gr{constructor(e,t,n){super(new Uint32Array(e),t,n)}},yr=class extends gr{constructor(e,t,n){super(new Float32Array(e),t,n)}},br=new Qn,xr=new B,Sr=new B,Cr=class{constructor(e=new B,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?br.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;xr.subVectors(e,this.center);let t=xr.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(xr,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Sr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(xr.copy(e.center).add(Sr)),this.expandByPoint(xr.copy(e.center).sub(Sr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},wr=0,Tr=new en,Er=new On,Dr=new B,Or=new Qn,kr=new Qn,Ar=new B,jr=class e extends it{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:wr++}),this.uuid=lt(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(Je(e)?vr:_r)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new V().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Tr.makeRotationFromQuaternion(e),this.applyMatrix4(Tr),this}rotateX(e){return Tr.makeRotationX(e),this.applyMatrix4(Tr),this}rotateY(e){return Tr.makeRotationY(e),this.applyMatrix4(Tr),this}rotateZ(e){return Tr.makeRotationZ(e),this.applyMatrix4(Tr),this}translate(e,t,n){return Tr.makeTranslation(e,t,n),this.applyMatrix4(Tr),this}scale(e,t,n){return Tr.makeScale(e,t,n),this.applyMatrix4(Tr),this}lookAt(e){return Er.lookAt(e),Er.updateMatrix(),this.applyMatrix4(Er.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Dr).negate(),this.translate(Dr.x,Dr.y,Dr.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new yr(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&I(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Qn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){L(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Or.setFromBufferAttribute(n),this.morphTargetsRelative?(Ar.addVectors(this.boundingBox.min,Or.min),this.boundingBox.expandByPoint(Ar),Ar.addVectors(this.boundingBox.max,Or.max),this.boundingBox.expandByPoint(Ar)):(this.boundingBox.expandByPoint(Or.min),this.boundingBox.expandByPoint(Or.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&L(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Cr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){L(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new B,1/0);return}if(e){let n=this.boundingSphere.center;if(Or.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];kr.setFromBufferAttribute(n),this.morphTargetsRelative?(Ar.addVectors(Or.min,kr.min),Or.expandByPoint(Ar),Ar.addVectors(Or.max,kr.max),Or.expandByPoint(Ar)):(Or.expandByPoint(kr.min),Or.expandByPoint(kr.max))}Or.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)Ar.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(Ar));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)Ar.fromBufferAttribute(a,t),o&&(Dr.fromBufferAttribute(e,t),Ar.add(Dr)),r=Math.max(r,n.distanceToSquared(Ar))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&L(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){L(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new gr(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[];for(let e=0;e<n.count;e++)o[e]=new B,s[e]=new B;let c=new B,l=new B,u=new B,d=new z,f=new z,p=new z,m=new B,h=new B;function g(e,t,r){c.fromBufferAttribute(n,e),l.fromBufferAttribute(n,t),u.fromBufferAttribute(n,r),d.fromBufferAttribute(i,e),f.fromBufferAttribute(i,t),p.fromBufferAttribute(i,r),l.sub(c),u.sub(c),f.sub(d),p.sub(d);let a=1/(f.x*p.y-p.x*f.y);isFinite(a)&&(m.copy(l).multiplyScalar(p.y).addScaledVector(u,-f.y).multiplyScalar(a),h.copy(u).multiplyScalar(f.x).addScaledVector(l,-p.x).multiplyScalar(a),o[e].add(m),o[t].add(m),o[r].add(m),s[e].add(h),s[t].add(h),s[r].add(h))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)g(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let v=new B,y=new B,b=new B,x=new B;function S(e){b.fromBufferAttribute(r,e),x.copy(b);let t=o[e];v.copy(t),v.sub(b.multiplyScalar(b.dot(t))).normalize(),y.crossVectors(x,t);let n=y.dot(s[e])<0?-1:1;a.setXYZW(e,v.x,v.y,v.z,n)}for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)S(e.getX(t+0)),S(e.getX(t+1)),S(e.getX(t+2))}this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new gr(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new B,i=new B,a=new B,o=new B,s=new B,c=new B,l=new B,u=new B;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Ar.fromBufferAttribute(e,t),Ar.normalize(),e.setXYZ(t,Ar.x,Ar.y,Ar.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new gr(a,r,i)}if(this.index===null)return I(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=i[e],o=t(a,r);n.setAttribute(e,o)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=o[e],a=t(n,r);i.push(a)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},Mr=new B,Nr=new B,Pr=new V,Fr=class{constructor(e=new B(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Mr.subVectors(n,t).cross(Nr.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(Mr),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Pr.getNormalMatrix(e),r=this.coplanarPoint(Mr).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Ir=0,Lr=class extends it{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ir++}),this.uuid=lt(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new H(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=We,this.stencilZFail=We,this.stencilZPass=We,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){I(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];if(r===void 0){I(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new H().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Fr().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new z().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new z().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Rr=new B,zr=new B,Br=new B,Vr=new B,Hr=class{constructor(e=new B,t=new B(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Rr)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Rr.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Rr.copy(this.origin).addScaledVector(this.direction,t),Rr.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){zr.copy(e).add(t).multiplyScalar(.5),Br.copy(t).sub(e).normalize(),Vr.copy(this.origin).sub(zr);let i=e.distanceTo(t)*.5,a=-this.direction.dot(Br),o=Vr.dot(this.direction),s=-Vr.dot(Br),c=Vr.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(zr).addScaledVector(Br,d),f}intersectSphere(e,t){if(e.radius<0)return null;Rr.subVectors(e.center,this.origin);let n=Rr.dot(this.direction),r=Rr.dot(Rr)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Rr)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,ee,te,O,ne,k,re;if(y>=b&&y>=x?(w=s,D=u,O=p,re=g,s>=0?(S=c,C=l,T=d,E=f,ee=m,te=h,ne=_,k=v):(S=l,C=c,T=f,E=d,ee=h,te=m,ne=v,k=_)):b>=x?(w=c,D=d,O=m,re=_,c>=0?(S=l,C=s,T=f,E=u,ee=h,te=p,ne=v,k=g):(S=s,C=l,T=u,E=f,ee=p,te=h,ne=g,k=v)):(w=l,D=f,O=h,re=v,l>=0?(S=s,C=c,T=u,E=d,ee=p,te=m,ne=g,k=_):(S=c,C=s,T=d,E=u,ee=m,te=p,ne=_,k=g)),w===0)return null;let A=S/w,ie=C/w,j=1/w,ae=T-A*D,oe=E-ie*D,se=ee-A*O,ce=te-ie*O,le=ne-A*re,ue=k-ie*re,de=le*ce-ue*se,M=ae*ue-oe*le,fe=se*oe-ce*ae;if(r){if(de<0||M<0||fe<0)return null}else if((de<0||M<0||fe<0)&&(de>0||M>0||fe>0))return null;let pe=de+M+fe;if(pe===0)return null;let me=j*(de*D+M*O+fe*re);return(pe>0?me<0:me>0)?null:this.at(me/pe,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ur=class extends Lr{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new H(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new dn,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Wr=new en,Gr=new Hr,Kr=new Cr,qr=new B,Jr=new B,Yr=new B,Xr=new B,Zr=new B,Qr=new B,$r=new B,ei=new B,U=class extends On{constructor(e=new jr,t=new Ur){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){Qr.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(Zr.fromBufferAttribute(s,e),a?Qr.addScaledVector(Zr,r):Qr.addScaledVector(Zr.sub(t),r))}t.add(Qr)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Kr.copy(n.boundingSphere),Kr.applyMatrix4(i),Gr.copy(e.ray).recast(e.near),!(Kr.containsPoint(Gr.origin)===!1&&(Gr.intersectSphere(Kr,qr)===null||Gr.origin.distanceToSquared(qr)>(e.far-e.near)**2))&&(Wr.copy(i).invert(),Gr.copy(e.ray).applyMatrix4(Wr),(n.boundingBox===null||Gr.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,Gr)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=ni(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=ni(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=ni(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=ni(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function ti(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;ei.copy(s),ei.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(ei);return l<n.near||l>n.far?null:{distance:l,point:ei.clone(),object:e}}function ni(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,Jr),e.getVertexPosition(c,Yr),e.getVertexPosition(l,Xr);let u=ti(e,t,n,r,Jr,Yr,Xr,$r);if(u){let e=new B;Zn.getBarycoord($r,Jr,Yr,Xr,e),i&&(u.uv=Zn.getInterpolatedAttribute(i,s,c,l,e,new z)),a&&(u.uv1=Zn.getInterpolatedAttribute(a,s,c,l,e,new z)),o&&(u.normal=Zn.getInterpolatedAttribute(o,s,c,l,e,new B),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new B,materialIndex:0};Zn.getNormal(Jr,Yr,Xr,t.normal),u.face=t,u.barycoord=e}return u}var ri=class extends Jt{constructor(e=null,t=1,n=1,i,a,o,s,c,l=r,u=r,d,f){super(null,o,s,c,l,u,i,a,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},ii=class extends gr{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ai=new en,oi=new en,si=[],ci=new Qn,li=new en,ui=new U,di=new Cr,fi=class extends U{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new ii(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,li)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Qn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ai),ci.copy(e.boundingBox).applyMatrix4(ai),this.boundingBox.union(ci)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Cr),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ai),di.copy(e.boundingSphere).applyMatrix4(ai),this.boundingSphere.union(di)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(ui.geometry=this.geometry,ui.material=this.material,ui.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),di.copy(this.boundingSphere),di.applyMatrix4(n),e.ray.intersectsSphere(di)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,ai),oi.multiplyMatrices(n,ai),ui.matrixWorld=oi,ui.raycast(e,si);for(let e=0,n=si.length;e<n;e++){let n=si[e];n.instanceId=i,n.object=this,t.push(n)}si.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new ii(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new ri(new Float32Array(r*this.count),r,this.count,D,h));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},pi=new Cr,mi=new z(.5,.5),hi=new B,gi=class{constructor(e=new Fr,t=new Fr,n=new Fr,r=new Fr,i=new Fr,a=new Fr){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=qe,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),pi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),pi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(pi)}intersectsSprite(e){return pi.center.set(0,0,0),pi.radius=.7071067811865476+mi.distanceTo(e.center),pi.applyMatrix4(e.matrixWorld),this.intersectsSphere(pi)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(hi.x=r.normal.x>0?e.max.x:e.min.x,hi.y=r.normal.y>0?e.max.y:e.min.y,hi.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(hi)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},_i=class extends Lr{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new H(16777215),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},vi=new B,yi=new B,bi=new en,xi=new Hr,Si=new Cr,Ci=new B,wi=new B,Ti=class extends On{constructor(e=new jr,t=new _i){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)vi.fromBufferAttribute(t,e-1),yi.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=vi.distanceTo(yi);e.setAttribute(`lineDistance`,new yr(n,1))}else I(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Si.copy(n.boundingSphere),Si.applyMatrix4(r),Si.radius+=i,e.ray.intersectsSphere(Si)===!1)return;bi.copy(r).invert(),xi.copy(e.ray).applyMatrix4(bi);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=Ei(this,e,xi,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=Ei(this,e,xi,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=Ei(this,e,xi,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=Ei(this,e,xi,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Ei(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(vi.fromBufferAttribute(s,i),yi.fromBufferAttribute(s,a),n.distanceSqToSegment(vi,yi,Ci,wi)>r)return;Ci.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(Ci);if(!(c<t.near||c>t.far))return{distance:c,point:wi.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var Di=class extends Jt{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Oi=class extends Jt{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},ki=class extends Jt{constructor(e,t,n=m,i,a,o,s=r,c=r,l,u=T,d=1){if(u!==1026&&u!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:d},i,a,o,s,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Wt(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Ai=class extends ki{constructor(e,t=m,n=301,i,a,o=r,s=r,c,l=T){let u={width:e,height:e,depth:1},d=[u,u,u,u,u,u];super(e,e,t,n,i,a,o,s,c,l),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},ji=class extends Jt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Mi=class e extends jr{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new yr(c,3)),this.setAttribute(`normal`,new yr(l,3)),this.setAttribute(`uv`,new yr(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new B;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Ni=class e extends jr{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new B,l=new z;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new yr(a,3)),this.setAttribute(`normal`,new yr(o,3)),this.setAttribute(`uv`,new yr(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Pi=class e extends jr{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new yr(u,3)),this.setAttribute(`normal`,new yr(d,3)),this.setAttribute(`uv`,new yr(f,2));function _(){let a=new B,_=new B,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new z,m=new B,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Fi=class e extends Pi{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ii=class e extends jr{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];o(r),c(n),l(),this.setAttribute(`position`,new yr(i,3)),this.setAttribute(`normal`,new yr(i.slice(),3)),this.setAttribute(`uv`,new yr(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e){let n=new B,r=new B,i=new B;for(let a=0;a<t.length;a+=3)f(t[a+0],n),f(t[a+1],r),f(t[a+2],i),s(n,r,i,e)}function s(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(d(a[e][n+1]),d(a[e+1][n]),d(a[e][n])):(d(a[e][n+1]),d(a[e+1][n+1]),d(a[e+1][n]))}}function c(e){let t=new B;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}function l(){let e=new B;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=h(e)/2/Math.PI+.5,r=g(e)/Math.PI+.5;a.push(n,1-r)}p(),u()}function u(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function d(e){i.push(e.x,e.y,e.z)}function f(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function p(){let e=new B,t=new B,n=new B,r=new B,o=new z,s=new z,c=new z;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let d=h(r);m(o,u+0,e,d),m(s,u+2,t,d),m(c,u+4,n,d)}}function m(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function h(e){return Math.atan2(e.z,-e.x)}function g(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},Li=class e extends Ii{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=1/n,i=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-r,-n,0,-r,n,0,r,-n,0,r,n,-r,-n,0,-r,n,0,r,-n,0,r,n,0,-n,0,-r,n,0,-r,-n,0,r,n,0,r];super(i,[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9],e,t),this.type=`DodecahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},Ri=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){I(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),c=n[r]-a,c<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new z:new B);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new B,r=[],i=[],a=[],o=new B,s=new en;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new B)}i[0]=new B,a[0]=new B;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(R(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(R(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},zi=class extends Ri{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new z){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Bi=class extends zi{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function Vi(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var Hi=new B,Ui=new B,Wi=new Vi,Gi=new Vi,Ki=new Vi,qi=class extends Ri{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new B){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1);let c,l;this.closed||o>0?c=r[(o-1)%i]:(Ui.subVectors(r[0],r[1]).add(r[0]),c=Ui);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(Hi.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=Hi),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),Wi.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),Gi.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),Ki.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(Wi.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),Gi.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),Ki.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(Wi.calc(s),Gi.calc(s),Ki.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new B().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Ji(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function Yi(e,t){let n=1-e;return n*n*t}function Xi(e,t){return 2*(1-e)*e*t}function Zi(e,t){return e*e*t}function Qi(e,t,n,r){return Yi(e,t)+Xi(e,n)+Zi(e,r)}function $i(e,t){let n=1-e;return n*n*n*t}function ea(e,t){let n=1-e;return 3*n*n*e*t}function ta(e,t){return 3*(1-e)*e*e*t}function na(e,t){return e*e*e*t}function ra(e,t,n,r,i){return $i(e,t)+ea(e,n)+ta(e,r)+na(e,i)}var ia=class extends Ri{constructor(e=new z,t=new z,n=new z,r=new z){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new z){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(ra(e,r.x,i.x,a.x,o.x),ra(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},aa=class extends Ri{constructor(e=new B,t=new B,n=new B,r=new B){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new B){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(ra(e,r.x,i.x,a.x,o.x),ra(e,r.y,i.y,a.y,o.y),ra(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},oa=class extends Ri{constructor(e=new z,t=new z){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new z){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new z){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},sa=class extends Ri{constructor(e=new B,t=new B){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new B){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new B){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ca=class extends Ri{constructor(e=new z,t=new z,n=new z){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new z){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(Qi(e,r.x,i.x,a.x),Qi(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},la=class extends Ri{constructor(e=new B,t=new B,n=new B){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new B){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(Qi(e,r.x,i.x,a.x),Qi(e,r.y,i.y,a.y),Qi(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ua=Object.freeze({__proto__:null,ArcCurve:Bi,CatmullRomCurve3:qi,CubicBezierCurve:ia,CubicBezierCurve3:aa,EllipseCurve:zi,LineCurve:oa,LineCurve3:sa,QuadraticBezierCurve:ca,QuadraticBezierCurve3:la,SplineCurve:class extends Ri{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new z){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(Ji(o,s.x,c.x,l.x,u.x),Ji(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new z().fromArray(n))}return this}}}),da=class e extends Ii{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},fa=class e extends Ii{constructor(e=1,t=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],e,t),this.type=`OctahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},pa=class e extends jr{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new yr(p,3)),this.setAttribute(`normal`,new yr(m,3)),this.setAttribute(`uv`,new yr(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},ma=class e extends jr{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new B,p=new z;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r,a=r+n+1,s=r+n+2,c=r+1;o.push(i,a,c),o.push(a,s,c)}}this.setIndex(o),this.setAttribute(`position`,new yr(s,3)),this.setAttribute(`normal`,new yr(c,3)),this.setAttribute(`uv`,new yr(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},ha=class e extends jr{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new B,d=new B,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new yr(p,3)),this.setAttribute(`normal`,new yr(m,3)),this.setAttribute(`uv`,new yr(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},ga=class e extends Ii{constructor(e=1,t=0){super([1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],[2,1,0,0,3,2,1,3,0,2,3,1],e,t),this.type=`TetrahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},W=class e extends jr{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new B,f=new B,p=new B;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new yr(c,3)),this.setAttribute(`normal`,new yr(l,3)),this.setAttribute(`uv`,new yr(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},_a=class e extends jr{constructor(e=new la(new B(-1,-1,0),new B(-1,1,0),new B(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new B,s=new B,c=new z,l=new B,u=[],d=[],f=[],p=[];m(),this.setIndex(p),this.setAttribute(`position`,new yr(u,3)),this.setAttribute(`normal`,new yr(d,3)),this.setAttribute(`uv`,new yr(f,2));function m(){for(let e=0;e<t;e++)h(e);h(i===!1?t:0),_(),g()}function h(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}function g(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}function _(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new ua[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function va(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(ba(i))i.isRenderTargetTexture?(I(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(ba(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function ya(e){let t={};for(let n=0;n<e.length;n++){let r=va(e[n]);for(let e in r)t[e]=r[e]}return t}function ba(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function xa(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function Sa(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Rt.workingColorSpace}var Ca={clone:va,merge:ya},wa=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Ta=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ea=class extends Lr{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=wa,this.fragmentShader=Ta,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=va(e.uniforms),this.uniformsGroups=xa(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new H().setHex(r.value);break;case`v2`:this.uniforms[n].value=new z().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new B().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new Yt().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new V().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new en().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Da=class extends Ea{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},Oa=class extends Lr{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new H(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new H(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new z(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new dn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},ka=class extends Oa{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:``,PHYSICAL:``},this.type=`MeshPhysicalMaterial`,this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new z(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return R(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new H(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new H(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new H(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:``,PHYSICAL:``},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}},Aa=class extends Lr{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new H(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new H(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new z(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new dn,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},ja=class extends Lr{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=F,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Ma=class extends Lr{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},Na=class extends _i{constructor(e){super(),this.isLineDashedMaterial=!0,this.type=`LineDashedMaterial`,this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function Pa(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function Fa(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var Ia=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];validate_interval:{seek:{let a;linear_scan:{forward_scan:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break forward_scan;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break seek}a=t.length;break linear_scan}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break seek}a=n,n=0;break linear_scan}break validate_interval}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},La=class extends Ia{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Re,endingEnd:Re}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case P:i=e,o=2*t-n;break;case ze:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case P:a=e,s=2*n-t;break;case ze:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},Ra=class extends Ia{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},za=class extends Ia{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Ba=class extends Ia{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=Ua(n,t,g,y,r);i[p]=Va(x,o,_,b,m)}return i}};function Va(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function Ha(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function Ua(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=Va(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=Ha(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var Wa=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=Pa(t,this.TimeBufferType),this.values=Pa(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Pa(e.times,Array),values:Pa(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),Fa(e.settings)&&(n.settings={inTangents:Pa(e.settings.inTangents,Array),outTangents:Pa(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new za(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ra(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new La(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Ba(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Fe:t=this.InterpolantFactoryMethodDiscrete;break;case N:t=this.InterpolantFactoryMethodLinear;break;case Ie:t=this.InterpolantFactoryMethodSmooth;break;case Le:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return I(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Fe;case this.InterpolantFactoryMethodLinear:return N;case this.InterpolantFactoryMethodSmooth:return Ie;case this.InterpolantFactoryMethodBezier:return Le}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;Fa(this.settings)&&(Ga(this.settings.inTangents,e),Ga(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(L(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(L(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){L(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){L(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&Ye(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){L(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===Ie,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,Fa(this.settings)&&(r.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),r}};function Ga(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}Wa.prototype.ValueTypeName=``,Wa.prototype.TimeBufferType=Float32Array,Wa.prototype.ValueBufferType=Float32Array,Wa.prototype.DefaultInterpolation=N;var Ka=class extends Wa{constructor(e,t,n){super(e,t,n)}};Ka.prototype.ValueTypeName=`bool`,Ka.prototype.ValueBufferType=Array,Ka.prototype.DefaultInterpolation=Fe,Ka.prototype.InterpolantFactoryMethodLinear=void 0,Ka.prototype.InterpolantFactoryMethodSmooth=void 0;var qa=class extends Wa{constructor(e,t,n,r){super(e,t,n,r)}};qa.prototype.ValueTypeName=`color`;var Ja=class extends Wa{constructor(e,t,n,r){super(e,t,n,r)}};Ja.prototype.ValueTypeName=`number`;var Ya=class extends Ia{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)jt.slerpFlat(i,0,a,c-o,a,c,s);return i}},Xa=class extends Wa{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new Ya(this.times,this.values,this.getValueSize(),e)}};Xa.prototype.ValueTypeName=`quaternion`,Xa.prototype.InterpolantFactoryMethodSmooth=void 0;var Za=class extends Wa{constructor(e,t,n){super(e,t,n)}};Za.prototype.ValueTypeName=`string`,Za.prototype.ValueBufferType=Array,Za.prototype.DefaultInterpolation=Fe,Za.prototype.InterpolantFactoryMethodLinear=void 0,Za.prototype.InterpolantFactoryMethodSmooth=void 0;var Qa=class extends Wa{constructor(e,t,n,r){super(e,t,n,r)}};Qa.prototype.ValueTypeName=`vector`;var $a={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(eo(e)||(this.files[e]=t))},get:function(e){if(this.enabled!==!1&&!eo(e))return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function eo(e){try{let t=e.slice(e.indexOf(`:`)+1);return new URL(t).protocol===`blob:`}catch{return!1}}var to=new class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return e=e.normalize(`NFC`),s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||=new AbortController,this._abortController}},no=class{constructor(e){this.manager=e===void 0?to:e,this.crossOrigin=`anonymous`,this.withCredentials=!1,this.path=``,this.resourcePath=``,this.requestHeader={},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,i){n.load(e,r,t,i)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};no.DEFAULT_MATERIAL_NAME=`__DEFAULT`;var ro=new WeakMap,io=class extends no{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=$a.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)i.manager.itemStart(e),setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);else{let e=ro.get(a);e===void 0&&(e=[],ro.set(a,e)),e.push({onLoad:t,onError:r})}return a}let o=Xe(`img`);function s(){l(),t&&t(this);let n=ro.get(this)||[];for(let e=0;e<n.length;e++){let t=n[e];t.onLoad&&t.onLoad(this)}ro.delete(this),i.manager.itemEnd(e)}function c(t){l(),r&&r(t),$a.remove(`image:${e}`);let n=ro.get(this)||[];for(let e=0;e<n.length;e++){let r=n[e];r.onError&&r.onError(t)}ro.delete(this),i.manager.itemError(e),i.manager.itemEnd(e)}function l(){o.removeEventListener(`load`,s,!1),o.removeEventListener(`error`,c,!1)}return o.addEventListener(`load`,s,!1),o.addEventListener(`error`,c,!1),e.slice(0,5)!==`data:`&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),$a.add(`image:${e}`,o),i.manager.itemStart(e),o.src=e,o}},ao=class extends no{constructor(e){super(e)}load(e,t,n,r){let i=new Jt,a=new io(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(e){i.image=e,i.needsUpdate=!0,t!==void 0&&t(i)},n,r),i}},oo=class extends On{constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new H(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},so=class extends oo{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(On.DEFAULT_UP),this.updateMatrix(),this.groundColor=new H(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},co=new en,lo=new B,uo=new B,fo=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new z(512,512),this.mapType=l,this.map=null,this.mapPass=null,this.matrix=new en,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new gi,this._frameExtents=new z(1,1),this._viewportCount=1,this._viewports=[new Yt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;lo.setFromMatrixPosition(e.matrixWorld),t.position.copy(lo),uo.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(uo),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){co.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(co,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(co)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},po=new B,mo=new jt,ho=new B,go=class extends On{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new en,this.projectionMatrix=new en,this.projectionMatrixInverse=new en,this.coordinateSystem=qe,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(po,mo,ho),ho.x===1&&ho.y===1&&ho.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(po,mo,ho.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(po,mo,ho),ho.x===1&&ho.y===1&&ho.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(po,mo,ho.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},_o=new B,vo=new z,yo=new z,bo=class extends go{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ct*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(st*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ct*2*Math.atan(Math.tan(st*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){_o.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(_o.x,_o.y).multiplyScalar(-e/_o.z),_o.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(_o.x,_o.y).multiplyScalar(-e/_o.z)}getViewSize(e,t){return this.getViewBounds(e,vo,yo),t.subVectors(yo,vo)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(st*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},xo=class extends fo{constructor(){super(new bo(90,1,.5,500)),this.isPointLightShadow=!0}},So=class extends oo{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new xo}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Co=class extends go{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},wo=class extends fo{constructor(){super(new Co(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},To=class extends oo{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(On.DEFAULT_UP),this.updateMatrix(),this.target=new On,this.shadow=new wo}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},Eo=class extends oo{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type=`AmbientLight`}},Do=-90,Oo=1,ko=class extends On{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new bo(Do,Oo,e,t);r.layers=this.layers,this.add(r);let i=new bo(Do,Oo,e,t);i.layers=this.layers,this.add(i);let a=new bo(Do,Oo,e,t);a.layers=this.layers,this.add(a);let o=new bo(Do,Oo,e,t);o.layers=this.layers,this.add(o);let s=new bo(Do,Oo,e,t);s.layers=this.layers,this.add(s);let c=new bo(Do,Oo,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Ao=class extends bo{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}},jo=`\\[\\]\\.:\\/`,Mo=RegExp(`[\\[\\]\\.:\\/]`,`g`),No=`[^\\[\\]\\.:\\/]`,Po=`[^`+jo.replace(`\\.`,``)+`]`,Fo=`((?:WC+[\\/:])*)`.replace(`WC`,No),Io=`(WCOD+)?`.replace(`WCOD`,Po),Lo=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,No),Ro=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,No),zo=RegExp(`^`+Fo+Io+Lo+Ro+`$`),Bo=[`material`,`materials`,`bones`,`map`],Vo=class{constructor(e,t,n){let r=n||Ho.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Ho=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(Mo,``)}static parseTrackName(e){let t=zo.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);Bo.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){I(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){L(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){L(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){L(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){L(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){L(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){L(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){L(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;L(`PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){L(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){L(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ho.Composite=Vo,Ho.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},Ho.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},Ho.prototype.GetterByBindingType=[Ho.prototype._getValue_direct,Ho.prototype._getValue_array,Ho.prototype._getValue_arrayElement,Ho.prototype._getValue_toArray],Ho.prototype.SetterByBindingTypeAndVersioning=[[Ho.prototype._setValue_direct,Ho.prototype._setValue_direct_setNeedsUpdate,Ho.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ho.prototype._setValue_array,Ho.prototype._setValue_array_setNeedsUpdate,Ho.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ho.prototype._setValue_arrayElement,Ho.prototype._setValue_arrayElement_setNeedsUpdate,Ho.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ho.prototype._setValue_fromArray,Ho.prototype._setValue_fromArray_setNeedsUpdate,Ho.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Uo=new en,Wo=class{constructor(e,t,n=0,r=1/0){this.ray=new Hr(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new fn,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):L(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return Uo.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Uo),this}intersectObject(e,t=!0,n=[]){return Ko(e,this,n,t),n.sort(Go),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)Ko(e[r],this,n,t);return n.sort(Go),n}};function Go(e,t){return e.distance-t.distance}function Ko(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)Ko(r[e],t,n,!0)}}(class e{static{e.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}});var qo=new B,Jo,Yo,Xo=class extends On{constructor(e=new B(0,0,1),t=new B(0,0,0),n=1,r=16776960,i=n*.2,a=i*.2){super(),this.type=`ArrowHelper`,Jo===void 0&&(Jo=new jr,Jo.setAttribute(`position`,new yr([0,0,0,0,1,0],3)),Yo=new Fi(.5,1,5,1),Yo.translate(0,-.5,0)),this.position.copy(t),this.line=new Ti(Jo,new _i({color:r,toneMapped:!1})),this.line.matrixAutoUpdate=!1,this.add(this.line),this.cone=new U(Yo,new Ur({color:r,toneMapped:!1})),this.cone.matrixAutoUpdate=!1,this.add(this.cone),this.setDirection(e),this.setLength(n,i,a)}setDirection(e){if(e.y>.99999)this.quaternion.set(0,0,0,1);else if(e.y<-.99999)this.quaternion.set(1,0,0,0);else{qo.set(e.z,0,-e.x).normalize();let t=Math.acos(e.y);this.quaternion.setFromAxisAngle(qo,t)}}setLength(e,t=e*.2,n=t*.2){this.line.scale.set(1,Math.max(1e-4,e-t),1),this.line.updateMatrix(),this.cone.scale.set(n,t,n),this.cone.position.y=e,this.cone.updateMatrix()}setColor(e){this.line.material.color.set(e),this.cone.material.color.set(e)}copy(e){return super.copy(e,!1),this.line.copy(e.line),this.cone.copy(e.cone),this}dispose(){super.dispose(),this.line.geometry.dispose(),this.line.material.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}};function Zo(e,t,n,r){let i=Qo(r);switch(n){case S:return e*t;case D:return e*t/i.components*i.byteLength;case ee:return e*t/i.components*i.byteLength;case te:return e*t*2/i.components*i.byteLength;case O:return e*t*2/i.components*i.byteLength;case C:return e*t*3/i.components*i.byteLength;case w:return e*t*4/i.components*i.byteLength;case ne:return e*t*4/i.components*i.byteLength;case k:case re:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case A:case ie:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ae:case se:return Math.max(e,16)*Math.max(t,8)/4;case j:case oe:return Math.max(e,8)*Math.max(t,8)/2;case ce:case le:case de:case M:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ue:case fe:case pe:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case me:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case he:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case ge:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case _e:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case ve:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case ye:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case be:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case xe:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Se:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case Ce:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case we:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Te:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Ee:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case De:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Oe:case ke:case Ae:return Math.ceil(e/4)*Math.ceil(t/4)*16;case je:case Me:return Math.ceil(e/4)*Math.ceil(t/4)*8;case Ne:case Pe:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function Qo(e){switch(e){case l:case u:return{byteLength:1,components:1};case f:case d:case g:return{byteLength:2,components:1};case _:case v:return{byteLength:2,components:4};case m:case p:case h:return{byteLength:4,components:1};case b:case x:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`186`}})),typeof window<`u`&&(window.__THREE__?I(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`186`);function $o(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function es(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var ts={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},G={common:{diffuse:{value:new H(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new V},alphaMap:{value:null},alphaMapTransform:{value:new V},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new V}},envmap:{envMap:{value:null},envMapRotation:{value:new V},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new V}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new V}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new V},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new V},normalScale:{value:new z(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new V},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new V}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new V}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new V}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new H(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new B},probesMax:{value:new B},probesResolution:{value:new B}},points:{diffuse:{value:new H(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new V},alphaTest:{value:0},uvTransform:{value:new V}},sprite:{diffuse:{value:new H(16777215)},opacity:{value:1},center:{value:new z(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new V},alphaMap:{value:null},alphaMapTransform:{value:new V},alphaTest:{value:0}}},ns={basic:{uniforms:ya([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.fog]),vertexShader:ts.meshbasic_vert,fragmentShader:ts.meshbasic_frag},lambert:{uniforms:ya([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new H(0)},envMapIntensity:{value:1}}]),vertexShader:ts.meshlambert_vert,fragmentShader:ts.meshlambert_frag},phong:{uniforms:ya([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new H(0)},specular:{value:new H(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ts.meshphong_vert,fragmentShader:ts.meshphong_frag},standard:{uniforms:ya([G.common,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.roughnessmap,G.metalnessmap,G.fog,G.lights,{emissive:{value:new H(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ts.meshphysical_vert,fragmentShader:ts.meshphysical_frag},toon:{uniforms:ya([G.common,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.gradientmap,G.fog,G.lights,{emissive:{value:new H(0)}}]),vertexShader:ts.meshtoon_vert,fragmentShader:ts.meshtoon_frag},matcap:{uniforms:ya([G.common,G.bumpmap,G.normalmap,G.displacementmap,G.fog,{matcap:{value:null}}]),vertexShader:ts.meshmatcap_vert,fragmentShader:ts.meshmatcap_frag},points:{uniforms:ya([G.points,G.fog]),vertexShader:ts.points_vert,fragmentShader:ts.points_frag},dashed:{uniforms:ya([G.common,G.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ts.linedashed_vert,fragmentShader:ts.linedashed_frag},depth:{uniforms:ya([G.common,G.displacementmap]),vertexShader:ts.depth_vert,fragmentShader:ts.depth_frag},normal:{uniforms:ya([G.common,G.bumpmap,G.normalmap,G.displacementmap,{opacity:{value:1}}]),vertexShader:ts.meshnormal_vert,fragmentShader:ts.meshnormal_frag},sprite:{uniforms:ya([G.sprite,G.fog]),vertexShader:ts.sprite_vert,fragmentShader:ts.sprite_frag},background:{uniforms:{uvTransform:{value:new V},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ts.background_vert,fragmentShader:ts.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new V}},vertexShader:ts.backgroundCube_vert,fragmentShader:ts.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ts.cube_vert,fragmentShader:ts.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ts.equirect_vert,fragmentShader:ts.equirect_frag},distance:{uniforms:ya([G.common,G.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ts.distance_vert,fragmentShader:ts.distance_frag},shadow:{uniforms:ya([G.lights,G.fog,{color:{value:new H(0)},opacity:{value:1}}]),vertexShader:ts.shadow_vert,fragmentShader:ts.shadow_frag}};ns.physical={uniforms:ya([ns.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new V},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new V},clearcoatNormalScale:{value:new z(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new V},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new V},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new V},sheen:{value:0},sheenColor:{value:new H(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new V},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new V},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new V},transmissionSamplerSize:{value:new z},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new V},attenuationDistance:{value:0},attenuationColor:{value:new H(0)},specularColor:{value:new H(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new V},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new V},anisotropyVector:{value:new z},anisotropyMap:{value:null},anisotropyMapTransform:{value:new V}}]),vertexShader:ts.meshphysical_vert,fragmentShader:ts.meshphysical_frag};var rs={r:0,b:0,g:0},is=new en,as=new V;as.set(-1,0,0,0,1,0,0,0,1);function os(e,t,n,r,i,a){let o=new H(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&(i.isCubeTexture||i.mapping===306)?(l===void 0&&(l=new U(new Mi(1,1,1),new Ea({name:`BackgroundCubeMaterial`,uniforms:va(ns.backgroundCube.uniforms),vertexShader:ns.backgroundCube.vertexShader,fragmentShader:ns.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(is.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isCubeTexture&&i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(as),l.material.toneMapped=Rt.getTransfer(i.colorSpace)!==Ue,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new U(new pa(2,2),new Ea({name:`BackgroundMaterial`,uniforms:va(ns.background.uniforms),vertexShader:ns.background.vertexShader,fragmentShader:ns.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Rt.getTransfer(i.colorSpace)!==Ue,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(rs,Sa(e)),n.buffers.color.setClear(rs.r,rs.g,rs.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function ss(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,p=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function cs(e,t,n){let r;function i(e){r=e}function a(t,i){e.drawArrays(r,t,i),n.update(i,r,1)}function o(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}function s(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}this.setMode=i,this.render=a,this.renderInstances=o,this.renderMultiDraw=s}function ls(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(I(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.logarithmicDepthBuffer===!0,f=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`);n.reversedDepthBuffer===!0&&f===!1&&I(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function us(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Fr,s=new V,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var ds=4,fs=6,ps=20,ms=256,hs=new Co,gs=new H,_s=null,vs=0,ys=0,bs=!1,xs=new B,Ss=new B,Cs=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=xs}=i;_s=this._renderer.getRenderTarget(),vs=this._renderer.getActiveCubeFace(),ys=this._renderer.getActiveMipmapLevel(),bs=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,r,s,o),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=As(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ks(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(_s,vs,ys),this._renderer.xr.enabled=bs,e.scissorTest=!1,Es(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),_s=this._renderer.getRenderTarget(),vs=this._renderer.getActiveCubeFace(),ys=this._renderer.getActiveMipmapLevel(),bs=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:o,minFilter:o,generateMipmaps:!1,type:g,format:w,colorSpace:Ve,depthBuffer:!1},r=Ts(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Ts(e,t,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=ws(r)),this._blurMaterial=Os(r,e,t),this._ggxMaterial=Ds(r,e,t)}return r}_compileMaterial(e){let t=new U(new jr,e);this._renderer.compile(t,hs)}_sceneToCubeUV(e,t,n,r,i){let a=new bo(90,1,t,n),o=[1,-1,1,1,1,1],s=[1,1,1,-1,-1,-1],c=this._renderer,l=c.autoClear,u=c.toneMapping;c.getClearColor(gs),c.toneMapping=0,c.autoClear=!1,c.state.buffers.depth.getReversed()&&(c.setRenderTarget(r),c.clearDepth(),c.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new U(new Mi,new Ur({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1})));let d=this._backgroundBox,f=d.material,p=!1,m=e.background;m?m.isColor&&(f.color.copy(m),e.background=null,p=!0):(f.color.copy(gs),p=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x+s[t],i.y,i.z)):n===1?(a.up.set(0,0,o[t]),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y+s[t],i.z)):(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y,i.z+s[t]));let l=this._cubeSize;Es(r,n*l,t>2?l:0,l,l),c.setRenderTarget(r),p&&c.render(d,a),c.render(e,a)}c.toneMapping=u,c.autoClear=l,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=As()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=ks());let i=r?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=i;let o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;Es(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,hs)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodMeshes.length;for(let t=1;t<r;t++)this._applyGGXFilter(e,t-1,t);t.autoClear=n}_applyGGXFilter(e,t,n){let r=this._renderer,i=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let s=a.uniforms,c=n/(this._lodMeshes.length-1),l=t/(this._lodMeshes.length-1),u=Math.sqrt(c*c-l*l)*(c*1.25),{_lodMax:d}=this,f=this._sizeLods[n],p=3*f*(n>d-ds?n-d+ds:0),m=4*(this._cubeSize-f);s.envMap.value=e.texture,s.roughness.value=u,s.mipInt.value=d-t,Es(i,p,m,3*f,2*f),r.setRenderTarget(i),r.render(o,hs),s.envMap.value=i.texture,s.roughness.value=0,s.mipInt.value=d-n,Es(e,p,m,3*f,2*f),r.setRenderTarget(e),r.render(o,hs)}_blur(e,t,n,r){let i=this._pingPongRenderTarget,a=Math.min(r,Math.PI)/Math.SQRT2;this._blurPass(e,i,t,n,a),this._blurPass(i,e,n,n,a)}_blurPass(e,t,n,r,i){let a=this._renderer,o=this._blurMaterial,s=this._lodMeshes[r];s.material=o;let c=o.uniforms;c.envMap.value=e.texture,c.sigma.value=i,c.mipInt.value=this._lodMax-n;let l=this._sizeLods[r];Es(t,3*l*(r>this._lodMax-ds?r-this._lodMax+ds:0),4*(this._cubeSize-l),3*l,2*l),a.setRenderTarget(t),a.render(s,hs)}};function ws(e){let t=[],n=[],r=e,i=e-ds+1+fs;for(let e=0;e<i;e++){let e=2**r;t.push(e);let i=1/(e-2),a=-i,o=1+i,s=[a,a,o,a,o,o,a,a,o,o,a,o],c=new Float32Array(108),l=new Float32Array(108);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];c.set(r,18*e);for(let t=0;t<6;t++){let n=s[t*2]*2-1,r=s[t*2+1]*2-1;e===0?Ss.set(1,r,n):e===1?Ss.set(-n,1,-r):e===2?Ss.set(-n,r,1):e===3?Ss.set(-1,r,-n):e===4?Ss.set(-n,-1,r):Ss.set(n,r,-1),Ss.toArray(l,(e*6+t)*3)}}let u=new jr;u.setAttribute(`position`,new gr(c,3)),u.setAttribute(`outputDirection`,new gr(l,3)),n.push(new U(u,null)),r>ds&&r--}return{lodMeshes:n,sizeLods:t}}function Ts(e,t,n){let r=new Zt(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function Es(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function Ds(e,t,n){return new Ea({name:`PMREMGGXConvolution`,defines:{GGX_SAMPLES:ms,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:js(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Os(e,t,n){return new Ea({name:`SphericalGaussianBlur`,defines:{SAMPLES:ps,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:js(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float sigma;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359
			#define GOLDEN_ANGLE 2.39996322973

			void main() {

				if ( sigma == 0.0 ) {

					gl_FragColor = vec4( bilinearCubeUV( envMap, vOutputDirection, mipInt ), 1.0 );
					return;

				}

				vec3 outputDirection = normalize( vOutputDirection );

				vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, outputDirection ) );
				vec3 bitangent = cross( outputDirection, tangent );

				// Truncate the kernel at three standard deviations or at the antipode.
				float thetaMax = min( 3.0 * sigma, PI );
				float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

				vec3 accumColor = vec3( 0.0 );
				float accumWeight = 0.0;

				for ( int i = 0; i < SAMPLES; i ++ ) {

					// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
					float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
					float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
					float phi = float( i ) * GOLDEN_ANGLE;

					vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
					vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

					// Correct the planar sample density to solid angle.
					float weight = sin( theta ) / theta;

					accumColor += weight * bilinearCubeUV( envMap, sampleDirection, mipInt );
					accumWeight += weight;

				}

				gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function ks(){return new Ea({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:js(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function As(){return new Ea({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:js(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function js(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var Ms=class extends Zt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Di(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Mi(5,5,5),i=new Ea({name:`CubemapFromEquirect`,uniforms:va(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new U(r,i),s=t.minFilter;return t.minFilter===1008&&(t.minFilter=o),new ko(1,10,this).update(e,a),t.minFilter=s,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}};function Ns(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n)){let e=t.get(n).texture;return s(e,n.mapping)}{let r=n.image;if(r&&r.height>0){let i=new Ms(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new Cs(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new Cs(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Ps(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&tt(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Fs(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e,t){return i[t.id]===!0?t:(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++,t)}function c(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function l(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(i===void 0)return;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else{let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}let s=new(i.count>=65535?vr:_r)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}function u(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)}return{get:s,update:c,getWireframeAttribute:u}}function Is(e,t,n){let r;function i(e){r=e}let a,o;function s(e){a=e.type,o=e.bytesPerElement}function c(t,i){e.drawElements(r,i,a,t*o),n.update(i,r,1)}function l(t,i,s){s!==0&&(e.drawElementsInstanced(r,i,a,t*o,s),n.update(i,r,s))}function u(e,i,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,i,0,a,e,0,o);let s=0;for(let e=0;e<o;e++)s+=i[e];n.update(s,r,1)}this.setMode=i,this.setIndex=s,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function Ls(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:L(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function Rs(e,t,n){let r=new WeakMap,i=new Yt;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let g=new Float32Array(p*m*4*u),_=new Qt(g,p,m,u);_.type=h,_.needsUpdate=!0;let v=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),g[d+s+0]=i.x,g[d+s+1]=i.y,g[d+s+2]=i.z,g[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),g[d+s+4]=i.x,g[d+s+5]=i.y,g[d+s+6]=i.z,g[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),g[d+s+8]=i.x,g[d+s+9]=i.y,g[d+s+10]=i.z,g[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:_,size:new z(p,m)},r.set(o,d);function y(){_.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function zs(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var Bs={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function Vs(e,t,n,r,i,a){let o=new Zt(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=new jr;l.setAttribute(`position`,new yr([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute(`uv`,new yr([0,2,0,0,2,0],2));let u=new Da({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new U(l,u),f=new Co(-1,1,1,-1,0,1),p=null,m=null,h=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new Zt(t,n,{type:g,depthBuffer:!1,stencilBuffer:!1}),c=new Zt(t,n,{type:g,depthBuffer:!1,stencilBuffer:!1}));for(let e=0;e<y.length;e++){let r=y[e];r.setSize&&r.setSize(t,n)}},this.begin=function(e,t){if(h||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,h=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(p!==e.outputColorSpace||m!==e.toneMapping){p=e.outputColorSpace,m=e.toneMapping,u.defines={},Rt.getTransfer(p)===`srgb`&&(u.defines.SRGB_TRANSFER=``);let t=Bs[m];t&&(u.defines[t]=``),u.needsUpdate=!0}u.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(d,f),v=null,h=!1},this.isCompositing=function(){return h},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l.dispose(),u.dispose()}}var Hs=new Jt,Us=new ki(1,1),Ws=new Qt,Gs=new $t,Ks=new Di,qs=[],Js=[],Ys=new Float32Array(16),Xs=new Float32Array(9),Zs=new Float32Array(4);function Qs(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=qs[i];if(a===void 0&&(a=new Float32Array(i),qs[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function $s(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function ec(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function tc(e,t){let n=Js[t];n===void 0&&(n=new Int32Array(t),Js[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function nc(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function rc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if($s(n,t))return;e.uniform2fv(this.addr,t),ec(n,t)}}function ic(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if($s(n,t))return;e.uniform3fv(this.addr,t),ec(n,t)}}function ac(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if($s(n,t))return;e.uniform4fv(this.addr,t),ec(n,t)}}function oc(e,t){let n=this.cache,r=t.elements;if(r===void 0){if($s(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),ec(n,t)}else{if($s(n,r))return;Zs.set(r),e.uniformMatrix2fv(this.addr,!1,Zs),ec(n,r)}}function sc(e,t){let n=this.cache,r=t.elements;if(r===void 0){if($s(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),ec(n,t)}else{if($s(n,r))return;Xs.set(r),e.uniformMatrix3fv(this.addr,!1,Xs),ec(n,r)}}function cc(e,t){let n=this.cache,r=t.elements;if(r===void 0){if($s(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),ec(n,t)}else{if($s(n,r))return;Ys.set(r),e.uniformMatrix4fv(this.addr,!1,Ys),ec(n,r)}}function lc(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function uc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if($s(n,t))return;e.uniform2iv(this.addr,t),ec(n,t)}}function dc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if($s(n,t))return;e.uniform3iv(this.addr,t),ec(n,t)}}function fc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if($s(n,t))return;e.uniform4iv(this.addr,t),ec(n,t)}}function pc(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function mc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if($s(n,t))return;e.uniform2uiv(this.addr,t),ec(n,t)}}function hc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if($s(n,t))return;e.uniform3uiv(this.addr,t),ec(n,t)}}function gc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if($s(n,t))return;e.uniform4uiv(this.addr,t),ec(n,t)}}function _c(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;this.type===e.SAMPLER_2D_SHADOW?(Us.compareFunction=n.isReversedDepthBuffer()?518:515,a=Us):a=Hs,n.setTexture2D(t||a,i)}function vc(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Gs,i)}function yc(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||Ks,i)}function bc(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||Ws,i)}function xc(e){switch(e){case 5126:return nc;case 35664:return rc;case 35665:return ic;case 35666:return ac;case 35674:return oc;case 35675:return sc;case 35676:return cc;case 5124:case 35670:return lc;case 35667:case 35671:return uc;case 35668:case 35672:return dc;case 35669:case 35673:return fc;case 5125:return pc;case 36294:return mc;case 36295:return hc;case 36296:return gc;case 35678:case 36198:case 36298:case 36306:case 35682:return _c;case 35679:case 36299:case 36307:return vc;case 35680:case 36300:case 36308:case 36293:return yc;case 36289:case 36303:case 36311:case 36292:return bc}}function Sc(e,t){e.uniform1fv(this.addr,t)}function Cc(e,t){let n=Qs(t,this.size,2);e.uniform2fv(this.addr,n)}function wc(e,t){let n=Qs(t,this.size,3);e.uniform3fv(this.addr,n)}function Tc(e,t){let n=Qs(t,this.size,4);e.uniform4fv(this.addr,n)}function Ec(e,t){let n=Qs(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Dc(e,t){let n=Qs(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Oc(e,t){let n=Qs(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function kc(e,t){e.uniform1iv(this.addr,t)}function Ac(e,t){e.uniform2iv(this.addr,t)}function jc(e,t){e.uniform3iv(this.addr,t)}function Mc(e,t){e.uniform4iv(this.addr,t)}function Nc(e,t){e.uniform1uiv(this.addr,t)}function Pc(e,t){e.uniform2uiv(this.addr,t)}function Fc(e,t){e.uniform3uiv(this.addr,t)}function Ic(e,t){e.uniform4uiv(this.addr,t)}function Lc(e,t,n){let r=this.cache,i=t.length,a=tc(n,i);$s(r,a)||(e.uniform1iv(this.addr,a),ec(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?Us:Hs;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function Rc(e,t,n){let r=this.cache,i=t.length,a=tc(n,i);$s(r,a)||(e.uniform1iv(this.addr,a),ec(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Gs,a[e])}function zc(e,t,n){let r=this.cache,i=t.length,a=tc(n,i);$s(r,a)||(e.uniform1iv(this.addr,a),ec(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||Ks,a[e])}function Bc(e,t,n){let r=this.cache,i=t.length,a=tc(n,i);$s(r,a)||(e.uniform1iv(this.addr,a),ec(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||Ws,a[e])}function Vc(e){switch(e){case 5126:return Sc;case 35664:return Cc;case 35665:return wc;case 35666:return Tc;case 35674:return Ec;case 35675:return Dc;case 35676:return Oc;case 5124:case 35670:return kc;case 35667:case 35671:return Ac;case 35668:case 35672:return jc;case 35669:case 35673:return Mc;case 5125:return Nc;case 36294:return Pc;case 36295:return Fc;case 36296:return Ic;case 35678:case 36198:case 36298:case 36306:case 35682:return Lc;case 35679:case 36299:case 36307:return Rc;case 35680:case 36300:case 36308:case 36293:return zc;case 36289:case 36303:case 36311:case 36292:return Bc}}var Hc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=xc(t.type)}},Uc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Vc(t.type)}},Wc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},Gc=/(\w+)(\])?(\[|\.)?/g;function Kc(e,t){e.seq.push(t),e.map[t.id]=t}function qc(e,t,n){let r=e.name,i=r.length;for(Gc.lastIndex=0;;){let a=Gc.exec(r),o=Gc.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){Kc(n,l===void 0?new Hc(s,e,t):new Uc(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new Wc(s),Kc(n,e)),n=e}}}var Jc=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);qc(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function Yc(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var Xc=37297,Zc=0;function Qc(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var $c=new V;function el(e){Rt._getMatrix($c,Rt.workingColorSpace,e);let t=`mat3( ${$c.elements.map(e=>e.toFixed(4))} )`;switch(Rt.getTransfer(e)){case He:return[t,`LinearTransferOETF`];case Ue:return[t,`sRGBTransferOETF`];default:return I(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function tl(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+Qc(e.getShaderSource(t),r)}return i}function nl(e,t){let n=el(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}var rl={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function il(e,t){let n=rl[t];return n===void 0?(I(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var al=new B;function ol(){return Rt.getLuminanceCoefficients(al),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${al.x.toFixed(4)}, ${al.y.toFixed(4)}, ${al.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function sl(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(ul).join(`
`)}function cl(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function ll(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function ul(e){return e!==``}function dl(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function fl(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var pl=/^[ \t]*#include +<([\w\d./]+)>/gm;function ml(e){return e.replace(pl,gl)}var hl=new Map;function gl(e,t){let n=ts[t];if(n===void 0){let e=hl.get(t);if(e!==void 0)n=ts[e],I(`WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`)}return ml(n)}var _l=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function vl(e){return e.replace(_l,yl)}function yl(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function bl(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var xl={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function Sl(e){return xl[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Cl={301:`ENVMAP_TYPE_CUBE`,302:`ENVMAP_TYPE_CUBE`,306:`ENVMAP_TYPE_CUBE_UV`};function wl(e){return e.envMap===!1?`ENVMAP_TYPE_CUBE`:Cl[e.envMapMode]||`ENVMAP_TYPE_CUBE`}var Tl={302:`ENVMAP_MODE_REFRACTION`};function El(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:Tl[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var Dl={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Ol(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:Dl[e.combine]||`ENVMAP_BLENDING_NONE`}function kl(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function Al(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Sl(n),l=wl(n),u=El(n),d=Ol(n),f=kl(n),p=sl(n),m=cl(a),h=i.createProgram(),g,_,v=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(ul).join(`
`),g.length>0&&(g+=`
`),_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(ul).join(`
`),_.length>0&&(_+=`
`)):(g=[bl(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(ul).join(`
`),_=[bl(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,f?`#define CUBEUV_TEXEL_WIDTH `+f.texelWidth:``,f?`#define CUBEUV_TEXEL_HEIGHT `+f.texelHeight:``,f?`#define CUBEUV_MAX_MIP `+f.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.numLightProbeGrids>0?`#define USE_LIGHT_PROBES_GRID`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:ts.tonemapping_pars_fragment,n.toneMapping===0?``:il(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,ts.colorspace_pars_fragment,nl(`linearToOutputTexel`,n.outputColorSpace),ol(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(ul).join(`
`)),o=ml(o),o=dl(o,n),o=fl(o,n),s=ml(s),s=dl(s,n),s=fl(s,n),o=vl(o),s=vl(s),n.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+g,_=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+_);let y=v+g+o,b=v+_+s,x=Yc(i,i.VERTEX_SHADER,y),S=Yc(i,i.FRAGMENT_SHADER,b);i.attachShader(h,x),i.attachShader(h,S),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(h,0,`position`):i.bindAttribLocation(h,0,n.index0AttributeName),i.linkProgram(h);function C(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(h)||``,r=i.getShaderInfoLog(x)||``,a=i.getShaderInfoLog(S)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(h,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,h,x,S);else{let e=tl(i,x,`vertex`),n=tl(i,S,`fragment`);L(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(h,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):I(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:g},fragmentShader:{log:c,prefix:_}})}i.deleteShader(x),i.deleteShader(S),w=new Jc(i,h),T=ll(i,h)}let w;this.getUniforms=function(){return w===void 0&&C(this),w};let T;this.getAttributes=function(){return T===void 0&&C(this),T};let E=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=i.getProgramParameter(h,Xc)),E},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(h),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Zc++,this.cacheKey=t,this.usedTimes=1,this.program=h,this.vertexShader=x,this.fragmentShader=S,this}var jl=0,Ml=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Nl(e),t.set(e,n)),n}},Nl=class{constructor(e){this.id=jl++,this.code=e,this.usedTimes=0}};function Pl(e){return e===1030||e===37490||e===36285}function Fl(e,t,n,r,i,a){let o=new fn,s=new Ml,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f=r.precision,p={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function m(e){return c.add(e),e===0?`uv`:`uv${e}`}function h(i,o,l,u,h,g){let _=u.fog,v=h.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=x&&x.mapping===306?x.image.height:null,C=p[i.type];i.precision!==null&&(f=r.getMaxPrecision(i.precision),f!==i.precision&&I(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,f,`instead.`));let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0;v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3);let D,ee,te,O;if(C){let e=ns[C];D=e.vertexShader,ee=e.fragmentShader}else{D=i.vertexShader,ee=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),te=e.id,O=t.id}let ne=e.getRenderTarget(),k=e.state.buffers.depth.getReversed(),re=h.isInstancedMesh===!0,A=h.isBatchedMesh===!0,ie=!!i.map,j=!!i.matcap,ae=!!x,oe=!!i.aoMap,se=!!i.lightMap,ce=!!i.bumpMap&&i.wireframe===!1,le=!!i.normalMap,ue=!!i.displacementMap,de=!!i.emissiveMap,M=!!i.metalnessMap,fe=!!i.roughnessMap,pe=i.anisotropy>0,me=i.clearcoat>0,he=i.dispersion>0,ge=i.retroreflectivity>0,_e=i.iridescence>0,ve=i.sheen>0,ye=i.transmission>0,be=pe&&!!i.anisotropyMap,xe=me&&!!i.clearcoatMap,Se=me&&!!i.clearcoatNormalMap,Ce=me&&!!i.clearcoatRoughnessMap,we=_e&&!!i.iridescenceMap,Te=_e&&!!i.iridescenceThicknessMap,Ee=ve&&!!i.sheenColorMap,De=ve&&!!i.sheenRoughnessMap,Oe=!!i.specularMap,ke=!!i.specularColorMap,Ae=!!i.specularIntensityMap,je=ye&&!!i.transmissionMap,Me=ye&&!!i.thicknessMap,Ne=!!i.gradientMap,Pe=!!i.alphaMap,Fe=i.alphaTest>0,N=!!i.alphaHash,Ie=!!i.extensions,Le=0;i.toneMapped&&(ne===null||ne.isXRRenderTarget===!0)&&(Le=e.toneMapping);let Re={shaderID:C,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:ee,defines:i.defines,customVertexShaderID:te,customFragmentShaderID:O,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:f,batching:A,batchingColor:A&&h._colorsTexture!==null,instancing:re,instancingColor:re&&h.instanceColor!==null,instancingMorph:re&&h.morphTexture!==null,outputColorSpace:ne===null?e.outputColorSpace:ne.isXRRenderTarget===!0?ne.texture.colorSpace:Rt.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ie,matcap:j,envMap:ae,envMapMode:ae&&x.mapping,envMapCubeUVHeight:S,aoMap:oe,lightMap:se,bumpMap:ce,normalMap:le,displacementMap:ue,emissiveMap:de,normalMapObjectSpace:le&&i.normalMapType===1,normalMapTangentSpace:le&&i.normalMapType===0,packedNormalMap:le&&i.normalMapType===0&&Pl(i.normalMap.format),metalnessMap:M,roughnessMap:fe,anisotropy:pe,anisotropyMap:be,clearcoat:me,clearcoatMap:xe,clearcoatNormalMap:Se,clearcoatRoughnessMap:Ce,dispersion:he,retroreflection:ge,iridescence:_e,iridescenceMap:we,iridescenceThicknessMap:Te,sheen:ve,sheenColorMap:Ee,sheenRoughnessMap:De,specularMap:Oe,specularColorMap:ke,specularIntensityMap:Ae,transmission:ye,transmissionMap:je,thicknessMap:Me,gradientMap:Ne,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Pe,alphaTest:Fe,alphaHash:N,combine:i.combine,mapUv:ie&&m(i.map.channel),aoMapUv:oe&&m(i.aoMap.channel),lightMapUv:se&&m(i.lightMap.channel),bumpMapUv:ce&&m(i.bumpMap.channel),normalMapUv:le&&m(i.normalMap.channel),displacementMapUv:ue&&m(i.displacementMap.channel),emissiveMapUv:de&&m(i.emissiveMap.channel),metalnessMapUv:M&&m(i.metalnessMap.channel),roughnessMapUv:fe&&m(i.roughnessMap.channel),anisotropyMapUv:be&&m(i.anisotropyMap.channel),clearcoatMapUv:xe&&m(i.clearcoatMap.channel),clearcoatNormalMapUv:Se&&m(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ce&&m(i.clearcoatRoughnessMap.channel),iridescenceMapUv:we&&m(i.iridescenceMap.channel),iridescenceThicknessMapUv:Te&&m(i.iridescenceThicknessMap.channel),sheenColorMapUv:Ee&&m(i.sheenColorMap.channel),sheenRoughnessMapUv:De&&m(i.sheenRoughnessMap.channel),specularMapUv:Oe&&m(i.specularMap.channel),specularColorMapUv:ke&&m(i.specularColorMap.channel),specularIntensityMapUv:Ae&&m(i.specularIntensityMap.channel),transmissionMapUv:je&&m(i.transmissionMap.channel),thicknessMapUv:Me&&m(i.thicknessMap.channel),alphaMapUv:Pe&&m(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(le||pe),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:h.isPoints===!0&&!!v.attributes.uv&&(ie||Pe),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&le===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:k,skinning:h.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:g.length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Le,decodeVideoTexture:ie&&i.map.isVideoTexture===!0&&Rt.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:de&&i.emissiveMap.isVideoTexture===!0&&Rt.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Ie&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Ie&&i.extensions.multiDraw===!0||A)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Re.vertexUv1s=c.has(1),Re.vertexUv2s=c.has(2),Re.vertexUv3s=c.has(3),c.clear(),Re}function g(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(_(n,t),v(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function _(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function v(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function y(e){let t=p[e.type],n;if(t){let e=ns[t];n=Ca.clone(e.uniforms)}else n=e.uniforms;return n}function b(t,n){let r=u.get(n);return r===void 0?(r=new Al(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function x(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function S(e){s.remove(e)}function C(){s.dispose()}return{getParameters:h,getProgramCacheKey:g,getUniforms:y,acquireProgram:b,releaseProgram:x,releaseShaderCache:S,programs:l,dispose:C}}function Il(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function Ll(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Rl(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function zl(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||Ll),r.length>1&&r.sort(t||Rl),i.length>1&&i.sort(t||Rl)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function Bl(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new zl,e.set(t,[i])):n>=r.length?(i=new zl,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function Vl(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new B,color:new H};break;case`SpotLight`:n={position:new B,direction:new B,color:new H,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new B,color:new H,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new B,skyColor:new H,groundColor:new H};break;case`RectAreaLight`:n={color:new H,position:new B,halfWidth:new B,halfHeight:new B}}return e[t.id]=n,n}}}function Hl(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new z};break;case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new z};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new z,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var Ul=0;function Wl(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function Gl(e){let t=new Vl,n=Hl(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new B);let i=new B,a=new en,o=new en;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(Wl);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=G.LTC_FLOAT_1,r.rectAreaLTC2=G.LTC_FLOAT_2):(r.rectAreaLTC1=G.LTC_HALF_1,r.rectAreaLTC2=G.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=Ul++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function Kl(e){let t=new Gl(e),n=[],r=[],i=[];function a(e){d.camera=e,n.length=0,r.length=0,i.length=0}function o(e){n.push(e)}function s(e){r.push(e)}function c(e){i.push(e)}function l(){t.setup(n)}function u(e){t.setupView(n,e)}let d={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:d,setupLights:l,setupLightsView:u,pushLight:o,pushShadow:s,pushLightProbeGrid:c}}function ql(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Kl(e),t.set(n,[a])):r>=i.length?(a=new Kl(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var Jl=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Yl=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Xl=[new B(1,0,0),new B(-1,0,0),new B(0,1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1)],Zl=[new B(0,-1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1),new B(0,-1,0),new B(0,-1,0)],Ql=new en,$l=new B,eu=new B;function tu(e,t,n){let i=new gi,a=new z,s=new z,c=new Yt,l=new ja,u=new Ma,d={},f=n.maxTextureSize,p={0:1,1:0,2:2},_=new Ea({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new z},radius:{value:4}},vertexShader:Jl,fragmentShader:Yl}),v=_.clone();v.defines.HORIZONTAL_PASS=1;let y=new jr;y.setAttribute(`position`,new gr(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let b=new U(y,_),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let S=this.type;this.render=function(t,n,l){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||t.length===0)return;this.type===2&&(I(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let u=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),_=e.state;_.setBlending(0),_.buffers.depth.getReversed()===!0?_.buffers.color.setClear(0,0,0,0):_.buffers.color.setClear(1,1,1,1),_.buffers.depth.setTest(!0),_.setScissorTest(!1);let v=S!==this.type;v&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let u=0,d=t.length;u<d;u++){let d=t[u],p=d.shadow;if(p===void 0){I(`WebGLShadowMap:`,d,`has no shadow.`);continue}if(p.autoUpdate===!1&&p.needsUpdate===!1)continue;a.copy(p.mapSize);let y=p.getFrameExtents();a.multiply(y),s.copy(p.mapSize),(a.x>f||a.y>f)&&(a.x>f&&(s.x=Math.floor(f/y.x),a.x=s.x*y.x,p.mapSize.x=s.x),a.y>f&&(s.y=Math.floor(f/y.y),a.y=s.y*y.y,p.mapSize.y=s.y));let b=e.state.buffers.depth.getReversed();if(p.camera._reversedDepth=b,p.map===null||v===!0){if(p.map!==null&&(p.map.depthTexture!==null&&(p.map.depthTexture.dispose(),p.map.depthTexture=null),p.map.dispose()),this.type===3){if(d.isPointLight){I(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}p.map=new Zt(a.x,a.y,{format:te,type:g,minFilter:o,magFilter:o,generateMipmaps:!1}),p.map.texture.name=d.name+`.shadowMap`,p.map.depthTexture=new ki(a.x,a.y,h),p.map.depthTexture.name=d.name+`.shadowMapDepth`,p.map.depthTexture.format=T,p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=r,p.map.depthTexture.magFilter=r}else d.isPointLight?(p.map=new Ms(a.x),p.map.depthTexture=new Ai(a.x,m)):(p.map=new Zt(a.x,a.y),p.map.depthTexture=new ki(a.x,a.y,m)),p.map.depthTexture.name=d.name+`.shadowMap`,p.map.depthTexture.format=T,this.type===1?(p.map.depthTexture.compareFunction=b?518:515,p.map.depthTexture.minFilter=o,p.map.depthTexture.magFilter=o):(p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=r,p.map.depthTexture.magFilter=r);p.camera.updateProjectionMatrix()}p.map.isWebGLCubeRenderTarget!==!0&&(p.map.width!==a.x||p.map.height!==a.y)&&p.map.setSize(a.x,a.y);let x=p.map.isWebGLCubeRenderTarget?6:p.getViewportCount();d.isPointLight!==!0&&p.updateMatrices(d,l);for(let t=0;t<x;t++){let r=p.getCamera(t);if(d.isPointLight){let e=p.camera,n=p.matrix,r=d.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),$l.setFromMatrixPosition(d.matrixWorld),e.position.copy($l),eu.copy(e.position),eu.add(Xl[t]),e.up.copy(Zl[t]),e.lookAt(eu),e.updateMatrixWorld(),n.makeTranslation(-$l.x,-$l.y,-$l.z),Ql.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),p._frustum.setFromProjectionMatrix(Ql,e.coordinateSystem,e.reversedDepth)}if(p.map.isWebGLCubeRenderTarget)e.setRenderTarget(p.map,t),e.clear();else{t===0&&(e.setRenderTarget(p.map),e.clear());let n=p.getViewport(t);c.set(s.x*n.x,s.y*n.y,s.x*n.z,s.y*n.w),_.viewport(c)}i=p.getFrustum(t),E(n,l,r,d,this.type)}p.isPointLightShadow!==!0&&this.type===3&&C(p,l),p.needsUpdate=!1}S=this.type,x.needsUpdate=!1,e.setRenderTarget(u,d,p)};function C(n,r){let i=t.update(b);_.defines.VSM_SAMPLES!==n.blurSamples&&(_.defines.VSM_SAMPLES=n.blurSamples,v.defines.VSM_SAMPLES=n.blurSamples,_.needsUpdate=!0,v.needsUpdate=!0),n.mapPass===null?n.mapPass=new Zt(a.x,a.y,{format:te,type:g}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),_.uniforms.shadow_pass.value=n.map.depthTexture,_.uniforms.resolution.value.set(n.map.width,n.map.height),_.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,i,_,b,null),v.uniforms.shadow_pass.value=n.mapPass.texture,v.uniforms.resolution.value.set(n.map.width,n.map.height),v.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,i,v,b,null)}function w(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?u:l,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=d[e];r===void 0&&(r={},d[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,D)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?p[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function E(n,r,a,o,s){if(n.visible===!1)return;if(n.layers.test(r.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||n.intersectsFrustum(i))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let i=t.update(n),c=n.material;if(Array.isArray(c)){let t=i.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=w(n,d,o,s);n.onBeforeShadow(e,n,r,a,i,t,u),e.renderBufferDirect(a,null,i,t,n,u),n.onAfterShadow(e,n,r,a,i,t,u)}}}else if(c.visible){let t=w(n,c,o,s);n.onBeforeShadow(e,n,r,a,i,t,null),e.renderBufferDirect(a,null,i,t,n,null),n.onAfterShadow(e,n,r,a,i,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)E(c[e],r,a,o,s)}function D(e){e.target.removeEventListener(`dispose`,D);for(let t in d){let n=d[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function nu(e,t){function n(){let t=!1,n=new Yt,r=null,i=new Yt(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?M(e.DEPTH_TEST):fe(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=rt[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?M(e.STENCIL_TEST):fe(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c=new WeakMap,l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new H(0,0,0),T=0,E=!1,D=null,ee=null,te=null,O=null,ne=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),re=!1,A=0,ie=e.getParameter(e.VERSION);ie.indexOf(`WebGL`)===-1?ie.indexOf(`OpenGL ES`)!==-1&&(A=parseFloat(/^OpenGL ES (\d)/.exec(ie)[1]),re=A>=2):(A=parseFloat(/^WebGL (\d)/.exec(ie)[1]),re=A>=1);let j=null,ae={},oe=e.getParameter(e.SCISSOR_BOX),se=e.getParameter(e.VIEWPORT),ce=new Yt().fromArray(oe),le=new Yt().fromArray(se);function ue(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let de={};de[e.TEXTURE_2D]=ue(e.TEXTURE_2D,e.TEXTURE_2D,1),de[e.TEXTURE_CUBE_MAP]=ue(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),de[e.TEXTURE_2D_ARRAY]=ue(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),de[e.TEXTURE_3D]=ue(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),M(e.DEPTH_TEST),o.setFunc(3),be(!1),xe(1),M(e.CULL_FACE),ve(0);function M(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function fe(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function pe(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function me(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function he(t){return h!==t&&(e.useProgram(t),h=t,!0)}let ge={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ge[103]=e.MIN,ge[104]=e.MAX;let _e={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function ve(t,n,r,i,a,o,s,c,l,u){if(t===0){g===!0&&(fe(e.BLEND),g=!1);return}if(g===!1&&(M(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:L(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:L(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:L(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:L(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}return}a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(ge[n],ge[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(_e[r],_e[i],_e[o],_e[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function ye(t,n){t.side===2?fe(e.CULL_FACE):M(e.CULL_FACE);let r=t.side===1;n&&(r=!r),be(r),t.blending===1&&t.transparent===!1?ve(0):ve(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),Ce(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?M(e.SAMPLE_ALPHA_TO_COVERAGE):fe(e.SAMPLE_ALPHA_TO_COVERAGE)}function be(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function xe(t){t===0?fe(e.CULL_FACE):(M(e.CULL_FACE),t!==ee&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),ee=t}function Se(t){t!==te&&(re&&e.lineWidth(t),te=t)}function Ce(t,n,r){t?(M(e.POLYGON_OFFSET_FILL),(O!==n||ne!==r)&&(O=n,ne=r,o.getReversed()&&(n=-n),e.polygonOffset(n,r))):fe(e.POLYGON_OFFSET_FILL)}function we(t){t?M(e.SCISSOR_TEST):fe(e.SCISSOR_TEST)}function Te(t){t===void 0&&(t=e.TEXTURE0+k-1),j!==t&&(e.activeTexture(t),j=t)}function Ee(t,n,r){r===void 0&&(r=j===null?e.TEXTURE0+k-1:j);let i=ae[r];i===void 0&&(i={type:void 0,texture:void 0},ae[r]=i),(i.type!==t||i.texture!==n)&&(j!==r&&(e.activeTexture(r),j=r),e.bindTexture(t,n||de[t]),i.type=t,i.texture=n)}function De(){let t=ae[j];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function Oe(){try{e.compressedTexImage2D(...arguments)}catch(e){L(`WebGLState:`,e)}}function ke(){try{e.compressedTexImage3D(...arguments)}catch(e){L(`WebGLState:`,e)}}function Ae(){try{e.texSubImage2D(...arguments)}catch(e){L(`WebGLState:`,e)}}function je(){try{e.texSubImage3D(...arguments)}catch(e){L(`WebGLState:`,e)}}function Me(){try{e.compressedTexSubImage2D(...arguments)}catch(e){L(`WebGLState:`,e)}}function Ne(){try{e.compressedTexSubImage3D(...arguments)}catch(e){L(`WebGLState:`,e)}}function Pe(){try{e.texStorage2D(...arguments)}catch(e){L(`WebGLState:`,e)}}function Fe(){try{e.texStorage3D(...arguments)}catch(e){L(`WebGLState:`,e)}}function N(){try{e.texImage2D(...arguments)}catch(e){L(`WebGLState:`,e)}}function Ie(){try{e.texImage3D(...arguments)}catch(e){L(`WebGLState:`,e)}}function Le(t){return d[t]===void 0?e.getParameter(t):d[t]}function Re(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function P(t){ce.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ce.copy(t))}function ze(t){le.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),le.copy(t))}function F(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))}function Be(t,n){let r=l.get(n).get(t);c.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),c.set(n,r))}function Ve(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},j=null,ae={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new H(0,0,0),T=0,E=!1,D=null,ee=null,te=null,O=null,ne=null,ce.set(0,0,e.canvas.width,e.canvas.height),le.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:M,disable:fe,bindFramebuffer:pe,drawBuffers:me,useProgram:he,setBlending:ve,setMaterial:ye,setFlipSided:be,setCullFace:xe,setLineWidth:Se,setPolygonOffset:Ce,setScissorTest:we,activeTexture:Te,bindTexture:Ee,unbindTexture:De,compressedTexImage2D:Oe,compressedTexImage3D:ke,texImage2D:N,texImage3D:Ie,pixelStorei:Re,getParameter:Le,updateUBOMapping:F,uniformBlockBinding:Be,texStorage2D:Pe,texStorage3D:Fe,texSubImage2D:Ae,texSubImage3D:je,compressedTexSubImage2D:Me,compressedTexSubImage3D:Ne,scissor:P,viewport:ze,reset:Ve}}function ru(l,u,d,f,p,m,h){let g=u.has(`WEBGL_multisampled_render_to_texture`)?u.get(`WEBGL_multisampled_render_to_texture`):null,_=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),v=new z,y=new WeakMap,b=new Set,x,S=new WeakMap,C=!1;try{C=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function w(e,t){return C?new OffscreenCanvas(e,t):Xe(`canvas`)}function T(e,t,n){let r=1,i=Le(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);x===void 0&&(x=w(n,a));let o=t?w(n,a):x;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),I(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&I(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function D(e){return e.generateMipmaps}function ee(e){l.generateMipmap(e)}function te(e){return e.isWebGLCubeRenderTarget?l.TEXTURE_CUBE_MAP:e.isWebGL3DRenderTarget?l.TEXTURE_3D:e.isWebGLArrayRenderTarget||e.isCompressedArrayTexture?l.TEXTURE_2D_ARRAY:l.TEXTURE_2D}function O(e,t,n,r,i,a=!1){if(e!==null){if(l[e]!==void 0)return l[e];I(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+e+`'`)}let o;r&&(o=u.get(`EXT_texture_norm16`),o||I(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let s=t;if(t===l.RED&&(n===l.FLOAT&&(s=l.R32F),n===l.HALF_FLOAT&&(s=l.R16F),n===l.UNSIGNED_BYTE&&(s=l.R8),n===l.UNSIGNED_SHORT&&o&&(s=o.R16_EXT),n===l.SHORT&&o&&(s=o.R16_SNORM_EXT)),t===l.RED_INTEGER&&(n===l.UNSIGNED_BYTE&&(s=l.R8UI),n===l.UNSIGNED_SHORT&&(s=l.R16UI),n===l.UNSIGNED_INT&&(s=l.R32UI),n===l.BYTE&&(s=l.R8I),n===l.SHORT&&(s=l.R16I),n===l.INT&&(s=l.R32I)),t===l.RG&&(n===l.FLOAT&&(s=l.RG32F),n===l.HALF_FLOAT&&(s=l.RG16F),n===l.UNSIGNED_BYTE&&(s=l.RG8),n===l.UNSIGNED_SHORT&&o&&(s=o.RG16_EXT),n===l.SHORT&&o&&(s=o.RG16_SNORM_EXT)),t===l.RG_INTEGER&&(n===l.UNSIGNED_BYTE&&(s=l.RG8UI),n===l.UNSIGNED_SHORT&&(s=l.RG16UI),n===l.UNSIGNED_INT&&(s=l.RG32UI),n===l.BYTE&&(s=l.RG8I),n===l.SHORT&&(s=l.RG16I),n===l.INT&&(s=l.RG32I)),t===l.RGB_INTEGER&&(n===l.UNSIGNED_BYTE&&(s=l.RGB8UI),n===l.UNSIGNED_SHORT&&(s=l.RGB16UI),n===l.UNSIGNED_INT&&(s=l.RGB32UI),n===l.BYTE&&(s=l.RGB8I),n===l.SHORT&&(s=l.RGB16I),n===l.INT&&(s=l.RGB32I)),t===l.RGBA_INTEGER&&(n===l.UNSIGNED_BYTE&&(s=l.RGBA8UI),n===l.UNSIGNED_SHORT&&(s=l.RGBA16UI),n===l.UNSIGNED_INT&&(s=l.RGBA32UI),n===l.BYTE&&(s=l.RGBA8I),n===l.SHORT&&(s=l.RGBA16I),n===l.INT&&(s=l.RGBA32I)),t===l.RGB&&(n===l.UNSIGNED_SHORT&&o&&(s=o.RGB16_EXT),n===l.SHORT&&o&&(s=o.RGB16_SNORM_EXT),n===l.UNSIGNED_INT_5_9_9_9_REV&&(s=l.RGB9_E5),n===l.UNSIGNED_INT_10F_11F_11F_REV&&(s=l.R11F_G11F_B10F)),t===l.RGBA){let e=a?He:Rt.getTransfer(i);n===l.FLOAT&&(s=l.RGBA32F),n===l.HALF_FLOAT&&(s=l.RGBA16F),n===l.UNSIGNED_BYTE&&(s=e===`srgb`?l.SRGB8_ALPHA8:l.RGBA8),n===l.UNSIGNED_SHORT&&o&&(s=o.RGBA16_EXT),n===l.SHORT&&o&&(s=o.RGBA16_SNORM_EXT),n===l.UNSIGNED_SHORT_4_4_4_4&&(s=l.RGBA4),n===l.UNSIGNED_SHORT_5_5_5_1&&(s=l.RGB5_A1)}return(s===l.R16F||s===l.R32F||s===l.RG16F||s===l.RG32F||s===l.RGBA16F||s===l.RGBA32F)&&u.get(`EXT_color_buffer_float`),s}function ne(e,t){let n;return e?t===null||t===1014||t===1020?n=l.DEPTH24_STENCIL8:t===1015?n=l.DEPTH32F_STENCIL8:t===1012&&(n=l.DEPTH24_STENCIL8,I(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):t===null||t===1014||t===1020?n=l.DEPTH_COMPONENT24:t===1015?n=l.DEPTH_COMPONENT32F:t===1012&&(n=l.DEPTH_COMPONENT16),n}function k(e,t){return D(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function re(e){let t=e.target;t.removeEventListener(`dispose`,re),ie(t),t.isVideoTexture&&y.delete(t),t.isHTMLTexture&&b.delete(t)}function A(e){let t=e.target;t.removeEventListener(`dispose`,A),ae(t)}function ie(e){let t=f.get(e);if(t.__webglInit===void 0)return;let n=e.source,r=S.get(n);if(r){let i=r[t.__cacheKey];i.usedTimes--,i.usedTimes===0&&j(e),Object.keys(r).length===0&&S.delete(n)}f.remove(e)}function j(e){let t=f.get(e);l.deleteTexture(t.__webglTexture);let n=e.source,r=S.get(n);delete r[t.__cacheKey],h.memory.textures--}function ae(e){let t=f.get(e);if(e.depthTexture&&(e.depthTexture.dispose(),f.remove(e.depthTexture)),e.isWebGLCubeRenderTarget)for(let e=0;e<6;e++){if(Array.isArray(t.__webglFramebuffer[e]))for(let n=0;n<t.__webglFramebuffer[e].length;n++)l.deleteFramebuffer(t.__webglFramebuffer[e][n]);else l.deleteFramebuffer(t.__webglFramebuffer[e]);t.__webglDepthbuffer&&l.deleteRenderbuffer(t.__webglDepthbuffer[e])}else{if(Array.isArray(t.__webglFramebuffer))for(let e=0;e<t.__webglFramebuffer.length;e++)l.deleteFramebuffer(t.__webglFramebuffer[e]);else l.deleteFramebuffer(t.__webglFramebuffer);if(t.__webglDepthbuffer&&l.deleteRenderbuffer(t.__webglDepthbuffer),t.__webglMultisampledFramebuffer&&l.deleteFramebuffer(t.__webglMultisampledFramebuffer),t.__webglColorRenderbuffer)for(let e=0;e<t.__webglColorRenderbuffer.length;e++)t.__webglColorRenderbuffer[e]&&l.deleteRenderbuffer(t.__webglColorRenderbuffer[e]);t.__webglDepthRenderbuffer&&l.deleteRenderbuffer(t.__webglDepthRenderbuffer)}let n=e.textures;for(let e=0,t=n.length;e<t;e++){let t=f.get(n[e]);t.__webglTexture&&(l.deleteTexture(t.__webglTexture),h.memory.textures--),f.remove(n[e])}f.remove(e)}let oe=0;function se(){oe=0}function ce(){return oe}function le(e){oe=e}function ue(){let e=oe;return e>=p.maxTextures&&I(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+p.maxTextures),oe+=1,e}function de(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function M(e,t){let n=f.get(e);if(e.isVideoTexture&&N(e),e.isRenderTargetTexture===!1&&e.isExternalTexture!==!0&&e.version>0&&n.__version!==e.version){let r=e.image;if(r===null)I(`WebGLRenderer: Texture marked for update but no image data found.`);else if(r.complete===!1)I(`WebGLRenderer: Texture marked for update but image is incomplete`);else{Se(n,e,t);return}}else e.isExternalTexture&&(n.__webglTexture=e.sourceTexture?e.sourceTexture:null);d.bindTexture(l.TEXTURE_2D,n.__webglTexture,l.TEXTURE0+t)}function fe(e,t){let n=f.get(e);if(e.isRenderTargetTexture===!1&&e.version>0&&n.__version!==e.version){Se(n,e,t);return}e.isExternalTexture&&(n.__webglTexture=e.sourceTexture?e.sourceTexture:null),d.bindTexture(l.TEXTURE_2D_ARRAY,n.__webglTexture,l.TEXTURE0+t)}function pe(e,t){let n=f.get(e);if(e.isRenderTargetTexture===!1&&e.version>0&&n.__version!==e.version){Se(n,e,t);return}d.bindTexture(l.TEXTURE_3D,n.__webglTexture,l.TEXTURE0+t)}function me(e,t){let n=f.get(e);if(e.isCubeDepthTexture!==!0&&e.version>0&&n.__version!==e.version){Ce(n,e,t);return}d.bindTexture(l.TEXTURE_CUBE_MAP,n.__webglTexture,l.TEXTURE0+t)}let he={[e]:l.REPEAT,[t]:l.CLAMP_TO_EDGE,[n]:l.MIRRORED_REPEAT},ge={[r]:l.NEAREST,[i]:l.NEAREST_MIPMAP_NEAREST,[a]:l.NEAREST_MIPMAP_LINEAR,[o]:l.LINEAR,[s]:l.LINEAR_MIPMAP_NEAREST,[c]:l.LINEAR_MIPMAP_LINEAR},_e={512:l.NEVER,519:l.ALWAYS,513:l.LESS,515:l.LEQUAL,514:l.EQUAL,518:l.GEQUAL,516:l.GREATER,517:l.NOTEQUAL};function ve(e,t){if(t.type===1015&&u.has(`OES_texture_float_linear`)===!1&&(t.magFilter===1006||t.magFilter===1007||t.magFilter===1005||t.magFilter===1008||t.minFilter===1006||t.minFilter===1007||t.minFilter===1005||t.minFilter===1008)&&I(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),l.texParameteri(e,l.TEXTURE_WRAP_S,he[t.wrapS]),l.texParameteri(e,l.TEXTURE_WRAP_T,he[t.wrapT]),(e===l.TEXTURE_3D||e===l.TEXTURE_2D_ARRAY)&&l.texParameteri(e,l.TEXTURE_WRAP_R,he[t.wrapR]),l.texParameteri(e,l.TEXTURE_MAG_FILTER,ge[t.magFilter]),l.texParameteri(e,l.TEXTURE_MIN_FILTER,ge[t.minFilter]),t.compareFunction&&(l.texParameteri(e,l.TEXTURE_COMPARE_MODE,l.COMPARE_REF_TO_TEXTURE),l.texParameteri(e,l.TEXTURE_COMPARE_FUNC,_e[t.compareFunction])),u.has(`EXT_texture_filter_anisotropic`)===!0){if(t.magFilter===1003||t.minFilter!==1005&&t.minFilter!==1008||t.type===1015&&u.has(`OES_texture_float_linear`)===!1)return;if(t.anisotropy>1||f.get(t).__currentAnisotropy){let n=u.get(`EXT_texture_filter_anisotropic`);l.texParameterf(e,n.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(t.anisotropy,p.getMaxAnisotropy())),f.get(t).__currentAnisotropy=t.anisotropy}}}function ye(e,t){let n=!1;e.__webglInit===void 0&&(e.__webglInit=!0,t.addEventListener(`dispose`,re));let r=t.source,i=S.get(r);i===void 0&&(i={},S.set(r,i));let a=de(t);if(a!==e.__cacheKey){i[a]===void 0&&(i[a]={texture:l.createTexture(),usedTimes:0},h.memory.textures++,n=!0),i[a].usedTimes++;let r=i[e.__cacheKey];r!==void 0&&(i[e.__cacheKey].usedTimes--,r.usedTimes===0&&j(t)),e.__cacheKey=a,e.__webglTexture=i[a].texture}return n}function be(e,t,n){return Math.floor(Math.floor(e/n)/t)}function xe(e,t,n,r){let i=e.updateRanges;if(i.length===0)d.texSubImage2D(l.TEXTURE_2D,0,0,0,t.width,t.height,n,r,t.data);else{i.sort((e,t)=>e.start-t.start);let a=0;for(let e=1;e<i.length;e++){let n=i[a],r=i[e],o=n.start+n.count,s=be(r.start,t.width,4),c=be(n.start,t.width,4);r.start<=o+1&&s===c&&be(r.start+r.count-1,t.width,4)===s?n.count=Math.max(n.count,r.start+r.count-n.start):(++a,i[a]=r)}i.length=a+1;let o=d.getParameter(l.UNPACK_ROW_LENGTH),s=d.getParameter(l.UNPACK_SKIP_PIXELS),c=d.getParameter(l.UNPACK_SKIP_ROWS);d.pixelStorei(l.UNPACK_ROW_LENGTH,t.width);for(let e=0,a=i.length;e<a;e++){let a=i[e],o=Math.floor(a.start/4),s=Math.ceil(a.count/4),c=o%t.width,u=Math.floor(o/t.width),f=s;d.pixelStorei(l.UNPACK_SKIP_PIXELS,c),d.pixelStorei(l.UNPACK_SKIP_ROWS,u),d.texSubImage2D(l.TEXTURE_2D,0,c,u,f,1,n,r,t.data)}e.clearUpdateRanges(),d.pixelStorei(l.UNPACK_ROW_LENGTH,o),d.pixelStorei(l.UNPACK_SKIP_PIXELS,s),d.pixelStorei(l.UNPACK_SKIP_ROWS,c)}}function Se(e,t,n){let r=l.TEXTURE_2D;(t.isDataArrayTexture||t.isCompressedArrayTexture)&&(r=l.TEXTURE_2D_ARRAY),t.isData3DTexture&&(r=l.TEXTURE_3D);let i=ye(e,t),a=t.source;d.bindTexture(r,e.__webglTexture,l.TEXTURE0+n);let o=f.get(a);if(a.version!==o.__version||i===!0){if(d.activeTexture(l.TEXTURE0+n),!(typeof ImageBitmap<`u`&&t.image instanceof ImageBitmap)){let e=Rt.getPrimaries(Rt.workingColorSpace),n=t.colorSpace===``?null:Rt.getPrimaries(t.colorSpace),r=t.colorSpace===``||e===n?l.NONE:l.BROWSER_DEFAULT_WEBGL;d.pixelStorei(l.UNPACK_FLIP_Y_WEBGL,t.flipY),d.pixelStorei(l.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),d.pixelStorei(l.UNPACK_COLORSPACE_CONVERSION_WEBGL,r)}d.pixelStorei(l.UNPACK_ALIGNMENT,t.unpackAlignment);let e=T(t.image,!1,p.maxTextureSize);e=Ie(t,e);let s=m.convert(t.format,t.colorSpace),c=m.convert(t.type),u=O(t.internalFormat,s,c,t.normalized,t.colorSpace,t.isVideoTexture);ve(r,t);let f,h=t.mipmaps,g=t.isVideoTexture!==!0,_=o.__version===void 0||i===!0,v=a.dataReady,y=k(t,e);if(t.isDepthTexture)u=ne(t.format===E,t.type),_&&(g?d.texStorage2D(l.TEXTURE_2D,1,u,e.width,e.height):d.texImage2D(l.TEXTURE_2D,0,u,e.width,e.height,0,s,c,null));else if(t.isDataTexture){if(h.length>0){g&&_&&d.texStorage2D(l.TEXTURE_2D,y,u,h[0].width,h[0].height);for(let e=0,t=h.length;e<t;e++)f=h[e],g?v&&d.texSubImage2D(l.TEXTURE_2D,e,0,0,f.width,f.height,s,c,f.data):d.texImage2D(l.TEXTURE_2D,e,u,f.width,f.height,0,s,c,f.data);t.generateMipmaps=!1}else g?(_&&d.texStorage2D(l.TEXTURE_2D,y,u,e.width,e.height),v&&xe(t,e,s,c)):d.texImage2D(l.TEXTURE_2D,0,u,e.width,e.height,0,s,c,e.data)}else if(t.isCompressedTexture){if(t.isCompressedArrayTexture){g&&_&&d.texStorage3D(l.TEXTURE_2D_ARRAY,y,u,h[0].width,h[0].height,e.depth);for(let n=0,r=h.length;n<r;n++)if(f=h[n],t.format!==1023){if(s!==null){if(g){if(v){if(t.layerUpdates.size>0){let e=Zo(f.width,f.height,t.format,t.type);for(let r of t.layerUpdates){let t=f.data.subarray(r*e/f.data.BYTES_PER_ELEMENT,(r+1)*e/f.data.BYTES_PER_ELEMENT);d.compressedTexSubImage3D(l.TEXTURE_2D_ARRAY,n,0,0,r,f.width,f.height,1,s,t)}}else d.compressedTexSubImage3D(l.TEXTURE_2D_ARRAY,n,0,0,0,f.width,f.height,e.depth,s,f.data)}}else d.compressedTexImage3D(l.TEXTURE_2D_ARRAY,n,u,f.width,f.height,e.depth,0,f.data,0,0)}else I(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else g?v&&d.texSubImage3D(l.TEXTURE_2D_ARRAY,n,0,0,0,f.width,f.height,e.depth,s,c,f.data):d.texImage3D(l.TEXTURE_2D_ARRAY,n,u,f.width,f.height,e.depth,0,s,c,f.data);t.layerUpdates.size>0&&t.clearLayerUpdates()}else{g&&_&&d.texStorage2D(l.TEXTURE_2D,y,u,h[0].width,h[0].height);for(let e=0,n=h.length;e<n;e++)f=h[e],t.format===1023?g?v&&d.texSubImage2D(l.TEXTURE_2D,e,0,0,f.width,f.height,s,c,f.data):d.texImage2D(l.TEXTURE_2D,e,u,f.width,f.height,0,s,c,f.data):s===null?I(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):g?v&&d.compressedTexSubImage2D(l.TEXTURE_2D,e,0,0,f.width,f.height,s,f.data):d.compressedTexImage2D(l.TEXTURE_2D,e,u,f.width,f.height,0,f.data)}}else if(t.isDataArrayTexture){if(g){if(_&&d.texStorage3D(l.TEXTURE_2D_ARRAY,y,u,e.width,e.height,e.depth),v){if(t.layerUpdates.size>0){let n=Zo(e.width,e.height,t.format,t.type);for(let r of t.layerUpdates){let t=e.data.subarray(r*n/e.data.BYTES_PER_ELEMENT,(r+1)*n/e.data.BYTES_PER_ELEMENT);d.texSubImage3D(l.TEXTURE_2D_ARRAY,0,0,0,r,e.width,e.height,1,s,c,t)}t.clearLayerUpdates()}else d.texSubImage3D(l.TEXTURE_2D_ARRAY,0,0,0,0,e.width,e.height,e.depth,s,c,e.data)}}else d.texImage3D(l.TEXTURE_2D_ARRAY,0,u,e.width,e.height,e.depth,0,s,c,e.data)}else if(t.isData3DTexture)g?(_&&d.texStorage3D(l.TEXTURE_3D,y,u,e.width,e.height,e.depth),v&&d.texSubImage3D(l.TEXTURE_3D,0,0,0,0,e.width,e.height,e.depth,s,c,e.data)):d.texImage3D(l.TEXTURE_3D,0,u,e.width,e.height,e.depth,0,s,c,e.data);else if(t.isFramebufferTexture){if(_){if(g)d.texStorage2D(l.TEXTURE_2D,y,u,e.width,e.height);else{let t=e.width,n=e.height;for(let e=0;e<y;e++)d.texImage2D(l.TEXTURE_2D,e,u,t,n,0,s,c,null),t>>=1,n>>=1}}}else if(t.isHTMLTexture){if(`texElementImage2D`in l){let n=l.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),e.parentNode!==n){n.appendChild(e),b.add(t),n.onpaint=e=>{let t=e.changedElements;for(let e of b)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(l.texElementImage2D.length===3)l.texElementImage2D(l.TEXTURE_2D,l.RGBA8,e);else{let t=l.RGBA,n=l.RGBA,r=l.UNSIGNED_BYTE;l.texElementImage2D(l.TEXTURE_2D,0,t,n,r,e)}l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MIN_FILTER,l.LINEAR),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_S,l.CLAMP_TO_EDGE),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_T,l.CLAMP_TO_EDGE)}}else if(h.length>0){if(g&&_){let e=Le(h[0]);d.texStorage2D(l.TEXTURE_2D,y,u,e.width,e.height)}for(let e=0,t=h.length;e<t;e++)f=h[e],g?v&&d.texSubImage2D(l.TEXTURE_2D,e,0,0,s,c,f):d.texImage2D(l.TEXTURE_2D,e,u,s,c,f);t.generateMipmaps=!1}else if(g){if(_){let t=Le(e);d.texStorage2D(l.TEXTURE_2D,y,u,t.width,t.height)}v&&d.texSubImage2D(l.TEXTURE_2D,0,0,0,s,c,e)}else d.texImage2D(l.TEXTURE_2D,0,u,s,c,e);D(t)&&ee(r),o.__version=a.version,t.onUpdate&&t.onUpdate(t)}e.__version=t.version}function Ce(e,t,n){if(t.image.length!==6)return;let r=ye(e,t),i=t.source;d.bindTexture(l.TEXTURE_CUBE_MAP,e.__webglTexture,l.TEXTURE0+n);let a=f.get(i);if(i.version!==a.__version||r===!0){d.activeTexture(l.TEXTURE0+n);let e=Rt.getPrimaries(Rt.workingColorSpace),o=t.colorSpace===``?null:Rt.getPrimaries(t.colorSpace),s=t.colorSpace===``||e===o?l.NONE:l.BROWSER_DEFAULT_WEBGL;d.pixelStorei(l.UNPACK_FLIP_Y_WEBGL,t.flipY),d.pixelStorei(l.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),d.pixelStorei(l.UNPACK_ALIGNMENT,t.unpackAlignment),d.pixelStorei(l.UNPACK_COLORSPACE_CONVERSION_WEBGL,s);let c=t.isCompressedTexture||t.image[0].isCompressedTexture,u=t.image[0]&&t.image[0].isDataTexture,f=[];for(let e=0;e<6;e++)!c&&!u?f[e]=T(t.image[e],!0,p.maxCubemapSize):f[e]=u?t.image[e].image:t.image[e],f[e]=Ie(t,f[e]);let h=f[0],g=m.convert(t.format,t.colorSpace),_=m.convert(t.type),v=O(t.internalFormat,g,_,t.normalized,t.colorSpace),y=t.isVideoTexture!==!0,b=a.__version===void 0||r===!0,x=i.dataReady,S=k(t,h);ve(l.TEXTURE_CUBE_MAP,t);let C;if(c){y&&b&&d.texStorage2D(l.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let e=0;e<6;e++){C=f[e].mipmaps;for(let n=0;n<C.length;n++){let r=C[n];t.format===1023?y?x&&d.texSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,0,0,r.width,r.height,g,_,r.data):d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,v,r.width,r.height,0,g,_,r.data):g===null?I(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&d.compressedTexSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,0,0,r.width,r.height,g,r.data):d.compressedTexImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,v,r.width,r.height,0,r.data)}}}else{if(C=t.mipmaps,y&&b){C.length>0&&S++;let e=Le(f[0]);d.texStorage2D(l.TEXTURE_CUBE_MAP,S,v,e.width,e.height)}for(let e=0;e<6;e++)if(u){y?x&&d.texSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,f[e].width,f[e].height,g,_,f[e].data):d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,v,f[e].width,f[e].height,0,g,_,f[e].data);for(let t=0;t<C.length;t++){let n=C[t].image[e].image;y?x&&d.texSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,0,0,n.width,n.height,g,_,n.data):d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,v,n.width,n.height,0,g,_,n.data)}}else{y?x&&d.texSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,g,_,f[e]):d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,v,g,_,f[e]);for(let t=0;t<C.length;t++){let n=C[t];y?x&&d.texSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,0,0,g,_,n.image[e]):d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,v,g,_,n.image[e])}}}D(t)&&ee(l.TEXTURE_CUBE_MAP),a.__version=i.version,t.onUpdate&&t.onUpdate(t)}e.__version=t.version}function we(e,t,n,r,i,a){let o=m.convert(n.format,n.colorSpace),s=m.convert(n.type),c=O(n.internalFormat,o,s,n.normalized,n.colorSpace),u=f.get(t),p=f.get(n);if(p.__renderTarget=t,!u.__hasExternalTextures){let e=Math.max(1,t.width>>a),n=Math.max(1,t.height>>a);i===l.TEXTURE_3D||i===l.TEXTURE_2D_ARRAY?d.texImage3D(i,a,c,e,n,t.depth,0,o,s,null):d.texImage2D(i,a,c,e,n,0,o,s,null)}d.bindFramebuffer(l.FRAMEBUFFER,e),Fe(t)?g.framebufferTexture2DMultisampleEXT(l.FRAMEBUFFER,r,i,p.__webglTexture,0,Pe(t)):(i===l.TEXTURE_2D||i>=l.TEXTURE_CUBE_MAP_POSITIVE_X&&i<=l.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&l.framebufferTexture2D(l.FRAMEBUFFER,r,i,p.__webglTexture,a),d.bindFramebuffer(l.FRAMEBUFFER,null)}function Te(e,t,n){if(l.bindRenderbuffer(l.RENDERBUFFER,e),t.depthBuffer){let r=t.depthTexture,i=r&&r.isDepthTexture?r.type:null,a=ne(t.stencilBuffer,i),o=t.stencilBuffer?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT;Fe(t)?g.renderbufferStorageMultisampleEXT(l.RENDERBUFFER,Pe(t),a,t.width,t.height):n?l.renderbufferStorageMultisample(l.RENDERBUFFER,Pe(t),a,t.width,t.height):l.renderbufferStorage(l.RENDERBUFFER,a,t.width,t.height),l.framebufferRenderbuffer(l.FRAMEBUFFER,o,l.RENDERBUFFER,e)}else{let e=t.textures;for(let r=0;r<e.length;r++){let i=e[r],a=m.convert(i.format,i.colorSpace),o=m.convert(i.type),s=O(i.internalFormat,a,o,i.normalized,i.colorSpace);Fe(t)?g.renderbufferStorageMultisampleEXT(l.RENDERBUFFER,Pe(t),s,t.width,t.height):n?l.renderbufferStorageMultisample(l.RENDERBUFFER,Pe(t),s,t.width,t.height):l.renderbufferStorage(l.RENDERBUFFER,s,t.width,t.height)}}l.bindRenderbuffer(l.RENDERBUFFER,null)}function Ee(e,t,n){let r=t.isWebGLCubeRenderTarget===!0;if(d.bindFramebuffer(l.FRAMEBUFFER,e),!(t.depthTexture&&t.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let i=f.get(t.depthTexture);if(i.__renderTarget=t,(!i.__webglTexture||t.depthTexture.image.width!==t.width||t.depthTexture.image.height!==t.height)&&(t.depthTexture.image.width=t.width,t.depthTexture.image.height=t.height,t.depthTexture.needsUpdate=!0),r){if(i.__webglInit===void 0&&(i.__webglInit=!0,t.depthTexture.addEventListener(`dispose`,re)),i.__webglTexture===void 0){i.__webglTexture=l.createTexture(),d.bindTexture(l.TEXTURE_CUBE_MAP,i.__webglTexture),ve(l.TEXTURE_CUBE_MAP,t.depthTexture);let e=m.convert(t.depthTexture.format),n=m.convert(t.depthTexture.type),r;t.depthTexture.format===1026?r=l.DEPTH_COMPONENT24:t.depthTexture.format===1027&&(r=l.DEPTH24_STENCIL8);for(let i=0;i<6;i++)l.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+i,0,r,t.width,t.height,0,e,n,null)}}else M(t.depthTexture,0);let a=i.__webglTexture,o=Pe(t),s=r?l.TEXTURE_CUBE_MAP_POSITIVE_X+n:l.TEXTURE_2D,c=t.depthTexture.format===1027?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT;if(t.depthTexture.format===1026)Fe(t)?g.framebufferTexture2DMultisampleEXT(l.FRAMEBUFFER,c,s,a,0,o):l.framebufferTexture2D(l.FRAMEBUFFER,c,s,a,0);else if(t.depthTexture.format===1027)Fe(t)?g.framebufferTexture2DMultisampleEXT(l.FRAMEBUFFER,c,s,a,0,o):l.framebufferTexture2D(l.FRAMEBUFFER,c,s,a,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function De(e){let t=f.get(e),n=e.isWebGLCubeRenderTarget===!0;if(t.__boundDepthTexture!==e.depthTexture){let n=e.depthTexture;if(t.__depthDisposeCallback&&t.__depthDisposeCallback(),n){let e=()=>{delete t.__boundDepthTexture,delete t.__depthDisposeCallback,n.removeEventListener(`dispose`,e)};n.addEventListener(`dispose`,e),t.__depthDisposeCallback=e}t.__boundDepthTexture=n}if(e.depthTexture&&!t.__autoAllocateDepthBuffer){if(n)for(let n=0;n<6;n++)Ee(t.__webglFramebuffer[n],e,n);else{let n=e.texture.mipmaps;n&&n.length>0?Ee(t.__webglFramebuffer[0],e,0):Ee(t.__webglFramebuffer,e,0)}}else if(n){t.__webglDepthbuffer=[];for(let n=0;n<6;n++)if(d.bindFramebuffer(l.FRAMEBUFFER,t.__webglFramebuffer[n]),t.__webglDepthbuffer[n]===void 0)t.__webglDepthbuffer[n]=l.createRenderbuffer(),Te(t.__webglDepthbuffer[n],e,!1);else{let r=e.stencilBuffer?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT,i=t.__webglDepthbuffer[n];l.bindRenderbuffer(l.RENDERBUFFER,i),l.framebufferRenderbuffer(l.FRAMEBUFFER,r,l.RENDERBUFFER,i)}}else{let n=e.texture.mipmaps;if(n&&n.length>0?d.bindFramebuffer(l.FRAMEBUFFER,t.__webglFramebuffer[0]):d.bindFramebuffer(l.FRAMEBUFFER,t.__webglFramebuffer),t.__webglDepthbuffer===void 0)t.__webglDepthbuffer=l.createRenderbuffer(),Te(t.__webglDepthbuffer,e,!1);else{let n=e.stencilBuffer?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT,r=t.__webglDepthbuffer;l.bindRenderbuffer(l.RENDERBUFFER,r),l.framebufferRenderbuffer(l.FRAMEBUFFER,n,l.RENDERBUFFER,r)}}d.bindFramebuffer(l.FRAMEBUFFER,null)}function Oe(e,t,n){let r=f.get(e);t!==void 0&&we(r.__webglFramebuffer,e,e.texture,l.COLOR_ATTACHMENT0,l.TEXTURE_2D,0),n!==void 0&&De(e)}function ke(e){let t=e.texture,n=f.get(e),r=f.get(t);e.addEventListener(`dispose`,A);let i=e.textures,a=e.isWebGLCubeRenderTarget===!0,o=i.length>1;if(o||(r.__webglTexture===void 0&&(r.__webglTexture=l.createTexture()),r.__version=t.version,h.memory.textures++),a){n.__webglFramebuffer=[];for(let e=0;e<6;e++)if(t.mipmaps&&t.mipmaps.length>0){n.__webglFramebuffer[e]=[];for(let r=0;r<t.mipmaps.length;r++)n.__webglFramebuffer[e][r]=l.createFramebuffer()}else n.__webglFramebuffer[e]=l.createFramebuffer()}else{if(t.mipmaps&&t.mipmaps.length>0){n.__webglFramebuffer=[];for(let e=0;e<t.mipmaps.length;e++)n.__webglFramebuffer[e]=l.createFramebuffer()}else n.__webglFramebuffer=l.createFramebuffer();if(o)for(let e=0,t=i.length;e<t;e++){let t=f.get(i[e]);t.__webglTexture===void 0&&(t.__webglTexture=l.createTexture(),h.memory.textures++)}if(e.samples>0&&Fe(e)===!1){n.__webglMultisampledFramebuffer=l.createFramebuffer(),n.__webglColorRenderbuffer=[],d.bindFramebuffer(l.FRAMEBUFFER,n.__webglMultisampledFramebuffer);for(let t=0;t<i.length;t++){let r=i[t];n.__webglColorRenderbuffer[t]=l.createRenderbuffer(),l.bindRenderbuffer(l.RENDERBUFFER,n.__webglColorRenderbuffer[t]);let a=m.convert(r.format,r.colorSpace),o=m.convert(r.type),s=O(r.internalFormat,a,o,r.normalized,r.colorSpace,e.isXRRenderTarget===!0),c=Pe(e);l.renderbufferStorageMultisample(l.RENDERBUFFER,c,s,e.width,e.height),l.framebufferRenderbuffer(l.FRAMEBUFFER,l.COLOR_ATTACHMENT0+t,l.RENDERBUFFER,n.__webglColorRenderbuffer[t])}l.bindRenderbuffer(l.RENDERBUFFER,null),e.depthBuffer&&(n.__webglDepthRenderbuffer=l.createRenderbuffer(),Te(n.__webglDepthRenderbuffer,e,!0)),d.bindFramebuffer(l.FRAMEBUFFER,null)}}if(a){d.bindTexture(l.TEXTURE_CUBE_MAP,r.__webglTexture),ve(l.TEXTURE_CUBE_MAP,t);for(let r=0;r<6;r++)if(t.mipmaps&&t.mipmaps.length>0)for(let i=0;i<t.mipmaps.length;i++)we(n.__webglFramebuffer[r][i],e,t,l.COLOR_ATTACHMENT0,l.TEXTURE_CUBE_MAP_POSITIVE_X+r,i);else we(n.__webglFramebuffer[r],e,t,l.COLOR_ATTACHMENT0,l.TEXTURE_CUBE_MAP_POSITIVE_X+r,0);D(t)&&ee(l.TEXTURE_CUBE_MAP),d.unbindTexture()}else if(o){for(let t=0,r=i.length;t<r;t++){let r=i[t],a=f.get(r),o=l.TEXTURE_2D;(e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(o=e.isWebGL3DRenderTarget?l.TEXTURE_3D:l.TEXTURE_2D_ARRAY),d.bindTexture(o,a.__webglTexture),ve(o,r),we(n.__webglFramebuffer,e,r,l.COLOR_ATTACHMENT0+t,o,0),D(r)&&ee(o)}d.unbindTexture()}else{let i=l.TEXTURE_2D;if((e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(i=e.isWebGL3DRenderTarget?l.TEXTURE_3D:l.TEXTURE_2D_ARRAY),d.bindTexture(i,r.__webglTexture),ve(i,t),t.mipmaps&&t.mipmaps.length>0)for(let r=0;r<t.mipmaps.length;r++)we(n.__webglFramebuffer[r],e,t,l.COLOR_ATTACHMENT0,i,r);else we(n.__webglFramebuffer,e,t,l.COLOR_ATTACHMENT0,i,0);D(t)&&ee(i),d.unbindTexture()}e.depthBuffer&&De(e)}function Ae(e){let t=e.textures;for(let n=0,r=t.length;n<r;n++){let r=t[n];if(D(r)){let t=te(e),n=f.get(r).__webglTexture;d.bindTexture(t,n),ee(t),d.unbindTexture()}}}let je=[],Me=[];function Ne(e){if(e.samples>0){if(Fe(e)===!1){let t=e.textures,n=e.width,r=e.height,i=l.COLOR_BUFFER_BIT,a=e.stencilBuffer?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT,o=f.get(e),s=t.length>1;if(s)for(let e=0;e<t.length;e++)d.bindFramebuffer(l.FRAMEBUFFER,o.__webglMultisampledFramebuffer),l.framebufferRenderbuffer(l.FRAMEBUFFER,l.COLOR_ATTACHMENT0+e,l.RENDERBUFFER,null),d.bindFramebuffer(l.FRAMEBUFFER,o.__webglFramebuffer),l.framebufferTexture2D(l.DRAW_FRAMEBUFFER,l.COLOR_ATTACHMENT0+e,l.TEXTURE_2D,null,0);d.bindFramebuffer(l.READ_FRAMEBUFFER,o.__webglMultisampledFramebuffer);let c=e.texture.mipmaps;c&&c.length>0?d.bindFramebuffer(l.DRAW_FRAMEBUFFER,o.__webglFramebuffer[0]):d.bindFramebuffer(l.DRAW_FRAMEBUFFER,o.__webglFramebuffer);for(let c=0;c<t.length;c++){if(e.resolveDepthBuffer&&(e.depthBuffer&&(i|=l.DEPTH_BUFFER_BIT),e.stencilBuffer&&e.resolveStencilBuffer&&(i|=l.STENCIL_BUFFER_BIT)),s){l.framebufferRenderbuffer(l.READ_FRAMEBUFFER,l.COLOR_ATTACHMENT0,l.RENDERBUFFER,o.__webglColorRenderbuffer[c]);let e=f.get(t[c]).__webglTexture;l.framebufferTexture2D(l.DRAW_FRAMEBUFFER,l.COLOR_ATTACHMENT0,l.TEXTURE_2D,e,0)}l.blitFramebuffer(0,0,n,r,0,0,n,r,i,l.NEAREST),_===!0&&(je.length=0,Me.length=0,je.push(l.COLOR_ATTACHMENT0+c),e.depthBuffer&&e.storeMultisampledDepthBuffer===!1&&(je.push(a),Me.push(a),l.invalidateFramebuffer(l.DRAW_FRAMEBUFFER,Me)),l.invalidateFramebuffer(l.READ_FRAMEBUFFER,je))}if(d.bindFramebuffer(l.READ_FRAMEBUFFER,null),d.bindFramebuffer(l.DRAW_FRAMEBUFFER,null),s)for(let e=0;e<t.length;e++){d.bindFramebuffer(l.FRAMEBUFFER,o.__webglMultisampledFramebuffer),l.framebufferRenderbuffer(l.FRAMEBUFFER,l.COLOR_ATTACHMENT0+e,l.RENDERBUFFER,o.__webglColorRenderbuffer[e]);let n=f.get(t[e]).__webglTexture;d.bindFramebuffer(l.FRAMEBUFFER,o.__webglFramebuffer),l.framebufferTexture2D(l.DRAW_FRAMEBUFFER,l.COLOR_ATTACHMENT0+e,l.TEXTURE_2D,n,0)}d.bindFramebuffer(l.DRAW_FRAMEBUFFER,o.__webglMultisampledFramebuffer)}else if(e.depthBuffer&&e.storeMultisampledDepthBuffer===!1&&_){let t=e.stencilBuffer?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT;l.invalidateFramebuffer(l.DRAW_FRAMEBUFFER,[t])}}}function Pe(e){return Math.min(p.maxSamples,e.samples)}function Fe(e){let t=f.get(e);return e.samples>0&&u.has(`WEBGL_multisampled_render_to_texture`)===!0&&t.__useRenderToTexture!==!1}function N(e){let t=h.render.frame;y.get(e)!==t&&(y.set(e,t),e.update())}function Ie(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Rt.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&I(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):L(`WebGLTextures: Unsupported texture color space:`,n)),t}function Le(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(v.width=e.naturalWidth||e.width,v.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(v.width=e.displayWidth,v.height=e.displayHeight):(v.width=e.width,v.height=e.height),v}this.allocateTextureUnit=ue,this.resetTextureUnits=se,this.getTextureUnits=ce,this.setTextureUnits=le,this.setTexture2D=M,this.setTexture2DArray=fe,this.setTexture3D=pe,this.setTextureCube=me,this.rebindTextures=Oe,this.setupRenderTarget=ke,this.updateRenderTargetMipmap=Ae,this.updateMultisampleRenderTarget=Ne,this.setupDepthRenderbuffer=De,this.setupFrameBufferTexture=we,this.useMultisampledRTT=Fe,this.isReversedDepthBuffer=function(){return d.buffers.depth.getReversed()}}function iu(e,t){function n(n,r=``){let i,a=Rt.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var au=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,ou=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,su=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new ji(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Ea({vertexShader:au,fragmentShader:ou,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new U(new pa(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},cu=class extends it{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,u=null,d=null,f=null,p=null,h=null,g=typeof XRWebGLBinding<`u`,_=new su,v={},b=t.getContextAttributes(),x=null,S=null,C=[],D=[],ee=new z,te=null,O=null,ne=new bo;ne.viewport=new Yt;let k=new bo;k.viewport=new Yt;let re=[ne,k],A=new Ao,ie=null,j=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=C[e];return t===void 0&&(t=new jn,C[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=C[e];return t===void 0&&(t=new jn,C[e]=t),t.getGripSpace()},this.getHand=function(e){let t=C[e];return t===void 0&&(t=new jn,C[e]=t),t.getHandSpace()};function ae(e){let t=D.indexOf(e.inputSource);if(t===-1)return;let n=C[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function oe(){r.removeEventListener(`select`,ae),r.removeEventListener(`selectstart`,ae),r.removeEventListener(`selectend`,ae),r.removeEventListener(`squeeze`,ae),r.removeEventListener(`squeezestart`,ae),r.removeEventListener(`squeezeend`,ae),r.removeEventListener(`end`,oe),r.removeEventListener(`inputsourceschange`,se);for(let e=0;e<C.length;e++){let t=D[e];t!==null&&(D[e]=null,C[e].disconnect(t))}ie=null,j=null,_.reset();for(let e in v)delete v[e];if(e.setRenderTarget(x),p=null,f=null,d=null,r=null,S=null,me.stop(),n.isPresenting=!1,e.setPixelRatio(te),e.setSize(ee.width,ee.height,!1),O!==null){let e=O.camera;e.fov=O.fov,e.zoom=O.zoom,e.updateProjectionMatrix(),O=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&I(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&I(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return f===null?p:f},this.getBinding=function(){return d===null&&g&&(d=new XRWebGLBinding(r,t)),d},this.getFrame=function(){return h},this.getSession=function(){return r},this.setSession=async function(u){if(r=u,r!==null){if(x=e.getRenderTarget(),r.addEventListener(`select`,ae),r.addEventListener(`selectstart`,ae),r.addEventListener(`selectend`,ae),r.addEventListener(`squeeze`,ae),r.addEventListener(`squeezestart`,ae),r.addEventListener(`squeezeend`,ae),r.addEventListener(`end`,oe),r.addEventListener(`inputsourceschange`,se),b.xrCompatible!==!0&&await t.makeXRCompatible(),te=e.getPixelRatio(),e.getSize(ee),g&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;b.depth&&(o=b.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=b.stencil?E:T,a=b.stencil?y:m);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};d=this.getBinding(),f=d.createProjectionLayer(s),r.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),S=new Zt(f.textureWidth,f.textureHeight,{format:w,type:l,depthTexture:new ki(f.textureWidth,f.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:b.stencil,colorSpace:e.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let n={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:i};p=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),S=new Zt(p.framebufferWidth,p.framebufferHeight,{format:w,type:l,colorSpace:e.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),me.setContext(r),me.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function se(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=D.indexOf(n);r>=0&&(D[r]=null,C[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=D.indexOf(n);if(r===-1){for(let e=0;e<C.length;e++)if(e>=D.length){D.push(n),r=e;break}else if(D[e]===null){D[e]=n,r=e;break}if(r===-1)break}let i=C[r];i&&i.connect(n)}}let ce=new B,le=new B;function ue(e,t,n){ce.setFromMatrixPosition(t.matrixWorld),le.setFromMatrixPosition(n.matrixWorld);let r=ce.distanceTo(le),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;if(t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert(),i[10]===-1)e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse);else{let t=o+m,n=s+m,i=f-h,a=p+(r-h),u=c*s/n*t,d=l*s/n*t;e.projectionMatrix.makePerspective(i,a,u,d,t,n),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}}function de(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;_.texture!==null&&(_.depthNear>0&&(t=_.depthNear),_.depthFar>0&&(n=_.depthFar)),A.near=k.near=ne.near=t,A.far=k.far=ne.far=n,(ie!==A.near||j!==A.far)&&(r.updateRenderState({depthNear:A.near,depthFar:A.far}),ie=A.near,j=A.far),A.layers.mask=e.layers.mask|6,ne.layers.mask=A.layers.mask&-5,k.layers.mask=A.layers.mask&-3;let i=e.parent,a=A.cameras;de(A,i);for(let e=0;e<a.length;e++)de(a[e],i);a.length===2?ue(A,ne,k):A.projectionMatrix.copy(ne.projectionMatrix),O===null&&e.isPerspectiveCamera&&(O={camera:e,fov:e.fov,zoom:e.zoom}),M(e,A,i)};function M(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=ct*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return A},this.getFoveation=function(){if(f!==null||p!==null)return s},this.setFoveation=function(e){s=e,f!==null&&(f.fixedFoveation=e),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=e)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(A)},this.getCameraTexture=function(e){return v[e]};let fe=null;function pe(t,i){if(u=i.getViewerPose(c||a),h=i,u!==null){let t=u.views;p!==null&&(e.setRenderTargetFramebuffer(S,p.framebuffer),e.setRenderTarget(S));let i=!1;t.length!==A.cameras.length&&(A.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(p!==null)a=p.getViewport(r);else{let t=d.getViewSubImage(f,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(S,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(S))}let o=re[n];o===void 0&&(o=new bo,o.layers.enable(n),o.viewport=new Yt,re[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(A.matrix.copy(o.matrix),A.matrix.decompose(A.position,A.quaternion,A.scale)),i===!0&&A.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&g){d=n.getBinding();let e=d.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&_.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&g){e.state.unbindTexture(),d=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=v[n];e||(e=new ji,v[n]=e);let t=d.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<C.length;e++){let t=D[e],n=C[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}fe&&fe(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),h=null}let me=new $o;me.setAnimationLoop(pe),this.setAnimationLoop=function(e){fe=e},this.dispose=function(){}}},lu=new en,uu=new V;uu.set(-1,0,0,0,1,0,0,0,1);function du(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,Sa(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(lu.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(uu),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function fu(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(e,t){let n=t.program;r.uniformBlockBinding(e,n)}function l(e,n){let o=i[e.id];o===void 0&&(g(e),o=u(e),i[e.id]=o,e.addEventListener(`dispose`,v));let s=n.program;r.updateUBOMapping(e,s);let c=t.render.frame;a[e.id]!==c&&(f(e),a[e.id]=c)}function u(t){let n=d();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function d(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return L(`WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function f(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)p(t[n],e,n,a);else p(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function p(t,n,r,i){if(h(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=_(i);m(i,t.__data,e),typeof i!=`number`&&typeof i!=`boolean`&&!i.isMatrix3&&!ArrayBuffer.isView(i)&&(e+=a.storage/Float32Array.BYTES_PER_ELEMENT)}}else m(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function m(e,t,n){typeof e==`number`||typeof e==`boolean`?t[0]=e:e.isMatrix3?(t[0]=e.elements[0],t[1]=e.elements[1],t[2]=e.elements[2],t[3]=0,t[4]=e.elements[3],t[5]=e.elements[4],t[6]=e.elements[5],t[7]=0,t[8]=e.elements[6],t[9]=e.elements[7],t[10]=e.elements[8],t[11]=0):ArrayBuffer.isView(e)?t.set(new e.constructor(e.buffer,e.byteOffset,t.length)):e.toArray(t,n)}function h(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:ArrayBuffer.isView(i)?i.slice():i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(ArrayBuffer.isView(i))return!0;else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function g(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=i[e],a=_(r),o=n%16,s=o%a.boundary,c=o+s;n+=s,c!==0&&16-c<a.storage&&(n+=16-c),t.__data=new Float32Array(a.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=a.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function _(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?I(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(t.boundary=16,t.storage=e.byteLength):I(`WebGLRenderer: Unsupported uniform value type.`,e),t}function v(t){let n=t.target;n.removeEventListener(`dispose`,v);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function y(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}return{bind:c,update:l,dispose:y}}var pu=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),mu=null;function hu(){return mu===null&&(mu=new ri(pu,16,16,te,g),mu.name=`DFG_LUT`,mu.minFilter=o,mu.magFilter=o,mu.wrapS=t,mu.wrapT=t,mu.generateMipmaps=!1,mu.needsUpdate=!0),mu}var gu=class{constructor(e={}){let{canvas:t=Ze(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:u=!1,powerPreference:d=`default`,failIfMajorPerformanceCaveat:p=!1,reversedDepthBuffer:h=!1,outputBufferType:b=l}=e;this.isWebGLRenderer=!0;let x;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);x=n.getContextAttributes().alpha}else x=a;let S=b,C=new Set([ne,O,ee]),w=new Set([l,m,f,y,_,v]),T=new Uint32Array(4),E=new Int32Array(4),D=new B,te=null,k=null,re=[],A=[],ie=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let j=this,ae=!1,oe=null,se=null,ce=null,le=null;this._outputColorSpace=Be;let ue=0,de=0,M=null,fe=-1,pe=null,me=new Yt,he=new Yt,ge=null,_e=new H(0),ve=0,ye=t.width,be=t.height,xe=1,Se=null,Ce=null,we=new Yt(0,0,ye,be),Te=new Yt(0,0,ye,be),Ee=!1,De=new gi,Oe=!1,ke=!1,Ae=new en,je=new B,Me=new Yt,Ne={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Pe=!1;function Fe(){return M===null?xe:1}let N=n;function Ie(e,n){return t.getContext(e,n)}let Le,Re,P,ze,F,Ve,He,Ue,We,Ge,Ke,Je,Ye,Xe,Qe,et,tt,rt,it,at,ot,st,ct;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:u,powerPreference:d,failIfMajorPerformanceCaveat:p};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r186`),t.addEventListener(`webglcontextlost`,ut,!1),t.addEventListener(`webglcontextrestored`,dt,!1),t.addEventListener(`webglcontextcreationerror`,ft,!1),N===null){let t=`webgl2`;if(N=Ie(t,e),N===null)throw Ie(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}lt()}catch(e){throw t.removeEventListener(`webglcontextlost`,ut,!1),t.removeEventListener(`webglcontextrestored`,dt,!1),t.removeEventListener(`webglcontextcreationerror`,ft,!1),L(`WebGLRenderer: `+e.message),e}function lt(){Le=new Ps(N),Le.init(),ot=new iu(N,Le),Re=new ls(N,Le,e,ot),P=new nu(N,Le),Re.reversedDepthBuffer&&h&&P.buffers.depth.setReversed(!0),se=N.createFramebuffer(),ce=N.createFramebuffer(),le=N.createFramebuffer(),ze=new Ls(N),F=new Il,Ve=new ru(N,Le,P,F,Re,ot,ze),He=new Ns(j),Ue=new es(N),st=new ss(N,Ue),We=new Fs(N,Ue,ze,st),Ge=new zs(N,We,Ue,st,ze),rt=new Rs(N,Re,Ve),Qe=new us(F),Ke=new Fl(j,He,Le,Re,st,Qe),Je=new du(j,F),Ye=new Bl,Xe=new ql(Le),tt=new os(j,He,P,Ge,x,s),et=new tu(j,Ge,Re),ct=new fu(N,ze,Re,P),it=new cs(N,Le,ze),at=new Is(N,Le,ze),ze.programs=Ke.programs,j.capabilities=Re,j.extensions=Le,j.properties=F,j.renderLists=Ye,j.shadowMap=et,j.state=P,j.info=ze}S!==1009&&(ie=new Vs(S,t.width,t.height,o,r,i));let R=new cu(j,N);this.xr=R,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){let e=Le.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Le.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return xe},this.setPixelRatio=function(e){e!==void 0&&(xe=e,this.setSize(ye,be,!1))},this.getSize=function(e){return e.set(ye,be)},this.setSize=function(e,n,r=!0){if(R.isPresenting){I(`WebGLRenderer: Can't change size while VR device is presenting.`);return}ye=e,be=n,t.width=Math.floor(e*xe),t.height=Math.floor(n*xe),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),ie!==null&&ie.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.getDrawingBufferSize=function(e){return e.set(ye*xe,be*xe).floor()},this.setDrawingBufferSize=function(e,n,r){ye=e,be=n,xe=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(S===1009){L(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);return}if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){I(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}ie.setEffects(e||[])},this.getCurrentViewport=function(e){return e.copy(me)},this.getViewport=function(e){return e.copy(we)},this.setViewport=function(e,t,n,r){e.isVector4?we.set(e.x,e.y,e.z,e.w):we.set(e,t,n,r),P.viewport(me.copy(we).multiplyScalar(xe).round())},this.getScissor=function(e){return e.copy(Te)},this.setScissor=function(e,t,n,r){e.isVector4?Te.set(e.x,e.y,e.z,e.w):Te.set(e,t,n,r),P.scissor(he.copy(Te).multiplyScalar(xe).round())},this.getScissorTest=function(){return Ee},this.setScissorTest=function(e){P.setScissorTest(Ee=e)},this.setOpaqueSort=function(e){Se=e},this.setTransparentSort=function(e){Ce=e},this.getClearColor=function(e){return e.copy(tt.getClearColor())},this.setClearColor=function(){tt.setClearColor(...arguments)},this.getClearAlpha=function(){return tt.getClearAlpha()},this.setClearAlpha=function(){tt.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(M!==null){let t=M.texture.format;e=C.has(t)}if(e){let e=M.texture.type,t=w.has(e),n=tt.getClearColor(),r=tt.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(T[0]=i,T[1]=a,T[2]=o,T[3]=r,N.clearBufferuiv(N.COLOR,0,T)):(E[0]=i,E[1]=a,E[2]=o,E[3]=r,N.clearBufferiv(N.COLOR,0,E))}else r|=N.COLOR_BUFFER_BIT}t&&(r|=N.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),r!==0&&N.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),oe=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,ut,!1),t.removeEventListener(`webglcontextrestored`,dt,!1),t.removeEventListener(`webglcontextcreationerror`,ft,!1),tt.dispose(),Ye.dispose(),Xe.dispose(),F.dispose(),He.dispose(),Ge.dispose(),st.dispose(),ct.dispose(),Ke.dispose(),R.dispose(),R.removeEventListener(`sessionstart`,yt),R.removeEventListener(`sessionend`,bt),xt.stop()};function ut(e){e.preventDefault(),$e(`WebGLRenderer: Context Lost.`),ae=!0}function dt(){$e(`WebGLRenderer: Context Restored.`),ae=!1;let e=ze.autoReset,t=et.enabled,n=et.autoUpdate,r=et.needsUpdate,i=et.type;lt(),ze.autoReset=e,et.enabled=t,et.autoUpdate=n,et.needsUpdate=r,et.type=i}function ft(e){L(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function pt(e){let t=e.target;t.removeEventListener(`dispose`,pt),mt(t)}function mt(e){ht(e),F.remove(e)}function ht(e){let t=F.get(e).programs;t!==void 0&&(t.forEach(function(e){Ke.releaseProgram(e)}),e.isShaderMaterial&&Ke.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=Ne);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=z(e,t,n,r,i);P.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=We.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;st.setup(i,r,s,n,c);let h,g=it;if(c!==null&&(h=Ue.get(c),g=at,g.setIndex(h)),i.isMesh)r.wireframe===!0?(P.setLineWidth(r.wireframeLinewidth*Fe()),g.setMode(N.LINES)):g.setMode(N.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),P.setLineWidth(e*Fe()),i.isLineSegments?g.setMode(N.LINES):i.isLineLoop?g.setMode(N.LINE_LOOP):g.setMode(N.LINE_STRIP)}else i.isPoints?g.setMode(N.POINTS):i.isSprite&&g.setMode(N.TRIANGLES);if(i.isBatchedMesh){if(Le.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Ue.get(c).bytesPerElement:1,o=F.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(N,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function gt(e,t,n,r){oe!==null&&e.isNodeMaterial&&oe.setObject(r,e),Oe===!0&&Qe.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Dt(e,t,r),e.side=0,e.needsUpdate=!0,Dt(e,t,r),e.side=2):Dt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),oe!==null&&oe.renderStart(e,t,n),k=Xe.get(n),k.init(t),A.push(k),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(k.pushLight(e),e.castShadow&&k.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(k.pushLight(e),e.castShadow&&k.pushShadow(e))}),k.setupLights(),oe!==null&&oe.updateLights(k.state.lightsArray),ke=this.localClippingEnabled,Oe=Qe.init(this.clippingPlanes,ke),Oe===!0&&Qe.setGlobalState(this.clippingPlanes,t),oe!==null&&et.render(k.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];gt(o,n,t,e),r.add(o)}else gt(i,n,t,e),r.add(i)}}),k=A.pop(),oe!==null&&oe.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){if(r.forEach(function(e){let t=F.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0){t(e);return}setTimeout(n,10)}Le.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let _t=null;function vt(e){_t&&_t(e)}function yt(){xt.stop()}function bt(){xt.start()}let xt=new $o;xt.setAnimationLoop(vt),typeof self<`u`&&xt.setContext(self),this.setAnimationLoop=function(e){_t=e,R.setAnimationLoop(e),e===null?xt.stop():xt.start()},R.addEventListener(`sessionstart`,yt),R.addEventListener(`sessionend`,bt),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){L(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(ae===!0)return;oe!==null&&oe.renderStart(e,t);let n=R.enabled===!0&&R.isPresenting===!0,r=ie!==null&&(M===null||n)&&ie.begin(j,M);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),R.enabled===!0&&R.isPresenting===!0&&(ie===null||ie.isCompositing()===!1)&&(R.cameraAutoUpdate===!0&&R.updateCamera(t),t=R.getCamera()),e.isScene===!0&&e.onBeforeRender(j,e,t,M),k=Xe.get(e,A.length),k.init(t),k.state.textureUnits=Ve.getTextureUnits(),A.push(k),Ae.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),De.setFromProjectionMatrix(Ae,qe,t.reversedDepth),ke=this.localClippingEnabled,Oe=Qe.init(this.clippingPlanes,ke),te=Ye.get(e,re.length),te.init(),re.push(te),R.enabled===!0&&R.isPresenting===!0){let e=j.xr.getDepthSensingMesh();e!==null&&St(e,t,-1/0,j.sortObjects)}St(e,t,0,j.sortObjects),te.finish(),oe!==null&&oe.updateLights(k.state.lightsArray),j.sortObjects===!0&&te.sort(Se,Ce),Pe=R.enabled===!1||R.isPresenting===!1||R.hasDepthSensing()===!1,Pe&&tt.addToRenderList(te,e),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),Oe===!0&&Qe.beginShadows();let i=k.state.shadowsArray;if(et.render(i,e,t),Oe===!0&&Qe.endShadows(),(r&&ie.hasRenderPass())===!1){let n=te.opaque,r=te.transmissive;if(k.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++){let a=i[t];wt(n,r,e,a)}Pe&&tt.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];Ct(te,e,n,n.viewport)}}else r.length>0&&wt(n,r,e,t),Pe&&tt.render(e),Ct(te,e,t)}M!==null&&de===0&&(Ve.updateMultisampleRenderTarget(M),Ve.updateRenderTargetMipmap(M)),r&&ie.end(j),e.isScene===!0&&e.onAfterRender(j,e,t),st.resetDefaultState(),fe=-1,pe=null,A.pop(),A.length>0?(k=A[A.length-1],Ve.setTextureUnits(k.state.textureUnits),Oe===!0&&Qe.setGlobalState(j.clippingPlanes,k.state.camera)):k=null,re.pop(),te=re.length>0?re[re.length-1]:null,oe!==null&&oe.renderEnd()};function St(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLightProbeGrid)k.pushLightProbeGrid(e);else if(e.isLight)k.pushLight(e),e.castShadow&&k.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||e.intersectsFrustum(De)){r&&Me.setFromMatrixPosition(e.matrixWorld).applyMatrix4(Ae);let i=Ge.update(e),a=e.material;a.visible&&te.push(e,i,a,n,Me.z,null,t)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||e.intersectsFrustum(De))){let i=Ge.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),Me.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),Me.copy(e.boundingSphere.center)),Me.applyMatrix4(e.matrixWorld).applyMatrix4(Ae)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&te.push(e,i,c,n,Me.z,s,t)}}else a.visible&&te.push(e,i,a,n,Me.z,null,t)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)St(i[e],t,n,r)}function Ct(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;k.setupLightsView(n),Oe===!0&&Qe.setGlobalState(j.clippingPlanes,n),r&&P.viewport(me.copy(r)),i.length>0&&Tt(i,t,n),a.length>0&&Tt(a,t,n),o.length>0&&Tt(o,t,n),P.buffers.depth.setTest(!0),P.buffers.depth.setMask(!0),P.buffers.color.setMask(!0),P.setPolygonOffset(!1)}function wt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(k.state.transmissionRenderTarget[r.id]===void 0){let e=Le.has(`EXT_color_buffer_half_float`)||Le.has(`EXT_color_buffer_float`);k.state.transmissionRenderTarget[r.id]=new Zt(1,1,{generateMipmaps:!0,type:e?g:l,minFilter:c,samples:Math.max(4,Re.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Rt.workingColorSpace})}let a=k.state.transmissionRenderTarget[r.id],o=r.viewport||me;a.setSize(o.z*j.transmissionResolutionScale,o.w*j.transmissionResolutionScale);let s=j.getRenderTarget(),u=j.getActiveCubeFace(),d=j.getActiveMipmapLevel();j.setRenderTarget(a),j.getClearColor(_e),ve=j.getClearAlpha(),ve<1&&j.setClearColor(16777215,.5),j.clear(),Pe&&tt.render(n);let f=j.toneMapping;j.toneMapping=0;let p=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),k.setupLightsView(r),Oe===!0&&Qe.setGlobalState(j.clippingPlanes,r),Tt(e,n,r),Ve.updateMultisampleRenderTarget(a),Ve.updateRenderTargetMipmap(a),Le.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,Et(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(Ve.updateMultisampleRenderTarget(a),Ve.updateRenderTargetMipmap(a))}j.setRenderTarget(s,u,d),j.setClearColor(_e,ve),p!==void 0&&(r.viewport=p),j.toneMapping=f}function Tt(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&Et(o,t,n,s,l,c)}}function Et(e,t,n,r,i,a){oe!==null&&i.isNodeMaterial&&oe.setObject(e,i),e.onBeforeRender(j,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(j,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,j.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,j.renderBufferDirect(n,t,r,i,e,a),i.side=2):j.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(j,t,n,r,i,a)}function Dt(e,t,n){t.isScene!==!0&&(t=Ne);let r=F.get(e),i=k.state.lights,a=k.state.shadowsArray,o=i.state.version,s=Ke.getParameters(e,i.state,a,t,n,k.state.lightProbeGridArray),c=Ke.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=He.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,pt),l=new Map,r.programs=l);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return kt(e,s),d}else s.uniforms=Ke.getUniforms(e),oe!==null&&e.isNodeMaterial&&oe.build(e,n,s),e.onBeforeCompile(s,j),d=Ke.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Qe.uniform),kt(e,s),r.needsLights=Mt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.lightProbeGrid=k.state.lightProbeGridArray.length>0,r.currentProgram=d,r.uniformsList=null,d}function Ot(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Jc.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function kt(e,t){let n=F.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function At(e,t){if(e.length===0)return null;if(e.length===1)return e[0].texture===null?null:e[0];D.setFromMatrixPosition(t.matrixWorld);for(let t=0,n=e.length;t<n;t++){let n=e[t];if(n.texture!==null&&n.boundingBox.containsPoint(D))return n}return null}function z(e,t,n,r,i){t.isScene!==!0&&(t=Ne),Ve.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=M===null?j.outputColorSpace:M.isXRRenderTarget===!0?M.texture.colorSpace:Rt.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=He.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(M===null||M.isXRRenderTarget===!0)&&(h=j.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=F.get(r),y=k.state.lights;if(Oe===!0&&(ke===!0||e!==pe)){let t=e===pe&&r.id===fe;Qe.setState(r,e,t)}let b=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version?b=!0:v.outputColorSpace===s?i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Qe.numPlanes||v.numIntersection!==Qe.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.toneMapping===h&&v.morphTargetsCount===_?!!v.lightProbeGrid!=k.state.lightProbeGridArray.length>0&&(b=!0):b=!0:b=!0:b=!0:(b=!0,v.__version=r.version);let x=v.currentProgram;b===!0&&(x=Dt(r,t,i),oe&&r.isNodeMaterial&&oe.onUpdateProgram(r,x,v));let S=!1,C=!1,w=!1,T=x.getUniforms(),E=v.uniforms;if(P.useProgram(x.program)&&(S=!0,C=!0,w=!0),r.id!==fe&&(fe=r.id,C=!0),v.needsLights){let e=At(k.state.lightProbeGridArray,i);v.lightProbeGrid!==e&&(v.lightProbeGrid=e,C=!0)}if(S||pe!==e){P.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),T.setValue(N,`projectionMatrix`,e.projectionMatrix),T.setValue(N,`viewMatrix`,e.matrixWorldInverse);let t=T.map.cameraPosition;t!==void 0&&t.setValue(N,je.setFromMatrixPosition(e.matrixWorld)),Re.logarithmicDepthBuffer&&T.setValue(N,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&T.setValue(N,`isOrthographic`,e.isOrthographicCamera===!0),pe!==e&&(pe=e,C=!0,w=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&T.setValue(N,`sunShadowMap`,y.state.sunShadowMap,Ve),y.state.directionalShadowMap.length>0&&T.setValue(N,`directionalShadowMap`,y.state.directionalShadowMap,Ve),y.state.spotShadowMap.length>0&&T.setValue(N,`spotShadowMap`,y.state.spotShadowMap,Ve),y.state.pointShadowMap.length>0&&T.setValue(N,`pointShadowMap`,y.state.pointShadowMap,Ve)),i.isSkinnedMesh){T.setOptional(N,i,`bindMatrix`),T.setOptional(N,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),T.setValue(N,`boneTexture`,e.boneTexture,Ve))}i.isBatchedMesh&&(T.setOptional(N,i,`batchingTexture`),T.setValue(N,`batchingTexture`,i._matricesTexture,Ve),T.setOptional(N,i,`batchingIdTexture`),T.setValue(N,`batchingIdTexture`,i._indirectTexture,Ve),T.setOptional(N,i,`batchingColorTexture`),i._colorsTexture!==null&&T.setValue(N,`batchingColorTexture`,i._colorsTexture,Ve));let D=n.morphAttributes;if((D.position!==void 0||D.normal!==void 0||D.color!==void 0)&&rt.update(i,n,x),(C||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,T.setValue(N,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(E.envMapIntensity.value=t.environmentIntensity),E.dfgLUT!==void 0&&(E.dfgLUT.value=hu()),C){if(T.setValue(N,`toneMappingExposure`,j.toneMappingExposure),v.needsLights&&jt(E,w),a&&r.fog===!0&&Je.refreshFogUniforms(E,a),Je.refreshMaterialUniforms(E,r,xe,be,k.state.transmissionRenderTarget[e.id]),v.needsLights&&v.lightProbeGrid){let e=v.lightProbeGrid;E.probesSH.value=e.texture,E.probesMin.value.copy(e.boundingBox.min),E.probesMax.value.copy(e.boundingBox.max),E.probesResolution.value.copy(e.resolution)}Jc.upload(N,Ot(v),E,Ve)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Jc.upload(N,Ot(v),E,Ve),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&T.setValue(N,`center`,i.center),T.setValue(N,`modelViewMatrix`,i.modelViewMatrix),T.setValue(N,`normalMatrix`,i.normalMatrix),T.setValue(N,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];ct.update(n,x),ct.bind(n,x)}}return x}function jt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Mt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return ue},this.getActiveMipmapLevel=function(){return de},this.getRenderTarget=function(){return M},this.setRenderTargetTextures=function(e,t,n){let r=F.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),F.get(e.texture).__webglTexture=t,F.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=F.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){M=e,ue=t,de=n;let r=null,i=!1,a=!1;if(e){let o=F.get(e);if(o.__useDefaultFramebuffer!==void 0){P.bindFramebuffer(N.FRAMEBUFFER,o.__webglFramebuffer),me.copy(e.viewport),he.copy(e.scissor),ge=e.scissorTest,P.viewport(me),P.scissor(he),P.setScissorTest(ge),fe=-1;return}if(o.__webglFramebuffer===void 0)Ve.setupRenderTarget(e);else if(o.__hasExternalTextures)Ve.rebindTextures(e,F.get(e.texture).__webglTexture,F.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&F.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);Ve.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=F.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&Ve.useMultisampledRTT(e)===!1?F.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,me.copy(e.viewport),he.copy(e.scissor),ge=e.scissorTest}else me.copy(we).multiplyScalar(xe).floor(),he.copy(Te).multiplyScalar(xe).floor(),ge=Ee;if(n!==0&&(r=se),P.bindFramebuffer(N.FRAMEBUFFER,r)&&P.drawBuffers(e,r),P.viewport(me),P.scissor(he),P.setScissorTest(ge),i){let r=F.get(e.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=F.get(e.textures[t]);N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=F.get(e.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,t.__webglTexture,n)}fe=-1};function Nt(e){let t=F.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Re.textureFormatReadable(e.format),t.__typeReadable=Re.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){L(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=F.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){P.bindFramebuffer(N.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+s);let u=Nt(o);if(u.__formatReadable===!1){L(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){L(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&N.readPixels(t,n,r,i,ot.convert(c),ot.convert(l),a)}finally{let e=M===null?null:F.get(M).__webglFramebuffer;P.bindFramebuffer(N.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=F.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){P.bindFramebuffer(N.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+s);let d=Nt(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,f),N.bufferData(N.PIXEL_PACK_BUFFER,a.byteLength,N.STREAM_READ),N.readPixels(t,n,r,i,ot.convert(l),ot.convert(u),0),N.bindBuffer(N.PIXEL_PACK_BUFFER,null);let p=M===null?null:F.get(M).__webglFramebuffer;P.bindFramebuffer(N.FRAMEBUFFER,p);let m=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);return N.flush(),await nt(N,m,4),N.bindBuffer(N.PIXEL_PACK_BUFFER,f),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,a),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),N.deleteBuffer(f),N.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;Ve.setTexture2D(e,0),N.copyTexSubImage2D(N.TEXTURE_2D,n,0,0,o,s,i,a),P.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=ot.convert(t.format),_=ot.convert(t.type),v;t.isData3DTexture?(Ve.setTexture3D(t,0),v=N.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(Ve.setTexture2DArray(t,0),v=N.TEXTURE_2D_ARRAY):(Ve.setTexture2D(t,0),v=N.TEXTURE_2D),P.activeTexture(N.TEXTURE0),P.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,t.flipY),P.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),P.pixelStorei(N.UNPACK_ALIGNMENT,t.unpackAlignment);let y=P.getParameter(N.UNPACK_ROW_LENGTH),b=P.getParameter(N.UNPACK_IMAGE_HEIGHT),x=P.getParameter(N.UNPACK_SKIP_PIXELS),S=P.getParameter(N.UNPACK_SKIP_ROWS),C=P.getParameter(N.UNPACK_SKIP_IMAGES);P.pixelStorei(N.UNPACK_ROW_LENGTH,h.width),P.pixelStorei(N.UNPACK_IMAGE_HEIGHT,h.height),P.pixelStorei(N.UNPACK_SKIP_PIXELS,l),P.pixelStorei(N.UNPACK_SKIP_ROWS,u),P.pixelStorei(N.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=F.get(e),r=F.get(t),h=F.get(n.__renderTarget),g=F.get(r.__renderTarget);P.bindFramebuffer(N.READ_FRAMEBUFFER,h.__webglFramebuffer),P.bindFramebuffer(N.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,F.get(e).__webglTexture,i,d+n),N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,F.get(t).__webglTexture,a,m+n)),N.blitFramebuffer(l,u,o,s,f,p,o,s,N.DEPTH_BUFFER_BIT,N.NEAREST);P.bindFramebuffer(N.READ_FRAMEBUFFER,null),P.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||F.has(e)){let n=F.get(e),r=F.get(t);P.bindFramebuffer(N.READ_FRAMEBUFFER,ce),P.bindFramebuffer(N.DRAW_FRAMEBUFFER,le);for(let e=0;e<c;e++)w?N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):N.framebufferTexture2D(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,n.__webglTexture,i),T?N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):N.framebufferTexture2D(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,r.__webglTexture,a),i===0?T?N.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):N.copyTexSubImage2D(v,a,f,p,l,u,o,s):N.blitFramebuffer(l,u,o,s,f,p,o,s,N.COLOR_BUFFER_BIT,N.NEAREST);P.bindFramebuffer(N.READ_FRAMEBUFFER,null),P.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?N.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?N.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):N.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):N.texSubImage2D(N.TEXTURE_2D,a,f,p,o,s,g,_,h);P.pixelStorei(N.UNPACK_ROW_LENGTH,y),P.pixelStorei(N.UNPACK_IMAGE_HEIGHT,b),P.pixelStorei(N.UNPACK_SKIP_PIXELS,x),P.pixelStorei(N.UNPACK_SKIP_ROWS,S),P.pixelStorei(N.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps&&N.generateMipmap(v),P.unbindTexture()},this.initRenderTarget=function(e){F.get(e).__webglFramebuffer===void 0&&Ve.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?Ve.setTextureCube(e,0):e.isData3DTexture?Ve.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?Ve.setTexture2DArray(e,0):Ve.setTexture2D(e,0),P.unbindTexture()},this.resetState=function(){ue=0,de=0,M=null,P.reset(),st.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return qe}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Rt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Rt._getUnpackColorSpace()}},_u=class extends Ln{constructor(){super(),this.name=`RoomEnvironment`,this.position.y=-3.5;let e=new Mi;e.deleteAttribute(`uv`);let t=new Oa({side:1}),n=new Oa,r=new So(16777215,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new U(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new fi(e,n,6),o=new On;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let s=new U(e,vu(50));s.position.set(-16.116,14.37,8.208),s.scale.set(.1,2.428,2.739),this.add(s);let c=new U(e,vu(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let l=new U(e,vu(17));l.position.set(14.904,12.198,-1.832),l.scale.set(.15,4.265,6.331),this.add(l);let u=new U(e,vu(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new U(e,vu(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new U(e,vu(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function vu(e){return new Aa({color:0,emissive:16777215,emissiveIntensity:e})}var yu=400,bu=class{mesh;particles=[];dummy=new On;constructor(){let e=new Ur({transparent:!0,depthWrite:!1,toneMapped:!1});this.mesh=new fi(new fa(.12,0),e,yu),this.mesh.frustumCulled=!1,this.mesh.count=0,this.mesh.instanceMatrix.setUsage(Ke),this.mesh.setColorAt(0,new H)}burst(e,t,n=24,r=6){let i=new H(t);for(let t=0;t<n;t+=1){let t=new B(Math.random()-.5,Math.random()*.9+.1,Math.random()-.5).normalize();this.spawn({life:0,max:.5+Math.random()*.4,pos:e.clone(),vel:t.multiplyScalar(r*(.4+Math.random()*.6)),size:.8+Math.random()*.8,color:i,gravity:-12})}}puff(e,t=1){let n=new H(`#f3e6cf`),r=Math.round(8+t*10);for(let i=0;i<r;i+=1){let a=i/r*Math.PI*2,o=new B(Math.cos(a),.25+Math.random()*.3,Math.sin(a)).multiplyScalar(2+t*3);this.spawn({life:0,max:.35+Math.random()*.25,pos:e.clone(),vel:o,size:1.2+Math.random(),color:n,gravity:-2})}}spawn(e){this.particles.length>=yu&&this.particles.shift(),this.particles.push(e)}update(e){this.particles=this.particles.filter(t=>(t.life+=e)<t.max),this.particles.forEach((t,n)=>{t.vel.y+=t.gravity*e,t.vel.multiplyScalar(1-2.2*e),t.pos.addScaledVector(t.vel,e);let r=1-t.life/t.max;this.dummy.position.copy(t.pos),this.dummy.scale.setScalar(t.size*r),this.dummy.rotation.set(t.life*6,t.life*4,0),this.dummy.updateMatrix(),this.mesh.setMatrixAt(n,this.dummy.matrix),this.mesh.setColorAt(n,t.color)}),this.mesh.count=this.particles.length,this.mesh.instanceMatrix.needsUpdate=!0,this.mesh.instanceColor&&(this.mesh.instanceColor.needsUpdate=!0)}clear(){this.particles=[],this.mesh.count=0}},xu=.04,Su=.05,Cu=.015,wu=e=>1+(Math.min(11,Math.max(1,Math.round(e)))-1)*xu,Tu=(e,t)=>e.mass*(1+(Math.min(11,Math.max(1,Math.round(t)))-1)*Su),Eu=(e,t)=>e.restitution*(1+(Math.min(11,Math.max(1,Math.round(t)))-1)*Cu),Du=[{id:`balance`,name:`밸런스`,tag:`표준형`,ability:`속도·무게·탄성 균형 · 내가 준 충격을 12% 증폭`,color:2839766,accent:`#5b8cff`,size:.86,mass:1,speed:1,friction:.986,restitution:.94,rarity:`common`,unlockCards:0,crest:{y:.55,r:.66}},{id:`speed`,name:`스피드`,tag:`초고속`,ability:`발사 속도 1.32배 · 가장 긴 활주와 고속 잔상`,color:1226456,accent:`#5feaf7`,size:.75,mass:.72,speed:1.32,friction:.993,restitution:.92,rarity:`common`,unlockCards:0,crest:{y:.57,r:.56}},{id:`heavy`,name:`헤비`,tag:`중량급`,ability:`팔각 중량체 · 상대 넉백 +18%, 내 넉백 -10%`,color:5858159,accent:`#9ba8b8`,size:.98,mass:1.65,speed:.82,friction:.979,restitution:.78,rarity:`common`,unlockCards:0,crest:{y:.47,r:.64}},{id:`bouncer`,name:`바운서`,tag:`고탄성`,ability:`반발력 1.22 · 튕길 때마다 속도 6% 회복 (최대 3연쇄)`,color:8010736,accent:`#b78cff`,size:.82,mass:.95,speed:1.05,friction:.985,restitution:1.22,rarity:`common`,unlockCards:0,crest:{y:.67,r:.58}},{id:`shield`,name:`실드`,tag:`방벽`,ability:`첫 피격 넉백 50% 방어 · 방어막이 빛나다 깨집니다`,color:4026024,accent:`#93c6f2`,size:.92,mass:1.28,speed:.9,friction:.98,restitution:.8,rarity:`common`,unlockCards:2,crest:{y:.52,r:.62}},{id:`sniper`,name:`스나이퍼`,tag:`정밀 조준`,ability:`조준선 1.7배 · 벽 반사 예측선을 1회 보여줍니다`,color:13115189,accent:`#ff7080`,size:.75,mass:.82,speed:1.22,friction:.985,restitution:.96,rarity:`rare`,unlockCards:0,crest:{y:.53,r:.62}},{id:`mini`,name:`미니`,tag:`소형 기동`,ability:`작은 크기 · 부딪힌 상대 속도의 18%를 훔쳐 가속`,color:3127381,accent:`#8df06d`,size:.55,mass:.55,speed:1.16,friction:.99,restitution:1.03,rarity:`rare`,unlockCards:3,crest:{y:.43,r:.5}},{id:`magnet`,name:`마그넷`,tag:`자기장 흡인`,ability:`정지 후 3.6m 자기장으로 적 스톤을 끌어당김`,color:13769612,accent:`#ff6fc6`,size:.83,mass:1.02,speed:.98,friction:.984,restitution:.9,rarity:`rare`,unlockCards:4,crest:{y:.41,r:.6}},{id:`booster`,name:`부스터`,tag:`추진 대시`,ability:`비행 중 1회 1.55배 대시 · 추진 링과 잔상`,color:957584,accent:`#4cefd2`,size:.78,mass:.86,speed:1.16,friction:.99,restitution:.98,rarity:`rare`,unlockCards:4,crest:{y:.5,r:.58}},{id:`shockwave`,name:`쇼크웨이브`,tag:`충격파 방출`,ability:`첫 충돌 때 반경 3.6m 충격파로 주변 적을 밀어냄`,color:15244044,accent:`#ffd45e`,size:.87,mass:1.1,speed:1.02,friction:.982,restitution:1.02,rarity:`epic`,unlockCards:5,crest:{y:.79,r:.54}},{id:`giant`,name:`자이언트`,tag:`거대 장갑`,ability:`최대 크기·무게 · 상대 넉백 +30%, 내 넉백 -22%`,color:10115617,accent:`#dca063`,size:1.22,mass:1.85,speed:.72,friction:.978,restitution:.72,rarity:`epic`,unlockCards:6,crest:{y:.63,r:.56}},{id:`freeze`,name:`프리즈`,tag:`빙결`,ability:`접촉한 적을 빙결 · 다음 발사 속도 40% 감소`,color:7128818,accent:`#dcf4ff`,size:.84,mass:.96,speed:1,friction:.988,restitution:.9,rarity:`epic`,unlockCards:5,crest:{y:.55,r:.6}},{id:`bomber`,name:`봄버`,tag:`지연 폭발`,ability:`정지 0.5초 뒤 지연 폭발 · 반경 3.6m 강타`,color:14568983,accent:`#ff9a57`,size:.9,mass:1.16,speed:.95,friction:.975,restitution:.85,rarity:`epic`,unlockCards:6,crest:{y:.49,r:.58}},{id:`ghost`,name:`고스트`,tag:`아군 통과`,ability:`비행 중 아군 통과 · 반투명 잔상으로 미끄러집니다`,color:9338088,accent:`#e6dfff`,size:.82,mass:.76,speed:1.24,friction:.99,restitution:.95,rarity:`legendary`,unlockCards:8,crest:{y:.58,r:.6}},{id:`splitter`,name:`스플리터`,tag:`분열`,ability:`첫 충돌에 분신이 갈라져 두 방향을 동시에 타격`,color:4116896,accent:`#b6f7d9`,size:.88,mass:1.06,speed:1.05,friction:.985,restitution:1,rarity:`legendary`,unlockCards:8,crest:{y:.56,r:.6}},{id:`reverse`,name:`리버스`,tag:`역방향 끌기`,ability:`정면 충돌한 적을 뒤가 아니라 내 쪽으로 끌어와 낙사를 유도합니다`,color:9121704,accent:`#d68bff`,size:.79,mass:.98,speed:1.02,friction:.983,restitution:.92,rarity:`common`,unlockCards:2,crest:{y:.45,r:.6}},{id:`spike`,name:`스파이크`,tag:`가시 탄성체`,ability:`가벼운 탄성체 · 스치기만 해도 넉백 25%를 더해 추가 타격`,color:10208256,accent:`#dcff66`,size:.62,mass:.6,speed:1.18,friction:.994,restitution:1.28,rarity:`common`,unlockCards:2,crest:{y:.4,r:.52}},{id:`curve`,name:`커브`,tag:`곡사`,ability:`조준 방향으로 휘어지며 날아가 앞 장애물을 비껴 뒤쪽을 저격합니다`,color:15220858,accent:`#ff9ab8`,size:.8,mass:.88,speed:1.14,friction:.989,restitution:.97,rarity:`rare`,unlockCards:4,crest:{y:.5,r:.58}},{id:`breaker`,name:`브레이커`,tag:`방벽 파쇄`,ability:`실드·헤비·자이언트 같은 방벽·중량 스톤에 넉백 40% 추가`,color:3093824,accent:`#ffc247`,size:1.06,mass:1.5,speed:.86,friction:.976,restitution:.8,rarity:`rare`,unlockCards:4,crest:{y:.55,r:.6}},{id:`chain`,name:`체인`,tag:`연쇄 충격`,ability:`첫 번째 적을 맞히면 가장 가까운 다른 적 1명에게도 연쇄 충격`,color:2789360,accent:`#a8dcff`,size:.81,mass:.92,speed:1.08,friction:.987,restitution:1,rarity:`rare`,unlockCards:4,crest:{y:.52,r:.58}},{id:`gravity`,name:`그래비티`,tag:`중력장`,ability:`정지 후 3.6m 내 적을 무겁게 눌러 다음 발사 거리를 줄입니다`,color:3808348,accent:`#c9a0ff`,size:1.12,mass:1.42,speed:.8,friction:.981,restitution:.76,rarity:`epic`,unlockCards:6,crest:{y:.58,r:.62}},{id:`mirror`,name:`미러`,tag:`반격 반사`,ability:`피격 시 받은 충격의 70%를 맞은 방향 그대로 되돌려 반격합니다`,color:10465478,accent:`#eaf3ff`,size:.86,mass:.9,speed:1,friction:.986,restitution:1.06,rarity:`epic`,unlockCards:6,crest:{y:.56,r:.6}},{id:`blink`,name:`블링크`,tag:`순간 도약`,ability:`발사 후 첫 장애물·아군·벽에 닿기 직전 1회 도약해 뒤쪽에 착지`,color:16727717,accent:`#ffc2e6`,size:.72,mass:.74,speed:1.26,friction:.992,restitution:.98,rarity:`epic`,unlockCards:6,crest:{y:.46,r:.56}},{id:`vortex`,name:`보텍스`,tag:`소용돌이`,ability:`정지 후 4m 내 아군·적 모두를 한가운데로 모아 난전을 만듭니다`,color:741228,accent:`#7ff0ff`,size:1,mass:1.2,speed:.9,friction:.98,restitution:.88,rarity:`legendary`,unlockCards:8,crest:{y:.47,r:.58}},{id:`phoenix`,name:`피닉스`,tag:`불꽃 부활`,ability:`아레나 밖으로 떨어져도 1회에 한해 아군 진영으로 불꽃 부활합니다`,color:14694959,accent:`#ffd166`,size:.93,mass:1.04,speed:1.04,friction:.984,restitution:1.12,rarity:`legendary`,unlockCards:8,crest:{y:.55,r:.6}},{id:`glue`,name:`글루`,tag:`점착 동반`,ability:`적과 부딪히면 0.6초 붙어 함께 미끄러지며 동반 낙사를 노립니다`,color:7048739,accent:`#b9d96a`,size:.84,mass:1.14,speed:.94,friction:.972,restitution:.66,rarity:`common`,unlockCards:2,crest:{y:.44,r:.6}},{id:`relay`,name:`릴레이`,tag:`바통 패스`,ability:`아군과 부딪히면 그 자리에 서고, 맞은 아군이 1.3배 속도로 튀어나갑니다`,color:16742936,accent:`#ffc78a`,size:.76,mass:.8,speed:1.2,friction:.991,restitution:1.08,rarity:`rare`,unlockCards:4,crest:{y:.52,r:.58}},{id:`quake`,name:`퀘이크`,tag:`지진 충격`,ability:`멈추는 순간 3.5m 지진으로 주변 적을 바깥쪽으로 한 번 밀어냅니다`,color:5916214,accent:`#cba783`,size:1.08,mass:1.56,speed:.84,friction:.974,restitution:.7,rarity:`epic`,unlockCards:6,crest:{y:.6,r:.62}},{id:`aura`,name:`오라`,tag:`수호 오라`,ability:`살아 있는 동안 3m 내 아군 스톤이 받는 피격 넉백을 30% 줄입니다`,color:15919312,accent:`#fff7e2`,size:.9,mass:1.34,speed:.88,friction:.977,restitution:.74,rarity:`legendary`,unlockCards:8,crest:{y:.5,r:.6}},{id:`nova`,name:`노바`,tag:`연쇄 사격`,ability:`적을 1개 이상 장외시키면 1회에 한해 턴이 끝나지 않고 한 번 더 발사합니다`,color:14734922,accent:`#fff9b8`,size:.74,mass:.7,speed:1.28,friction:.995,restitution:1.16,rarity:`legendary`,unlockCards:8,crest:{y:.46,r:.54}}],Ou=(e,t=.42)=>{let n=e.color>>16&255,r=e.color>>8&255,i=e.color&255,a=e=>Math.round(e+(255-e)*t);return a(n)<<16|a(r)<<8|a(i)},ku=(e,t=.42)=>{let n=e.color>>16&255,r=e.color>>8&255,i=e.color&255,a=e=>Math.round(e*(1-t));return a(n)<<16|a(r)<<8|a(i)},Au=e=>Du.find(t=>t.id===e)??Du[0],ju=[`balance`,`speed`,`heavy`,`bouncer`,`sniper`],Mu=Du.filter(e=>ju.includes(e.id)).map(e=>e.id),Nu=e=>{let t=typeof e==`string`?Du.find(t=>t.id===e):void 0;return t?t.id:Du[0].id},Pu=e=>typeof e==`string`&&Du.some(t=>t.id===e),Fu={common:`일반`,rare:`희귀`,epic:`영웅`,legendary:`전설`};function Iu(e,t,n,r=!1){let i=t.size,a=Ou(t,.5),o=t=>(e.add(t),t),s=new U(new Ni(i*t.crest.r*.54,48),new ka({color:16120059,roughness:.24,metalness:0,clearcoat:.75,clearcoatRoughness:.16,envMapIntensity:.85}));s.rotation.x=-Math.PI/2,s.position.y=i*(t.crest.y+.012),o(s);let c=new U(new W(i*t.crest.r*.58,i*.022,8,56),new Oa({color:13095131,metalness:1,roughness:.24,envMapIntensity:1.5}));c.rotation.x=Math.PI/2,c.position.y=i*(t.crest.y+.012),o(c);let l=new U(new Ni(i*t.crest.r*.5,44),new Ur({map:n,transparent:!0,depthWrite:!1,toneMapped:!1}));l.rotation.x=-Math.PI/2,l.position.y=i*(t.crest.y+.02),o(l);let u=new U(new W(i*t.crest.r*.73,i*.026,8,56),new Oa({color:a,emissive:a,emissiveIntensity:r?.35:.7,metalness:.5,roughness:.26}));u.rotation.x=Math.PI/2,u.position.y=i*(t.crest.y+.004),o(u);let d=new U(new W(i*t.crest.r*.79,i*.07,6,48),new Ur({color:a,transparent:!0,opacity:r?.16:.3,blending:2,depthWrite:!1}));d.rotation.x=Math.PI/2,d.position.y=i*(t.crest.y+.004),o(d)}function Lu(e,{editor:t=!0,team:n=`player`,lowPower:r=!1}={}){let i=new kn,a=e.size,o=n===`player`?3107839:13804106,s=t?.85:1.05,c=e.color,l=Ou(e,.5),u=ku(e,.38),d=new ka({color:c,roughness:.11,metalness:.12,clearcoat:r?.55:1,clearcoatRoughness:.05,envMapIntensity:1.25,emissive:c,emissiveIntensity:t?.05:.09}),f=new ka({color:u,roughness:.32,metalness:.1,clearcoat:r?.3:.7,clearcoatRoughness:.22,envMapIntensity:.9}),p=new ka({color:15924223,roughness:.22,metalness:.02,clearcoat:r?.4:.9,clearcoatRoughness:.14,envMapIntensity:.9}),m=new Oa({color:13095131,metalness:1,roughness:.24,envMapIntensity:1.5}),h=new Oa({color:9279396,metalness:1,roughness:.4,envMapIntensity:1.25}),g=new Oa({color:2303533,metalness:.45,roughness:.42,envMapIntensity:.9}),_=new Oa({color:o,emissive:o,emissiveIntensity:s,roughness:.32,metalness:0,toneMapped:!1}),v=new Ur({color:o,transparent:!0,opacity:t?.2:.4,blending:2,depthWrite:!1}),y=new Oa({color:l,emissive:l,emissiveIntensity:t?.35:.7,metalness:.5,roughness:.26}),b=(e,t,n=[0,0,0],r=[0,0,0])=>{let a=new U(e,t);return a.position.set(n[0],n[1],n[2]),a.rotation.set(r[0],r[1],r[2]),a.castShadow=!0,a.receiveShadow=!0,i.add(a),a};switch(b(new Pi(a*1.02,a*1.08,a*.09,40),g,[0,-a*.33,0]),b(new W(a*.99,a*.028,8,56),_,[0,-a*.27,0],[Math.PI/2,0,0]),b(new W(a*1.01,a*.075,6,48),v,[0,-a*.27,0],[Math.PI/2,0,0]),b(new W(a*.97,a*.032,8,56),_,[0,-a*.02,0],[Math.PI/2,0,0]),b(new W(a*.97,a*.085,6,56),v,[0,-a*.02,0],[Math.PI/2,0,0]),e.id){case`balance`:b(new ha(a*.9,40,26),d).scale.set(1,.62,1),b(new W(a*.905,a*.042,10,52),m,[0,a*.02,0],[Math.PI/2,0,0]),b(new W(a*.87,a*.012,6,52),y,[0,a*.11,0],[Math.PI/2,0,0]),b(new Pi(a*.5,a*.54,a*.05,40),h,[0,a*.33,0]);break;case`speed`:b(new Fi(a*.56,a*1.9,20),d,[0,0,a*.12],[Math.PI/2,0,0]).scale.set(1,1,.86);for(let e of[1,-1])b(new Mi(a*.09,a*.44,a*1),m,[e*a*.6,0,-a*.12],[0,0,e*-.3]);b(new W(a*.4,a*.05,8,32),m,[0,0,-a*.74]),b(new W(a*.3,a*.035,8,32),_,[0,0,-a*.78]);for(let e of[-.2,0,.2])b(new Mi(a*.035,.012,a*1.05),y,[a*e,a*.4,-a*.2]);break;case`heavy`:b(new Pi(a,a*.92,a*.66,8),d),b(new W(a*.99,a*.062,8,8),m,[0,a*.2,0],[Math.PI/2,0,0]),b(new W(a*.95,a*.05,8,8),m,[0,-a*.2,0],[Math.PI/2,0,0]),b(new Pi(a*.5,a*.56,a*.1,24),h,[0,a*.36,0]),b(new W(a*.56,a*.016,6,24),y,[0,a*.31,0]);for(let[e,t]of[[-.66,-.66],[.66,-.66],[-.66,.66],[.66,.66]])b(new ha(a*.075,10,8),_,[e*a,a*.2,t*a]);break;case`bouncer`:b(new ha(a*.76,32,22),d).scale.set(1,.84,1);for(let[e,t]of[[Math.PI/2,0],[Math.PI/2.6,.5],[Math.PI/1.8,-.6]])b(new W(a*1,a*.035,8,44),m,[0,0,0],[e,t,0]);b(new W(a*.62,a*.02,6,40),y,[0,a*.35,0],[Math.PI/2,0,0]);break;case`sniper`:b(new ha(a*.78,32,22),d,[0,0,-a*.1]).scale.set(1,.62,1),b(new Pi(a*.13,a*.15,a*1.35,16),m,[0,0,a*.66],[Math.PI/2,0,0]),b(new W(a*.15,a*.026,8,28),_,[0,0,a*1.34]),b(new Pi(a*.07,a*.07,a*.2,12),y,[0,a*.42,a*.02],[0,0,Math.PI/2]);break;case`giant`:b(new Li(a*.82,0),d);for(let e of[0,Math.PI/2,Math.PI,-Math.PI/2])b(new Mi(a*.5,a*.16,a*.72),m,[Math.sin(e)*a*.62,a*.08,Math.cos(e)*a*.62],[.22,e,0]);b(new Fi(a*.14,a*.46,4),m,[a*.4,a*.66,0],[0,0,-.5]),b(new Fi(a*.14,a*.46,4),m,[-a*.4,a*.66,0],[0,0,.5]),b(new ha(a*.2,16,12),_,[0,a*.34,a*.42]);break;case`mini`:b(new ga(a*.92,0),d),b(new Fi(a*.15,a*.62,4),m,[a*.42,a*.2,0],[0,0,-.9]),b(new Fi(a*.15,a*.56,4),m,[-a*.38,a*.16,-a*.14],[0,0,.95]),b(new W(a*.6,a*.018,6,34),y,[0,-a*.06,0],[Math.PI/2,0,0]);break;case`magnet`:b(new Pi(a*.8,a*.8,a*.48,28),d);for(let e of[-.13,.09,.3])b(new W(a*.73,a*.05,8,34),m,[0,a*e,0],[Math.PI/2,0,0]);b(new Mi(a*.22,a*.46,a*.24),_,[a*.7,a*.12,0]),b(new Mi(a*.22,a*.46,a*.24),_,[-a*.7,a*.12,0]),b(new W(a*.86,a*.012,6,44),y,[0,a*.28,0],[Math.PI/2,0,0]);break;case`shockwave`:b(new ha(a*.74,32,22),d);for(let e=0;e<6;e++){let t=e/6*Math.PI*2;b(new Fi(a*.13,a*.46,6),_,[Math.sin(t)*a*.92,0,Math.cos(t)*a*.92],[Math.PI/2,0,-t])}b(new Fi(a*.18,a*.5,6),m,[0,a*.6,0]),b(new W(a*.76,a*.022,6,40),y,[0,a*.1,0],[Math.PI/2,0,0]);break;case`shield`:b(new Pi(a*.94,a*.99,a*.54,6),d),b(new W(a*.95,a*.065,8,6),m,[0,a*.22,0],[Math.PI/2,0,Math.PI/6]),b(new W(a*.99,a*.045,8,6),m,[0,-a*.2,0],[Math.PI/2,0,Math.PI/6]),b(new Pi(a*.54,a*.6,a*.14,8),h,[0,a*.34,0]),b(new W(a*.6,a*.014,6,8),y,[0,a*.29,0],[Math.PI/2,0,Math.PI/8]);for(let[e,t]of[[-.58,-.33],[.58,-.33],[-.58,.33],[.58,.33]])b(new ha(a*.07,10,8),_,[e*a,a*.26,t*a]);break;case`booster`:b(new Fi(a*.5,a*1.55,16),d,[0,0,a*.1],[Math.PI/2,0,0]).scale.set(1,1,.88);for(let e of[1,-1])b(new Mi(a*.08,a*.38,a*.82),m,[e*a*.54,0,-a*.3],[0,0,e*.3]);b(new W(a*.28,a*.05,8,28),_,[a*.19,0,-a*.76]),b(new W(a*.28,a*.05,8,28),_,[-a*.19,0,-a*.76]),b(new ha(a*.1,12,10),y,[0,a*.32,a*.4]);break;case`freeze`:b(new da(a*.76,0),d);for(let e=0;e<6;e++){let t=e/6*Math.PI*2;b(new Fi(a*.12,a*.6,5),p,[Math.sin(t)*a*.68,a*.1,Math.cos(t)*a*.68],[Math.PI/2.4,0,-t])}b(new Fi(a*.15,a*.5,5),m,[0,a*.64,0]),b(new W(a*.84,a*.02,6,40),y,[0,a*.04,0],[Math.PI/2,0,0]),b(new W(a*.66,a*.016,6,34),y,[0,-a*.14,0],[Math.PI/2.4,.4,0]);break;case`bomber`:b(new ha(a*.8,32,22),d).scale.set(1,.8,1),b(new W(a*.83,a*.06,8,40),m,[0,a*.02,0],[Math.PI/2,0,0]);for(let e=0;e<6;e++){let t=e/6*Math.PI*2;b(new ha(a*.06,10,8),m,[Math.sin(t)*a*.66,a*.02,Math.cos(t)*a*.66])}b(new Pi(a*.06,a*.08,a*.4,10),h,[a*.28,a*.55,0],[0,0,-.5]),b(new ha(a*.12,12,10),_,[a*.44,a*.7,0]),b(new W(a*.5,a*.014,6,30),y,[0,a*.34,0],[Math.PI/2,0,0]);break;case`ghost`:b(new ha(a*.76,32,22),d,[0,a*.1,0]).scale.set(1,.86,1),b(new Fi(a*.56,a*.62,16),f,[0,-a*.42,0],[Math.PI,0,0]),b(new W(a*.62,a*.035,8,40),m,[0,-a*.14,0],[Math.PI/2,0,0]),b(new ha(a*.085,12,10),_,[a*.22,a*.16,a*.58]),b(new ha(a*.085,12,10),_,[-a*.22,a*.16,a*.58]);break;case`splitter`:b(new Pi(a*.78,a*.84,a*.48,16,1,!1,0,Math.PI),d),b(new Pi(a*.78,a*.84,a*.48,16,1,!1,Math.PI,Math.PI),d),b(new Mi(a*.06,a*.5,a*1.58),_,[0,0,0]),b(new W(a*.87,a*.045,8,36),m,[0,a*.16,0],[Math.PI/2,0,0]),b(new W(a*.87,a*.03,6,36),y,[0,-a*.16,0],[Math.PI/2,0,0]),b(new fa(a*.14,0),_,[0,a*.5,0]);break;case`reverse`:b(new ha(a*.86,32,22,0,Math.PI*2,0,Math.PI*.62),d,[0,-a*.02,0]).scale.set(1,.9,1),b(new W(a*.84,a*.05,10,48),m,[0,a*.02,0],[Math.PI/2,0,0]),b(new W(a*.42,a*.055,8,26,Math.PI*1.25),h,[0,a*.24,a*.5],[0,0,Math.PI*.2]),b(new W(a*.3,a*.022,6,24,Math.PI*1.25),y,[0,a*.24,a*.56],[0,0,Math.PI*.2]),b(new Fi(a*.1,a*.26,5),_,[a*.36,a*.24,a*.32],[Math.PI/2.4,0,0]);break;case`spike`:b(new da(a*.6,1),d);for(let e=0;e<9;e++){let t=e/9*Math.PI*2,n=e%3==0?.5:.06,r=e%3==0?.28:.62;b(new Fi(a*.1,a*.44,5),m,[Math.sin(t)*a*r,a*n,Math.cos(t)*a*r],[n>.2?0:Math.PI/2.1,0,-t])}b(new W(a*.44,a*.018,6,32),y,[0,-a*.08,0],[Math.PI/2,0,0]);break;case`curve`:b(new W(a*.62,a*.2,14,40,Math.PI*1.15),d,[0,0,0],[Math.PI/2,0,0]).scale.set(1,1,.72),b(new W(a*.66,a*.055,8,40,Math.PI*1.15),m,[0,a*.04,0],[Math.PI/2,0,0]),b(new Mi(a*.9,a*.06,a*.08),y,[0,a*.2,a*.06],[0,.4,0]),b(new Fi(a*.12,a*.3,5),_,[a*.62,a*.02,a*.2],[Math.PI/2,0,-.6]);break;case`breaker`:b(new Mi(a*1.5,a*.78,a*1.5),d),b(new Mi(a*.5,a*.6,a*.16),m,[0,a*.02,a*.79]),b(new Fi(a*.1,a*.34,4),m,[0,a*.02,a*.98],[Math.PI/2,0,0]);for(let e of[1,-1])b(new Mi(a*.05,a*.72,a*1.2),y,[e*a*.42,a*.02,0],[0,e*.3,0]);b(new W(a*.5,a*.02,6,28),y,[0,a*.42,0],[Math.PI/2,0,0]);for(let[e,t]of[[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]])b(new ha(a*.065,10,8),_,[e*a,a*.42,t*a]);break;case`chain`:for(let[e,t]of[[-.56,.1],[0,.24],[.56,.1]])b(new W(a*.3,a*.1,10,26),d,[0,a*t,a*e],[0,0,0]),b(new W(a*.3,a*.03,6,26),m,[0,a*t,a*e],[0,0,0]);b(new fa(a*.2,0),y,[0,a*.46,0]),b(new ha(a*.09,12,10),_,[0,a*.62,0]);break;case`gravity`:b(new ha(a*.62,32,22),d,[0,-a*.02,0]),b(new Pi(a*.88,a*.96,a*.16,24),m,[0,a*.24,0]),b(new Pi(a*.7,a*.8,a*.14,20),h,[0,a*.4,0]);for(let e of[.1,-.22])b(new W(a*.8,a*.03,8,40),y,[0,a*e,0],[Math.PI/2,0,0]);for(let e of[0,Math.PI/2,Math.PI,-Math.PI/2])b(new Fi(a*.08,a*.3,4),_,[Math.sin(e)*a*.5,a*.56,Math.cos(e)*a*.5]);break;case`mirror`:{b(new Pi(a*.86,a*.9,a*.12,32),h,[0,-a*.3,0]),b(new Pi(a*.72,a*.72,a*.06,32),p,[0,a*.06,0],[0,0,.14]),b(new W(a*.7,a*.06,8,40),m,[0,a*.06,0],[0,0,.14]);let e=b(new ha(a*.5,26,18),new ka({color:14674422,roughness:.04,metalness:.7,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.8,emissive:l,emissiveIntensity:.12}));e.scale.set(1,1,.28),e.position.set(0,a*.24,0),b(new W(a*.3,a*.016,6,30),y,[0,-a*.12,0],[Math.PI/2,0,0]);break}case`blink`:b(new fa(a*.5,0),d);for(let e of[0,Math.PI/2])b(new W(a*.72,a*.035,6,30,Math.PI*1.1),m,[0,0,0],[Math.PI/2,0,e]);b(new ha(a*.2,16,12),y,[0,a*.3,0]),b(new ha(a*.1,12,10),_,[a*.44,a*.1,0]),b(new ha(a*.07,10,8),_,[-a*.5,a*.16,a*.12]);break;case`vortex`:b(new Pi(a*.42,a*.9,a*.5,36,1,!0),f,[0,0,0]);for(let[e,t]of[[.9,-.22],[.66,.02],[.42,.26]])b(new W(a*e,a*.055,8,40),m,[0,a*t,0],[Math.PI/2,0,0]),b(new W(a*e*.86,a*.02,6,36),y,[0,a*(t+.03),0],[Math.PI/2,0,0]);b(new ha(a*.24,18,14),_,[0,a*.4,0]);break;case`phoenix`:b(new ha(a*.54,28,20),d);for(let e of[1,-1])b(new Fi(a*.3,a*1.15,4),f,[e*a*.5,a*.22,-a*.2],[.3,0,e*-.7]).scale.set(1,1,.5),b(new Fi(a*.1,a*.5,4),m,[e*a*.82,a*.44,-a*.42],[.4,0,e*-.9]);b(new Pi(a*.13,a*.2,a*.36,10),h,[0,a*.3,-a*.42],[.5,0,0]),b(new ha(a*.17,16,12),_,[0,a*.52,0]),b(new W(a*.5,a*.018,6,32),y,[0,-a*.1,0],[Math.PI/2,0,0]);break;case`glue`:b(new ha(a*.72,34,24),d,[0,a*.02,0]).scale.set(1,.74,1),b(new W(a*.78,a*.045,8,44),m,[0,-a*.12,0],[Math.PI/2,0,0]);for(let[e,t]of[[.4,.34],[2.5,.42],[4.4,.3]])b(new ha(a*.17,18,14),f,[Math.sin(e)*a*.72,-a*(.16+t*.2),Math.cos(e)*a*.72]).scale.set(.8,1.5,.8),b(new ha(a*.06,12,10),y,[Math.sin(e)*a*.72,-a*(.3+t*.24),Math.cos(e)*a*.72]);b(new W(a*.4,a*.02,6,32),y,[0,a*.28,0],[Math.PI/2,0,0]),b(new ha(a*.08,12,10),_,[a*.3,a*.3,a*.24]);break;case`relay`:b(new Pi(a*.2,a*.2,a*1.5,20),d,[0,a*.12,0],[0,0,Math.PI/2]).scale.set(1,1,1);for(let e of[1,-1])b(new ha(a*.2,18,14),f,[e*a*.75,a*.12,0]),b(new W(a*.2,a*.035,8,24),m,[e*a*.6,a*.12,0],[0,Math.PI/2,0]),b(new ha(a*.075,12,10),_,[e*a*.98,a*.12,0]);for(let e of[1,-1])b(new W(a*.42,a*.04,8,28,Math.PI),h,[0,-a*.16,e*a*.3],[0,0,0]);b(new W(a*.3,a*.018,6,28),y,[0,a*.34,0],[Math.PI/2,.3,0]);break;case`quake`:b(new Pi(a*.86,a*.94,a*.26,12),d,[0,-a*.18,0]),b(new Pi(a*.68,a*.8,a*.22,12),d,[0,a*.06,0]),b(new Pi(a*.44,a*.58,a*.18,12),f,[0,a*.26,0]);for(let e of[0,Math.PI/2,Math.PI,-Math.PI/2])b(new Mi(a*.14,a*.42,a*.34),m,[Math.sin(e)*a*.78,a*.02,Math.cos(e)*a*.78],[0,e,0]);b(new W(a*.88,a*.05,8,40),m,[0,-a*.32,0],[Math.PI/2,0,0]),b(new W(a*.9,a*.016,6,44),_,[0,-a*.31,0],[Math.PI/2,0,0]),b(new W(a*.5,a*.018,6,28),y,[0,a*.35,0],[Math.PI/2,0,0]);break;case`aura`:b(new ha(a*.42,28,20),d,[0,-a*.08,0]),b(new W(a*.62,a*.055,10,48),d,[0,a*.36,0]),b(new W(a*.62,a*.02,6,48),y,[0,a*.36,0]);for(let e of[1,-1])b(new Mi(a*.07,a*.34,a*.07),m,[e*a*.34,a*.12,0],[0,0,e*.28]),b(new ha(a*.07,12,10),_,[e*a*.44,a*.02,0]);b(new ha(a*.16,18,14),y,[0,-a*.02,0]),b(new W(a*.3,a*.018,6,28),y,[0,-a*.26,0],[Math.PI/2,0,0]);break;case`nova`:b(new fa(a*.34,0),d);for(let e=0;e<8;e+=1){let t=e/8*Math.PI*2,n=e%2==0?.16:-.1;b(new Fi(a*.09,a*.66,4),e%2==0?m:y,[Math.sin(t)*a*.46,a*n,Math.cos(t)*a*.46],[Math.PI/2,0,-t])}b(new W(a*.36,a*.03,8,32),m,[0,0,0],[Math.PI/2,0,0]),b(new ha(a*.15,18,14),_,[0,a*.06,0])}return i}var Ru=.5,zu={balance:1.12,heavy:1.18,giant:1.3,spike:1.25},Bu={heavy:.9,giant:.78},Vu=(e,t)=>(zu[e]??1)*(Bu[t]??1),Hu=1.06;function Uu(e,t,n,r){return e!==`bouncer`||r>=3?n:Math.min(27,Math.max(n,t*Hu))}var Wu=.18,Gu=4.5,Ku=(e,t)=>e===`mini`?Math.min(Gu,Math.abs(t)*Wu):0,qu=.5,Ju=3.6,Yu=3.6;function Xu(e,t,n){let r=Math.hypot(t.x,t.z);if(r<1e-6)return null;let i=t.x/r,a=t.z/r,o=Math.abs(i)<1e-6?1/0:((i>0?n.x:-n.x)-e.x)/i,s=Math.abs(a)<1e-6?1/0:((a>0?n.z:-n.z)-e.z)/a,c=Math.min(o,s);return!Number.isFinite(c)||c<=0?null:{hit:{x:e.x+i*c,z:e.z+a*c},direction:o<=s?{x:-i,z:a}:{x:i,z:-a},distance:c}}var Zu=1.55,Qu=.6,$u=3.6,ed=10.5,td=.56,nd=.62,rd=.82,id=()=>({shieldSpent:!1,boosterUsed:!1,frozen:!1,bomberTriggered:!1,splitterTriggered:!1,pressed:!1});function ad(e,t){return e===`shield`&&!t.shieldSpent?Ru:1}function od(e,t){return e!==`shield`||t.shieldSpent?!1:(t.shieldSpent=!0,!0)}function sd(e,t,n,r,i){return e!==`booster`||t.boosterUsed||!n?!1:r>=.2&&i>=1.2}function cd(e){return{x:e.x*Zu,z:e.z*Zu}}var ld=e=>(e.frozen?Qu:1)*(e.pressed?Md:1);function ud(e,t,n){return e===`freeze`&&!t&&!n}function dd(e,t,n,r){return e===`bomber`&&!t.bomberTriggered&&n&&!r}function fd(e,t=$u){return e>=t?0:(1-Math.max(0,e)/t)*ed}function pd(e,t,n){return e===`ghost`&&t&&n}function md(e,t=1){let n=nd*(t>=0?1:-1),r=Math.cos(n),i=Math.sin(n);return{x:(e.x*r-e.z*i)*rd,z:(e.x*i+e.z*r)*rd}}function hd(e,t,n){return e===`splitter`&&!t.splitterTriggered&&n}var gd=1.15,_d=.28;function vd(e,t,n){return e!==`reverse`||t||!(n>1.4)?0:n*gd}var yd=.25,bd=7.5,xd=1.6;function Sd(e,t,n){return e!==`spike`||t?0:Math.max(xd,Math.min(bd,Math.abs(n)*yd))}var Cd=.66;function wd(e,t,n,r,i=1,a=18){if(Math.hypot(t.x,t.z)<1e-6||a<1)return[];let o=Math.atan2(t.x,t.z),s=e.x,c=e.z,l=[{x:s,z:c}],u=Math.max(.001,i/a),d=Math.sign(n||1)*Cd;for(let e=0;e<a;e++)e*u<1.15&&(o+=d*u),s+=Math.sin(o)*r*u,c+=Math.cos(o)*r*u,l.push({x:s,z:c});return l}var Td=1.4,Ed=[`shield`,`heavy`,`giant`];function Dd(e,t){return 1.2<=t||Ed.includes(e)}function Od(e,t,n){return e===`breaker`&&Dd(t,n)?Td:1}var kd=8.5;function Ad(e,t,n=6){let r=null;for(let i of t){let t=Math.hypot(i.x-e.x,i.z-e.z);t>n||(!r||t<r.distance)&&(r={id:i.id,distance:t})}return r}var jd=3.6,Md=.65,Nd=1.2;function Pd(e,t,n){return e===`gravity`&&t&&!n}function Fd(e,t=jd){return e>.001&&e<=t}var Id=.7;function Ld(e,t,n){return e!==`mirror`||t?0:Math.abs(n)*Id}var Rd=2.9,zd=1.4;function Bd(e,t,n,r){return e!==`blink`||t||!n?!1:r<=zd}var Vd=1.05,Hd=6.2;function Ud(e,t,n){return e===`vortex`&&t&&!n}function Wd(e,t=4){return e>=t||e<.05?0:(.35+e/t*.65)*Hd}function Gd(e,t){return e===`phoenix`&&!t}var Kd=.6,qd=1.1,Jd=.12;function Yd(e,t,n){return e!==`glue`||t?!1:n>=qd}function Xd(e,t,n=1){let r=Math.max(.001,e.mass+t.mass),i=(e.x*e.mass+t.x*t.mass)/r,a=(e.z*e.mass+t.z*t.mass)/r,o=Math.min(1,Math.max(0,n));return{x:e.x+(i-e.x)*o,z:e.z+(a-e.z)*o}}function Zd(e,t=14){return 1-Math.exp(-Math.max(0,e)*Math.max(0,t))}var Qd=1.3;function $d(e,t,n){return e!==`relay`||!t?!1:n>=1}function ef(e,t=Qd){let n=Math.hypot(e.x,e.z);if(n<1e-4)return{x:0,z:0};let r=Math.min(34,n*t);return{x:e.x/n*r,z:e.z/n*r}}var tf=3.5,nf=9.5;function rf(e,t,n){return e===`quake`&&t&&!n}function af(e,t=tf){return e>=t?0:(1-Math.max(0,e)/t)*nf}function of(e,t=3){return e>.001&&e<=t}function sf(e){return e>0?.7:1}function cf(e,t,n){return e===`nova`&&!t&&n>0}var lf=1200,uf={common:6,rare:10,epic:13,legendary:20},df=(e,t)=>{let n=typeof e==`number`?e:Number(e);return Number.isFinite(n)?Math.max(0,Math.floor(n)):t};function ff(){let e={},t={};for(let n of Du)t[n.id]=1,e[n.id]=2;return{gold:lf,tokens:6,cards:e,levels:t,unlocked:[...Mu],wins:0,losses:0}}function pf(e){let t=ff();if(!e||typeof e!=`object`)return t;let n=e,r={...t.cards},i={...t.levels};if(n.cards&&typeof n.cards==`object`)for(let e of Du)r[e.id]=df(n.cards[e.id],r[e.id]);if(n.levels&&typeof n.levels==`object`)for(let e of Du){let t=df(n.levels[e.id],i[e.id]);i[e.id]=Math.min(11,Math.max(1,t))}let a=Array.isArray(n.unlocked)?n.unlocked.map(Nu).filter(Pu):[],o=Du.filter(e=>Mu.includes(e.id)||a.includes(e.id)).map(e=>e.id);return{gold:df(n.gold,t.gold),tokens:df(n.tokens,t.tokens),cards:r,levels:i,unlocked:o,wins:df(n.wins,0),losses:df(n.losses,0)}}var mf=e=>Du.reduce((t,n)=>t+(e.cards[n.id]??0),0),hf=(e,t)=>e.levels[t]??1,gf=(e,t)=>e.cards[t]??0,_f=(e,t)=>Pu(t)&&e.unlocked.includes(t),vf=e=>Du.filter(t=>_f(e,t.id)).map(e=>e.id),yf=e=>Du.filter(t=>!_f(e,t.id)).map(e=>e.id),bf=e=>uf[Au(e).rarity];function xf(e,t){let n=Math.floor(t);if(!Number.isFinite(n)||n<=0)return{ok:!1,wallet:e,goldSpent:0,reason:`환전할 토큰 수를 선택하세요`};let r=n*100;return e.gold<r?{ok:!1,wallet:e,goldSpent:0,reason:`골드가 부족합니다`}:{ok:!0,wallet:{...e,gold:e.gold-r,tokens:e.tokens+n},goldSpent:r}}function Sf(e,t,n=1){if(e===`lose`)return{gold:0,tokens:0,cards:0};let r=1+Math.max(0,Math.floor(n)-1)*.25;return{gold:Math.round(Math.min(10,Math.max(0,Math.floor(t)))*10*r),tokens:0,cards:0}}var Cf=(e,t)=>e[Math.min(e.length-1,Math.floor(t()*e.length))];function wf(e,t,n=Math.random,r={}){let i=Math.max(0,Math.floor(t));if(!i)return{cards:[],wallet:e};let a=Du.filter(e=>e.rarity!==`common`).map(e=>e.id),o=Du.filter(e=>e.rarity===`epic`).map(e=>e.id),s=r.special?o:r.premium?a:Du.map(e=>e.id),c=s.length?s:Du.map(e=>e.id),l=[],u={...e.cards};for(let e=0;e<i;e++){let e=Cf(c,n);l.push(e),u[e]=(u[e]??0)+1}return{cards:l,wallet:{...e,cards:u}}}function Tf(e,t,n=Math.random){let r=wf(e,t.cards,n);return{drawn:r.cards,wallet:{...r.wallet,gold:r.wallet.gold+t.gold,tokens:r.wallet.tokens+t.tokens}}}function Ef(e,t){if(!Pu(t))return{ok:!1,wallet:e,reason:`알 수 없는 스톤입니다`};if(_f(e,t))return{ok:!1,wallet:e,reason:`이미 잠금 해제된 스톤입니다`};let n=bf(t);return e.tokens<n?{ok:!1,wallet:e,reason:`토큰 ${n}개가 필요합니다`}:{ok:!0,wallet:{...e,tokens:e.tokens-n,unlocked:[...e.unlocked,t]}}}var Df=[{id:`card-pack`,name:`스톤 카드 팩`,description:`무작위 스톤 카드 3장`,price:4,icon:`pack`,cards:3},{id:`premium-pack`,name:`프리미엄 카드 팩`,description:`희귀·영웅 스톤 카드 5장`,price:12,icon:`pack`,cards:5,premium:!0},{id:`treasure`,name:`보물상자`,description:`골드 300 + 스톤 카드 4장`,price:9,icon:`chest`,gold:300,cards:4},{id:`special-card`,name:`스페셜 스톤 카드`,description:`영웅 등급 스톤 카드 1장 확정`,price:8,icon:`stone`,cards:1,special:!0},{id:`box-3`,name:`3성 보상 상자`,description:`골드·토큰·카드가 든 보상 상자`,price:8,icon:`chest`,boxStars:3},{id:`box-5`,name:`5성 보상 상자`,description:`최고 등급 · 새 스톤 해금 확률이 가장 높습니다`,price:16,icon:`chest`,boxStars:5},{id:`unlock-stone`,name:`랜덤 스톤 해금`,description:`잠긴 스톤 1종을 무작위로 해금 · 확정 구매보다 훨씬 저렴`,price:4,icon:`stone`,unlockRandom:!0}];function Of(e){return Df.find(t=>t.id===e)}function kf(e,t,n=Math.random){let r=Of(t);if(!r)return{ok:!1,wallet:e,drawn:[],gold:0,reason:`알 수 없는 상품입니다`};if(e.tokens<r.price)return{ok:!1,wallet:e,drawn:[],gold:0,reason:`토큰이 부족합니다`};let i=yf(e).filter(e=>e!==`balance`);if(r.unlockRandom&&!i.length)return{ok:!1,wallet:e,drawn:[],gold:0,reason:`잠금 해제할 스톤이 없습니다`};let a=wf({...e,tokens:e.tokens-r.price},r.cards??0,n,{premium:r.premium,special:r.special});if(r.unlockRandom){let e=Cf(i,n);return{ok:!0,drawn:a.cards,gold:0,wallet:{...a.wallet,unlocked:[...a.wallet.unlocked,e]},unlockedStone:e}}return{ok:!0,drawn:a.cards,gold:r.gold??0,boxStars:r.boxStars,wallet:{...a.wallet,gold:a.wallet.gold+(r.gold??0)}}}function Af(e,t){return e.speed*wu(t)}var jf=e=>Math.min(11,4+Math.max(1,Math.floor(e))),Mf={common:[2,4,8,14,22,34,52,80,115,160],rare:[4,7,12,20,32,48,70,100,138,175],epic:[6,10,16,26,40,58,82,115,152,190],legendary:[8,12,18,28,42,60,85,115,150,200]},Nf={common:[200,450,900,1500,2500,4400,7e3,1e4,15e3,22500],rare:[260,580,1150,2e3,3300,5800,9e3,13200,2e4,3e4],epic:[340,760,1500,2600,4400,7600,11900,17400,26e3,39e3],legendary:[450,1e3,2100,3500,5900,10300,16e3,23400,35e3,52500]};Object.fromEntries(Mf.common.map((e,t)=>[t+1,{cards:e,gold:Nf.common[t]}]));function Pf(e,t=`common`){let n=Math.max(1,Math.floor(e))-1,r=Mf[t]?.[n],i=Nf[t]?.[n];return r===void 0||i===void 0?null:{cards:r,gold:i}}function Ff(e,t,n){let r=hf(e,t);if(!Pu(t))return{ok:!1,wallet:e,reason:`알 수 없는 스톤입니다`,level:r};if(!_f(e,t))return{ok:!1,wallet:e,reason:`잠긴 스톤입니다`,level:r};if(r>=11)return{ok:!1,wallet:e,reason:`Lv.11 최고 레벨입니다`,level:r};if(r>=jf(n))return{ok:!1,wallet:e,reason:`필드 ${Math.min(7,Math.max(1,Math.floor(n))+1)} 도달 시 Lv.${r+1} 해금`,level:r};let i=Pf(r,Au(t).rarity);if(!i)return{ok:!1,wallet:e,reason:`업그레이드할 수 없습니다`,level:r};let a=gf(e,t);if(a<i.cards)return{ok:!1,wallet:e,reason:`카드 ${i.cards-a}장이 더 필요합니다`,level:r};if(e.gold<i.gold)return{ok:!1,wallet:e,reason:`골드 ${i.gold-e.gold}이 더 필요합니다`,level:r};let o={...e.cards};return o[t]=a-i.cards,{ok:!0,level:r+1,wallet:{...e,gold:e.gold-i.gold,cards:o,levels:{...e.levels,[t]:r+1}}}}function If(e,t,n){let r=Au(t),i=_f(e,t),a=Math.max(1,hf(e,t)),o=gf(e,t);if(!i)return{unlocked:!1,level:a,maxed:!1,capped:!1,cards:o,cardsNeeded:null,goldNeeded:null,enoughCards:!1,enoughGold:!1,canUpgrade:!1,gauge:`locked`,progress:0};let s=Pf(a,r.rarity),c=a>=11||s===null,l=c?null:s,u=!c&&a>=jf(n),d=l?l.cards:null,f=l?l.gold:null,p=l!==null&&o>=l.cards,m=l!==null&&e.gold>=l.gold;return{unlocked:!0,level:a,maxed:c,capped:u,cards:o,cardsNeeded:d,goldNeeded:f,enoughCards:p,enoughGold:m,canUpgrade:!c&&!u&&p&&m,gauge:c?`max`:u?`capped`:p?m?`ready`:`almost`:`short`,progress:c?1:l?Math.min(1,o/l.cards):0}}function Lf(e,t=1){let n=Math.min(11,Math.max(1,Math.round(t))),r=n<11?n+1:null,i=Tu(e,n),a=Math.round(e.speed*wu(n)*100),o=Eu(e,n),s=r?Math.round(e.speed*wu(r)*100)-a:0,c=r?Tu(e,r)-i:0,l=r?Eu(e,r)-o:0;return[{label:`무게`,value:i.toFixed(2),next:c>0?`+${c.toFixed(2)}`:``},{label:`속도`,value:`${a}%`,next:s>0?`+${s}%`:``},{label:`탄성`,value:o.toFixed(2),next:l>0?`+${l.toFixed(2)}`:``},{label:`마찰`,value:e.friction.toFixed(3),next:``}]}var K={width:21.8,depth:32.6,top:-.06},Rf={x:9.6,z:14.6},q={x:8.88,zNear:4.92,zFar:14.05},zf=(e,t,n)=>e>=-q.x+n&&e<=q.x-n&&t>=q.zNear+n&&t<=q.zFar-n,Bf=(e,t,n)=>({x:Math.min(q.x-n,Math.max(-q.x+n,e)),z:Math.min(q.zFar-n,Math.max(q.zNear+n,t))}),Vf={x:q.x,zNear:-q.zNear,zFar:-q.zFar},Hf=1.16,Uf=(e,t,n)=>({x:Math.min(Vf.x-n,Math.max(-Vf.x+n,e)),z:Math.min(Vf.zNear-n,Math.max(Vf.zFar+n,t))}),Wf=(e,t)=>({x:t=>(t/K.width+.5)*e,z:e=>(e/K.depth+.5)*t});function Gf(e,t,n,r){let i=Wf(e,t);return{left:i.x(-q.x),top:i.z(n),width:i.x(q.x)-i.x(-q.x),height:i.z(r)-i.z(n)}}var Kf=(e,t)=>e.filter(e=>e===t).length,qf=(e,t)=>e.length<10&&Kf(e,t)<2,Jf=1e3,Yf=e=>Number.isFinite(e)?Math.max(0,Math.floor(e)):0,Xf=e=>Math.floor(Yf(e)/500)+1,Zf=e=>Math.floor(Yf(e)/500)*500,Qf=e=>[(Math.max(1,Math.floor(e))-1)*500,Math.max(1,Math.floor(e))*500-1];function $f(e){let t=Yf(e);return t<Jf?1:2+Math.floor((t-Jf)/500)}function ep(e){let t=Math.max(1,Math.floor(e));if(t===1)return[0,999];let n=Jf+(t-2)*500;return[n,n+500-1]}function tp(e){let t=Math.max(0,Math.floor(e)-1);return{gold:1+t*.25,tokens:Math.floor(t/2)}}function np(e){let t=tp(e);if(e<=1)return`기본 보상`;let n=`골드 +${Math.round((t.gold-1)*100)}%`;return t.tokens>0?`${n} · 토큰 +${t.tokens}`:n}function rp(e,t,n){return e===`win`?30+Math.max(0,Math.floor(t)):-(30+Math.max(0,Math.floor(n)))}function ip(e,t){let n=Number.isFinite(e)?e:t,r=Number.isFinite(t)?t:n;return r<n?`drop`:r>n?`rise`:`same`}function ap(e,t){let n=Yf(e),r=Zf(n),i=n+Math.trunc(t),a=Math.max(r,Math.max(0,i));return{score:a,applied:a-n,floored:i<r,before:n}}var op=e=>e>0&&e%500==0,sp=e=>Math.floor(Yf(e)/50)*50;function cp(e,t){let n=new Set(t.map(e=>Number(e)).filter(e=>Number.isFinite(e))),r=sp(e),i=[];for(let e=50;e<=r;e+=50)n.has(e)||i.push(e);return i}function lp(e){let t=Zf(e),n=[];for(let e=50;e<t;e+=50)n.push(e);return n}var up={1:.65,2:.52,3:.38,4:.25,5:0},dp=e=>Math.min(5,Math.max(1,Math.round(Number.isFinite(e)?e:1)));function fp(e,t=Math.random){let n=dp(e),r=up[n]??0;if(n>=5||r<=0)return{stars:n,upgraded:!1,chance:0};let i=t()<r;return{stars:i?n+1:n,upgraded:i,chance:r}}function pp(e,t=Math.random){let n=dp(e);for(let e=0;e<5;e++)n=fp(n,t).stars;return n}var mp=e=>op(e)?5:1,hp=e=>dp(e),gp=[``,`1성`,`2성`,`3성`,`4성`,`5성`],_p=`1.7.0`,vp=(e,t=_p)=>e!==t,yp={1:[{kind:`gold`,chance:.7,amount:150},{kind:`cards`,chance:.3,amount:3}],2:[{kind:`gold`,chance:.45,amount:350},{kind:`tokens`,chance:.25,amount:2},{kind:`cards`,chance:.25,amount:6},{kind:`unlock`,chance:.05,amount:1}],3:[{kind:`gold`,chance:.35,amount:800},{kind:`tokens`,chance:.25,amount:5},{kind:`cards`,chance:.25,amount:12},{kind:`unlock`,chance:.15,amount:1}],4:[{kind:`gold`,chance:.32,amount:1500},{kind:`tokens`,chance:.28,amount:10},{kind:`cards`,chance:.3,amount:25},{kind:`unlock`,chance:.1,amount:1}],5:[{kind:`gold`,chance:.22,amount:3e3},{kind:`tokens`,chance:.26,amount:25},{kind:`cards`,chance:.3,amount:60},{kind:`unlock`,chance:.22,amount:1}]},bp={gold:.25,tokens:.2,cards:.2,unlock:.05},xp=.95;function Sp(e,t,n){let r=Math.max(0,Math.floor(n)-1),i=t*(1+r*bp[e]);return e===`gold`?Math.round(i):Math.max(t+r,Math.round(i))}function Cp(e,t){let n=yp[Math.min(5,Math.max(1,Math.round(e)))].map(e=>({...e})),r=n.find(e=>e.kind===`unlock`);if(!r)return n;let i=Math.max(0,Math.floor(t)-1),a=Math.min(xp,r.chance+i*bp.unlock),o=a-r.chance;r.chance=a;for(let e of n){if(o<=0)break;if(e.kind===`unlock`)continue;let t=Math.min(e.chance,o);e.chance-=t,o-=t}return n}function wp(e,t=1,n=Math.random){let r=Cp(e,t).filter(e=>e.chance>0),i=n();for(let e of r){if(i<e.chance)return e;i-=e.chance}return r[r.length-1]}function Tp(e,t=Math.random){let n=Math.max(0,Math.floor(e));if(!n)return[];let r=Du.map(e=>e.id),i=Math.min(n,r.length,t()<.5?2:3),a=[...r],o=[];for(;o.length<i&&a.length;){let e=Math.min(a.length-1,Math.floor(t()*a.length));o.push(a[e]),a.splice(e,1)}o.length||o.push(r[0]);let s=[];for(let e=0;e<n;e++)s.push(o[e%o.length]);return s}function Ep(e,t,n,r=Math.random){let i=Math.min(5,Math.max(1,Math.round(e))),a=wp(i,t,r),o=Du.filter(e=>!n.unlocked.includes(e.id)).map(e=>e.id);if(a.kind===`unlock`&&o.length)return{stars:i,gold:0,tokens:0,cards:0,cardIds:[],unlockedStone:o[Math.min(o.length-1,Math.floor(r()*o.length))]};if(a.kind===`unlock`&&(a=r()<.5?{kind:`tokens`,chance:1,amount:yp[i].find(e=>e.kind===`tokens`)?.amount??2}:{kind:`cards`,chance:1,amount:yp[i].find(e=>e.kind===`cards`)?.amount??3}),a.kind===`tokens`)return{stars:i,gold:0,tokens:Sp(`tokens`,a.amount,t),cards:0,cardIds:[]};if(a.kind===`cards`){let e=Sp(`cards`,a.amount,t);return{stars:i,gold:0,tokens:0,cards:e,cardIds:Tp(e,r)}}return{stars:i,gold:Sp(`gold`,a.amount,t),tokens:0,cards:0,cardIds:[]}}function Dp(e,t){let n={...e.cards};for(let e of t.cardIds)n[e]=(n[e]??0)+1;let r=t.unlockedStone&&!e.unlocked.includes(t.unlockedStone)?[...e.unlocked,Nu(t.unlockedStone)]:e.unlocked;return{...e,gold:e.gold+t.gold,tokens:e.tokens+t.tokens,cards:n,unlocked:r}}var Op=[[`balance`,`speed`,`heavy`,`bouncer`,`sniper`],[`speed`,`heavy`,`bouncer`,`sniper`,`balance`]];function kp(e=Mu){let t=t=>e.includes(t)||Mu.includes(t),n=[];return Op.forEach((e,r)=>{let i=r===0?7.4:11.5;e.forEach((e,r)=>{if(n.length>=10||!t(e)||!Pu(e))return;let a=-6.4+r*3.2,o=Du.find(t=>t.id===e)?.size??.86,s=Bf(a,i,o);n.push({kind:e,x:Math.round(s.x*100)/100,z:Math.round(s.z*100)/100})})}),n}function Ap(e,t=Math.random){let n=e.filter(Pu),r=n.length?n:Mu,i=[],a=0;for(;i.length<10&&a<600;){a+=1;let e=r[Math.min(r.length-1,Math.floor(t()*r.length))];Kf(i,e)>=2||i.push(e)}let o=0;for(;i.length<10&&r.length>0;){let e=r[o%r.length];if(o+=1,Kf(i,e)<2)i.push(e);else if(i.length>=r.length*2)break}for(;i.length<10&&i.length>0;)i.push(i[0]);return i}var jp=.1,Mp=e=>Du.find(t=>t.id===e)?.size??.86,Np=e=>Mp(e)*Hf+jp;function Pp(e,t=Math.random){let n=[],r=e=>({minX:-Vf.x+e,maxX:Vf.x-e,minZ:Vf.zFar+e,maxZ:Vf.zNear-e});for(let i of e){let e=Mp(i),a=r(Np(i)),o=(t,r,i)=>n.every(n=>Math.hypot(t-n.x,r-n.z)>=e+n.r+i),s=null;for(let e=0;e<60&&!s;e++){let n=e<38?.5:e<52?.14:0,r=a.minX+t()*Math.max(0,a.maxX-a.minX),i=a.minZ+t()*Math.max(0,a.maxZ-a.minZ);o(r,i,n)&&(s={x:r,z:i})}if(!s)for(let e=0;e<4&&!s;e++)for(let t=0;t<5&&!s;t++){let n=a.minX+t/4*(a.maxX-a.minX),r=a.minZ+e/3*(a.maxZ-a.minZ);o(n,r,0)&&(s={x:n,z:r})}let c=s??{x:a.minX+t()*Math.max(0,a.maxX-a.minX),z:a.minZ+t()*Math.max(0,a.maxZ-a.minZ)},l=Uf(c.x,c.z,Np(i));n.push({x:l.x,z:l.z,r:e})}return n.map(e=>({x:e.x,z:e.z}))}var Fp={2:[`shield`,`mini`,`magnet`,`reverse`,`spike`],3:[`booster`,`shockwave`,`curve`,`breaker`,`chain`],4:[`giant`,`freeze`,`bomber`,`gravity`,`mirror`],5:[`ghost`,`splitter`,`blink`],6:[`vortex`,`phoenix`],7:[`glue`,`relay`,`quake`,`aura`,`nova`]};function Ip(e){let t=Math.max(1,Math.floor(e));if(t<=1)return[...Mu];let n=[];for(let[e,r]of Object.entries(Fp))t>=Number(e)&&n.push(...r);return Du.map(e=>e.id).filter(e=>Mu.includes(e)||n.includes(e))}function Lp(e){let t=Math.min(12,Xf(e)),n=t-1;return{level:t,aimError:Math.max(.42,2.4-n*.24),powerMin:Math.min(.8,.5+n*.03),powerMax:Math.min(.98,.72+n*.03),smart:Math.min(.92,.12+n*.1),stoneLevel:1+Math.min(3,Math.floor(n/2)),pool:Ip(t)}}var Rp=.988,zp=2.4,Bp=3.2,Vp=.1;function Hp(e,t,n){let r=Number.isFinite(e)?Math.max(0,e):0,i=Number.isFinite(t)?Math.min(1,Math.max(.5,t)):.99,a=Math.max(0,n)*60,o=r*(i*Rp)**+a-zp*Math.max(0,n);return o<.06?0:o}var Up=e=>Number.isFinite(e)&&e<=.06,Wp=e=>e.every(e=>e<=Vp),Gp=e=>e>=Bp,Kp=(e,t)=>e&&t>=.24,qp=.38,Jp=.22,Yp=.045;function Xp(e,t=1){let n=Number.isFinite(e)?Math.abs(e):0,r=Number.isFinite(t)?Math.min(2,Math.max(.5,t)):1,i=n*.013*(1.5-r*.32);return Math.min(Jp,Math.max(Yp,i))}function Zp(e,t){let n=(Number.isFinite(e)?Math.max(0,e):0)*Math.exp(-9.5*Math.max(0,t))*Math.cos(24*Math.max(0,t));return{x:1+n*.55,y:1-n*.45,z:1+n*.55}}var Qp=e=>e>=qp,$p=[`play`,`win`,`knockout`,`ability`,`upgrade`,`box`],em=324e5,tm=864e5;function nm(e=Date.now()){let t=e instanceof Date?e.getTime():e;return new Date((Number.isFinite(t)?t:Date.now())+em).toISOString().slice(0,10)}function rm(e=Date.now()){let t=(Number.isFinite(e)?e:Date.now())+em,n=(Math.floor(t/tm)+1)*tm;return Math.max(0,n-t)}var im={play:[2,4],win:[1,3],knockout:[6,15],ability:[3,9],upgrade:[1,3],box:[1,3]},am={play:e=>`경기 ${e}판 플레이`,win:e=>`경기 ${e}판 승리`,knockout:e=>`상대 스톤 ${e}개 떨어뜨리기`,ability:e=>`스톤 능력 ${e}회 발동`,upgrade:e=>`스톤 업그레이드 ${e}회`,box:e=>`보상 상자 ${e}회 열기`},om={play:`승패와 상관없이 경기를 끝내면 1판으로 셉니다`,win:`아레나에서 상대 스톤을 모두 밀어내면 승리입니다`,knockout:`경기 중 상대 스톤을 아레나 밖으로 떨어뜨리면 1개로 셉니다`,ability:`경기 중 내 스톤의 능력이 발동할 때마다 1회로 셉니다`,upgrade:`스톤 상세 팝업에서 스톤을 업그레이드하면 1회로 셉니다`,box:`보상 상자를 열면 1회로 셉니다 · 모두 열기는 상자 수만큼 셉니다`};function sm(e,t){let n=Math.max(1,Math.floor(t)),r={play:120,win:180,knockout:90,ability:100,upgrade:240,box:150}[e],i={play:70,win:110,knockout:35,ability:45,upgrade:140,box:90}[e],a=Math.round((r+i*n)/10)*10,o=e===`win`||e===`upgrade`;return{gold:a,tokens:n>={play:3,win:2,knockout:10,ability:6,upgrade:1,box:2}[e]?o&&e===`win`&&n>=3?2:1:0}}function cm(e){let t=2166136261;for(let n=0;n<e.length;n+=1)t^=e.charCodeAt(n),t=Math.imul(t,16777619);return t>>>0}function lm(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}var um=(e,t,n)=>t+Math.floor(e()*(n-t+1));function dm(e){let t=lm(cm(`stone-arena-daily:${e}`)),n=[...$p];for(let e=n.length-1;e>0;--e){let r=Math.floor(t()*(e+1));[n[e],n[r]]=[n[r],n[e]]}return n.slice(0,5).map(e=>{let[n,r]=im[e],i=um(t,n,r);return{kind:e,title:am[e](i),detail:om[e],target:i,reward:sm(e,i)}})}function fm(e){let t=dm(e),n={};for(let e of t)n[e.kind]=0;return{date:e,quests:t,progress:n,claimed:[]}}var pm=(e,t)=>{let n=typeof t==`number`?t:Number(t);return Number.isFinite(n)?Math.min(e.target,Math.max(0,Math.floor(n))):0};function mm(e,t){let n=fm(e);if(!t||t.date!==e)return n;for(let e of n.quests)n.progress[e.kind]=pm(e,t.progress?.[e.kind]);let r=new Set(n.quests.map(e=>e.kind));return n.claimed=[...new Set((t.claimed??[]).filter(e=>r.has(e)))],n}function hm(e){let t={};for(let n of e.quests)t[n.kind]=pm(n,e.progress[n.kind]);let n=new Set(e.quests.map(e=>e.kind));return{date:e.date,progress:t,claimed:[...new Set(e.claimed.filter(e=>n.has(e)))]}}function gm(e,t){return pm(t,e.progress[t.kind])}function _m(e,t){return gm(e,t)>=t.target}function vm(e,t){return e.claimed.includes(t.kind)}function ym(e,t,n=1){let r=e.quests.find(e=>e.kind===t);if(!r)return e;let i=Math.max(0,Math.floor(n));if(!i)return e;let a=pm(r,e.progress[t]),o=pm(r,a+i);return o===a?e:{...e,progress:{...e.progress,[t]:o}}}function bm(e,t){let n=e.quests.find(e=>e.kind===t);return n?e.claimed.includes(t)?{ok:!1,board:e,reason:`이미 받은 보상입니다`}:_m(e,n)?{ok:!0,board:{...e,claimed:[...e.claimed,t]},reward:n.reward}:{ok:!1,board:e,reason:`아직 목표를 달성하지 못했습니다`}:{ok:!1,board:e,reason:`오늘의 퀘스트가 아닙니다`}}function xm(e){return e.quests.filter(t=>_m(e,t)&&!e.claimed.includes(t.kind))}function Sm(e){return e.quests.filter(t=>e.claimed.includes(t.kind)).length}function Cm(e){let t=e&&typeof e==`object`?e:{},n=typeof t.date==`string`&&/^\d{4}-\d{2}-\d{2}$/.test(t.date)?t.date:``,r={};if(t.progress&&typeof t.progress==`object`)for(let e of $p){let n=Number(t.progress[e]);Number.isFinite(n)&&n>0&&(r[e]=Math.floor(n))}return{date:n,progress:r,claimed:Array.isArray(t.claimed)?[...new Set(t.claimed.filter(e=>typeof e==`string`&&$p.includes(e)))]:[]}}function wm(e,t){let n=e??{date:``,progress:{},claimed:[]},r=t??{date:``,progress:{},claimed:[]};if(n.date!==r.date)return{board:n.date>r.date?n:r};if(!n.date)return{board:{date:``,progress:{},claimed:[]}};let i={};for(let e of $p){let t=Math.max(n.progress?.[e]??0,r.progress?.[e]??0);t>0&&(i[e]=t)}let a=[...new Set([...n.claimed??[],...r.claimed??[]])];return{board:{date:n.date,progress:i,claimed:a}}}var Tm=[`blue`,`gold`,`purple`,`emerald`,`rose`],Em={blue:`블루`,gold:`골드`,purple:`퍼플`,emerald:`에메랄드`,rose:`로즈`},Dm=()=>({nickname:``,avatarStoneId:`balance`,themeColor:`blue`,tagline:``,updatedAt:0}),Om=864e5,km=(e,t=0)=>{let n=typeof e==`number`?e:Number(e);return Number.isFinite(n)?Math.max(0,Math.floor(n)):t},Am=e=>typeof e==`string`&&/^\d{4}-\d{2}-\d{2}$/.test(e)?e:``;function jm(e){if(!Array.isArray(e))return[];let t=[];for(let n of e){if(!n||typeof n!=`object`)continue;let e=n;if(typeof e.kind!=`string`)continue;let r=Nu(e.kind);if(!Pu(r)||t.filter(e=>e.kind===r).length>=2)continue;if(t.length>=10)break;let i=typeof e.x==`number`&&Number.isFinite(e.x)?e.x:0,a=typeof e.z==`number`&&Number.isFinite(e.z)?e.z:10;t.push({kind:r,x:i,z:a})}return t}var Mm=e=>Array.isArray(e)?[...new Set(e.map(Number).filter(e=>Number.isFinite(e)&&e>0).map(e=>Math.floor(e)))].sort((e,t)=>e-t):[],Nm=e=>Array.isArray(e)?e.map(Number).filter(e=>Number.isFinite(e)).map(dp).slice(0,60):[];function Pm(e,t){return typeof e==`string`?e.replace(/[\u0000-\u001F\u007F]/g,` `).replace(/[<>]/g,``).replace(/\s+/g,` `).trim().slice(0,t):``}function Fm(e){let t=e??{},n=Tm.includes(t.themeColor)?t.themeColor:`blue`,r=Number(t.updatedAt);return{nickname:Pm(t.nickname,16),avatarStoneId:Nu(t.avatarStoneId),themeColor:n,tagline:Pm(t.tagline,24),updatedAt:Number.isFinite(r)&&r>0?Math.min(r,Date.now()+Om):0}}function Im(e,t){return t.updatedAt>e.updatedAt?t:e}function Lm(e){let t=e;if(typeof e==`string`){if(!e.trim())return null;try{t=JSON.parse(e)}catch{return null}}if(!t||typeof t!=`object`||Array.isArray(t))return null;let n=t,r=n.progress??{},i=n.daily??{},a=Cm({date:i.questDate,progress:i.questProgress,claimed:i.questClaims}),o=n.settings??{},s=n.tutorial??{},c=Number(n.savedAt);return{version:1,savedAt:Number.isFinite(c)&&c>0?Math.min(c,Date.now()+Om):0,wallet:pf(n.wallet),progress:{score:km(r.score),claimed:Mm(r.claimed)},formation:jm(n.formation),shopBoxes:Nm(n.shopBoxes),daily:{claimed:Am(i.claimed),played:Am(i.played),questDate:a.date,questProgress:a.progress,questClaims:a.claimed},settings:{theme:o.theme===`dark`?`dark`:`light`,sfx:o.sfx!==!1},tutorial:{done:s.done===!0},profile:Fm(n.profile),updateDrop:{claimed:typeof n.updateDrop?.claimed==`string`?String(n.updateDrop.claimed).slice(0,24):``}}}function Rm(e,t){return e.progress.score===t.progress.score?e.savedAt===t.savedAt?zm(e.wallet)>=zm(t.wallet)?e:t:e.savedAt>t.savedAt?e:t:e.progress.score>t.progress.score?e:t}var zm=e=>e.gold+e.tokens*100+Object.values(e.cards).reduce((e,t)=>e+t*50,0);function Bm(e,t){let n=Rm(e,t),r=n===e?t:e,i=[],a={gold:Math.max(e.wallet.gold,t.wallet.gold),tokens:Math.max(e.wallet.tokens,t.wallet.tokens),cards:{...n.wallet.cards},levels:{...n.wallet.levels},unlocked:[...new Set([...e.wallet.unlocked,...t.wallet.unlocked,...n.wallet.unlocked])],wins:Math.max(e.wallet.wins,t.wallet.wins),losses:Math.max(e.wallet.losses,t.wallet.losses)};for(let n of new Set([...Object.keys(e.wallet.cards),...Object.keys(t.wallet.cards),...Object.keys(a.cards)]))a.cards[n]=Math.max(e.wallet.cards[n]??0,t.wallet.cards[n]??0,a.cards[n]??0);for(let n of new Set([...Object.keys(e.wallet.levels),...Object.keys(t.wallet.levels),...Object.keys(a.levels)])){let r=Math.max(e.wallet.levels[n]??1,t.wallet.levels[n]??1,a.levels[n]??1);a.levels[n]=Math.min(99,Math.max(1,r))}a.gold>n.wallet.gold&&i.push(`골드 ${n.wallet.gold.toLocaleString(`ko-KR`)} → ${a.gold.toLocaleString(`ko-KR`)}`),a.tokens>n.wallet.tokens&&i.push(`토큰 ${n.wallet.tokens} → ${a.tokens}`);let o=[...new Set([...e.progress.claimed,...t.progress.claimed])].sort((e,t)=>e-t);o.length>n.progress.claimed.length&&i.push(`이미 받은 보상 ${o.length-n.progress.claimed.length}개를 다시 지급하지 않도록 합쳤습니다`);let s=e=>e.reduce((e,t)=>e.set(t,(e.get(t)??0)+1),new Map),c=s(e.shopBoxes),l=s(t.shopBoxes),u=[];for(let e of new Set([...c.keys(),...l.keys()])){let t=Math.max(c.get(e)??0,l.get(e)??0);for(let n=0;n<t;n+=1)u.push(e)}u.sort((e,t)=>e-t);let d=n.formation.length?n.formation:r.formation;n.progress.score!==r.progress.score&&i.push(`${n===e?`이 기기`:`클라우드`} 기록이 더 앞서(필드 스코어 ${Math.max(e.progress.score,t.progress.score).toLocaleString(`ko-KR`)}) 그쪽 진행을 따릅니다`);let f=Cm({date:e.daily.questDate,progress:e.daily.questProgress,claimed:e.daily.questClaims}),p=Cm({date:t.daily.questDate,progress:t.daily.questProgress,claimed:t.daily.questClaims}),m=wm(f,p).board;return m.claimed.length>Math.max(f.claimed.length,p.claimed.length)&&i.push(`오늘의 일일 퀘스트 보상 ${m.claimed.length}개를 다시 받지 않도록 합쳤습니다`),{save:{version:1,savedAt:Math.max(e.savedAt,t.savedAt),wallet:a,progress:{score:Math.max(e.progress.score,t.progress.score),claimed:o},formation:d,shopBoxes:u,daily:{claimed:e.daily.claimed>t.daily.claimed?e.daily.claimed:t.daily.claimed,played:e.daily.played>t.daily.played?e.daily.played:t.daily.played,questDate:m.date,questProgress:m.progress,questClaims:m.claimed},settings:n.settings,tutorial:{done:e.tutorial.done||t.tutorial.done},profile:Im(n.profile,r.profile),updateDrop:{claimed:e.updateDrop?.claimed&&e.updateDrop.claimed>(t.updateDrop?.claimed??``)?e.updateDrop.claimed:t.updateDrop?.claimed??``}},strategy:`merge`,notes:i}}function Vm(e,t,n){return t?n?{save:{...t,tutorial:{done:t.tutorial.done||e.tutorial.done},profile:Im(t.profile,e.profile),updateDrop:{claimed:e.updateDrop?.claimed&&e.updateDrop.claimed>(t.updateDrop?.claimed??``)?e.updateDrop.claimed:t.updateDrop?.claimed??``}},strategy:`adopt-cloud`,notes:[`클라우드 저장본을 이 기기로 불러왔습니다`]}:Bm(e,t):{save:e,strategy:`seed-cloud`,notes:[]}}var Hm=`https://dgqagaiaykmrmmyxqtol.supabase.co`,Um=`sb_publishable_RJ0U_IQwByuK-3Sqa9j0uQ_l_7AmZEY`,Wm=`stonearena:v1`,Gm=`https://helpaboutflux-cpu.github.io`,Km=`${Gm}/cream-ai-hub-android/lk-oauth-bridge.html`,qm=`${Gm}/cream-ai-hub-android/auth.html`,Jm=`stone-arena.html`,Ym=`lemon_cloud_session`,Xm=`stonearena-lk-return`,Zm=6e5,Qm=6e5,$m=`stonearena-lk-session-v1`,eh=9e4;function th(){try{let e=new URL(window.location.href);return e.hostname===new URL(`https://helpaboutflux-cpu.github.io`).hostname&&e.pathname.includes(`/cream-ai-hub-android/`)}catch{return!1}}function nh(){return`${qm}?${new URLSearchParams({next:`${Jm}?lk=return`}).toString()}`}function rh(e){let t=e?.user_metadata??{};return[t.full_name,t.name,t.display_name,t.nickname].map(e=>typeof e==`string`?e.trim():``).find(Boolean)||String(e?.email??``).split(`@`)[0]||`LK 사용자`}function ih(e){if(!e||typeof e!=`object`)return null;let t=e,n=String(t.access_token??``);if(!n)return null;let r=t.user??{};return{accessToken:n,refreshToken:String(t.refresh_token??``),expiresAt:Number(t.expires_at)||0,userId:String(r.id??``),email:String(r.email??``),name:rh(r),lastSync:0,signedAt:Date.now(),host:!0}}var ah=()=>{try{let e=localStorage.getItem($m);if(!e)return null;let t=JSON.parse(e);return!t||typeof t!=`object`||!t.accessToken?null:t}catch{return null}},oh=e=>{try{e?localStorage.setItem($m,JSON.stringify(e)):localStorage.removeItem($m)}catch{}};function sh(e,t=0){let n=String(e||``);return/invalid login/i.test(n)?`이메일 또는 비밀번호가 맞지 않습니다`:/email not confirmed/i.test(n)?`메일 인증이 필요합니다 · 인증 코드를 넣어 주세요`:/otp_disabled|signups not allowed/i.test(n)?`이 이메일로는 가입할 수 없습니다 · LK ID를 먼저 만들어 주세요`:/rate limit|security purposes|too many/i.test(n)?`메일 발송이 잠시 제한되었습니다 · 몇 분 뒤 다시 시도해 주세요`:/token has expired|expired|invalid.*token/i.test(n)?`인증 코드가 만료되었습니다 · 코드를 다시 받아 주세요`:/invalid.*email|email address/i.test(n)?`이메일 주소를 확인해 주세요`:/fetch|network|failed/i.test(n)?`네트워크에 닿지 못했습니다 · 연결을 확인해 주세요`:t===429?`요청이 잠시 제한되었습니다 · 몇 분 뒤 다시 시도해 주세요`:n||`요청을 처리하지 못했습니다 (${t})`}var ch=class{session=null;listeners=new Set;authListeners=new Set;googlePending=0;syncing=!1;error=``;message=``;constructor(){this.session=ah(),typeof window<`u`&&window.addEventListener(`message`,e=>this.onBridgeMessage(e))}status(){return{signedIn:!!this.session,email:this.session?.email??``,name:this.session?.name??``,syncing:this.syncing,lastSync:this.session?.lastSync??0,error:this.error,message:this.message}}onChange(e){return this.listeners.add(e),()=>{this.listeners.delete(e)}}redirectAvailable(){return th()}adoptHostSession(){let e=null;try{e=JSON.parse(localStorage.getItem(`lemon_cloud_session`)||`null`)}catch{return!1}let t=ih(e);return!t||this.session?.userId===t.userId&&this.session?.accessToken===t.accessToken?!1:(this.save({...t,lastSync:this.session?.lastSync??0}),this.loadProfile().catch(()=>void 0),this.notifyAuth(),!0)}startRedirectLogin(){try{sessionStorage.setItem(Xm,String(Date.now()))}catch{}window.location.assign(nh())}async switchAccount(){await this.signOut(),this.startRedirectLogin()}takeReturnFlag(){let e=!1;try{let t=new URLSearchParams(window.location.search);if(t.has(`lk`)){e=!0,t.delete(`lk`);let n=t.toString();window.history.replaceState(null,``,window.location.pathname+(n?`?${n}`:``)+window.location.hash)}else{let t=Number(sessionStorage.getItem(Xm)||0);e=!!t&&Date.now()-t<Zm}sessionStorage.removeItem(Xm)}catch{return!1}return e}onAuth(e){return this.authListeners.add(e),()=>{this.authListeners.delete(e)}}notifyAuth(){for(let e of this.authListeners)try{e()}catch(e){console.warn(e)}}emit(){let e=this.status();for(let t of this.listeners)try{t(e)}catch(e){console.warn(e)}}setSyncing(e){this.syncing=e,this.emit()}setMessage(e,t=``){this.message=e,this.error=t,this.emit()}save(e){this.session=e,oh(e),e?.host&&this.syncHostRecord(e),this.emit()}syncHostRecord(e){try{let t=localStorage.getItem(Ym);if(!t)return;let n=JSON.parse(t);if(!n||typeof n!=`object`)return;let r=String(n.user?.id??``);if(r&&e.userId&&r!==e.userId)return;n.access_token=e.accessToken,n.refresh_token=e.refreshToken,n.expires_at=e.expiresAt,localStorage.setItem(Ym,JSON.stringify(n))}catch{}}clearHostRecord(e){try{let t=localStorage.getItem(Ym);if(!t)return;let n=JSON.parse(t),r=String(n?.user?.id??``);(!r||!e||r===e)&&localStorage.removeItem(Ym)}catch{}}fresh(e=this.session){return!!(e&&e.accessToken&&(!e.expiresAt||Date.now()<e.expiresAt-eh))}adopt(e){let t=e.user??{},n=String(t.email??``),r={accessToken:String(e.access_token??``),refreshToken:String(e.refresh_token??``),expiresAt:Date.now()+(Number(e.expires_in)||3600)*1e3,userId:String(t.id??``),email:n,name:rh({email:n,user_metadata:t.user_metadata??{}}),lastSync:this.session?.lastSync??0,signedAt:Date.now(),host:this.session?.host??!1};if(!r.accessToken)throw Error(`로그인 응답에 세션이 없습니다`);return this.save(r),r}captureRedirect(){let e=window.location.hash||``;if(!e.includes(`access_token=`))return!1;let t=new URLSearchParams(e.replace(/^#/,``)),n=t.get(`access_token`);return n?(window.history.replaceState(null,``,window.location.pathname+window.location.search),this.adoptTokens({access_token:n,refresh_token:t.get(`refresh_token`)??``,expires_in:t.get(`expires_in`)??``}),!0):!1}adoptTokens(e){let t=String(e.access_token??``);if(!t)throw Error(`로그인 응답에 세션이 없습니다`);let n={accessToken:t,refreshToken:String(e.refresh_token??``),expiresAt:Date.now()+(Number(e.expires_in)||3600)*1e3,userId:``,email:``,name:``,lastSync:this.session?.lastSync??0,signedAt:Date.now()};this.save(n),this.loadProfile().catch(()=>void 0),this.notifyAuth()}async loadProfile(){let e=await this.token();if(!e)return;let t=await this.request(`/auth/v1/user`,{headers:this.headers(e)});if(!t.ok)return;let n=await t.json(),r=String(n.email??``),i=rh({email:r,user_metadata:n.user_metadata??{}});this.session&&this.save({...this.session,userId:String(n.id??this.session.userId),email:r,name:i})}async request(e,t={},n=15e3){let r=typeof AbortController<`u`?new AbortController:null,i=r?window.setTimeout(()=>r.abort(),n):0;try{return await fetch(`${Hm}${e}`,r?{...t,signal:r.signal}:t)}catch(e){throw e?.name===`AbortError`?Error(`응답이 없습니다 · 네트워크를 확인하고 다시 시도해 주세요`):Error(`네트워크에 닿지 못했습니다 · 연결을 확인해 주세요`)}finally{i&&window.clearTimeout(i)}}headers(e){return{apikey:Um,Authorization:`Bearer ${e??`sb_publishable_RJ0U_IQwByuK-3Sqa9j0uQ_l_7AmZEY`}`,"Content-Type":`application/json`}}async jsonOrThrow(e){let t=await e.text(),n=null;try{n=t?JSON.parse(t):null}catch{n=null}if(!e.ok){let t=n??{},r=String(t.msg??t.error_description??t.message??t.error??``);throw Error(sh(r,e.status))}return n}async requestCode(e){let t=String(e||``).trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t))throw Error(`이메일 주소를 정확히 넣어 주세요`);let n=await this.request(`/auth/v1/otp`,{method:`POST`,headers:this.headers(),body:JSON.stringify({email:t,create_user:!0})});await this.jsonOrThrow(n)}async verifyCode(e,t){let n=String(t||``).replace(/\D/g,``).slice(0,8);if(n.length<6)throw Error(`6자리 인증 코드를 넣어 주세요`);let r=await this.request(`/auth/v1/verify`,{method:`POST`,headers:this.headers(),body:JSON.stringify({type:`email`,email:String(e||``).trim(),token:n})}),i=await this.jsonOrThrow(r);this.adopt(i),!this.session?.name&&this.session?.email&&this.save({...this.session,name:this.session.email.split(`@`)[0]}),this.notifyAuth()}googleAvailable(){return!0}onLkHost(){try{return window.location.hostname===new URL(Gm).hostname}catch{return!1}}signInWithGoogle(){let e=`${Hm}/auth/v1/authorize?provider=google&redirect_to=`;if(this.onLkHost()){let t=window.location.origin+window.location.pathname;return window.location.href=`${e}${encodeURIComponent(t)}`,!0}return this.googlePending=Date.now(),this.setMessage(`Google 로그인 창을 열었습니다 · 창에서 계정을 고르면 이 화면으로 돌아옵니다`),window.open(`${e}${encodeURIComponent(Km)}`,`lk-google-oauth`,`width=520,height=660,menubar=no,toolbar=no`)?!0:(this.googlePending=0,this.setMessage(``,`브라우저가 로그인 창을 막았습니다 · 이 사이트의 팝업을 허용하고 다시 눌러 주세요`),!1)}onBridgeMessage(e){if(e.origin!==`https://helpaboutflux-cpu.github.io`)return;let t=e.data;if(t){if(t.type===`lk-oauth-ready`){this.googlePending&&e.source?.postMessage({type:`lk-oauth-identify`},Gm);return}if(t.type===`lk-oauth`&&!(!this.googlePending||Date.now()-this.googlePending>Qm)){if(this.googlePending=0,t.error){this.setMessage(``,`Google 로그인을 마치지 못했습니다 · ${String(t.error_description??t.error)}`);return}try{this.adoptTokens(t),this.setMessage(`Google 계정으로 로그인했습니다`)}catch(e){this.setMessage(``,e.message)}}}}async signOut(){let e=this.session?.accessToken,t=!!this.session?.host,n=this.session?.userId??``;if(this.error=``,this.message=``,this.save(null),t&&this.clearHostRecord(n),e)try{await this.request(`/auth/v1/logout`,{method:`POST`,headers:this.headers(e),body:`{}`},8e3)}catch{}}async token(){let e=this.session;if(!e)return null;if(this.fresh(e))return e.accessToken;if(!e.refreshToken)return this.save(null),null;let t=await this.request(`/auth/v1/token?grant_type=refresh_token`,{method:`POST`,headers:this.headers(),body:JSON.stringify({refresh_token:e.refreshToken})});if(!t.ok)return this.save(null),null;let n=await t.json(),r=n.user??{},i=this.adopt({...n,user:{...r,email:r.email??e.email,user_metadata:r.user_metadata}});return this.save({...i,lastSync:e.lastSync}),i.accessToken}async fetchSave(){let e=await this.token();if(!e)return null;let t=await this.request(`/rest/v1/user_sync_data?select=value,updated_at&key=eq.${encodeURIComponent(Wm)}`,{headers:this.headers(e)});if(!t.ok){let e=await t.text(),n=e;try{let t=JSON.parse(e);n=String(t.message??t.error??e)}catch{}throw Error(sh(n,t.status))}let n=await t.json();return!Array.isArray(n)||!n.length?null:Lm(n[0].value)}async pushSave(e){let t=await this.token();if(!t||!this.session)return!1;let n={user_id:this.session.userId,key:Wm,value:e},r=await this.request(`/rest/v1/user_sync_data?on_conflict=user_id,key`,{method:`POST`,headers:{...this.headers(t),Prefer:`resolution=merge-duplicates,return=minimal`},body:JSON.stringify([n])});if(!r.ok){let e=await r.text(),t=e;try{let n=JSON.parse(e);t=String(n.message??n.error??e)}catch{}throw Error(sh(t,r.status))}return this.session&&this.save({...this.session,lastSync:Date.now()}),!0}async sync(e){if(!this.session||this.syncing)return null;this.setSyncing(!0),this.error=``;try{return e(await this.fetchSave())}catch(e){return this.error=e.message||`클라우드에 연결하지 못했습니다`,null}finally{this.setSyncing(!1)}}hasSession(){return!!this.session}userId(){return this.session?.userId??``}},lh=[`helpaboutflux@gmail.com`,`minjoong77777@gmail.com`],uh=`관리자`,dh=7,fh=9999999999,ph=9999999999,mh=9999999999;function hh(e){if(typeof e!=`string`)return!1;let t=e.trim().toLowerCase();return t.length>0&&lh.includes(t)}function gh(e){return!!e?.signedIn&&hh(e?.email)}function _h(e){let t={},n={};for(let r of Du){t[r.id]=mh;let i=e.levels[r.id]??1;n[r.id]=Math.min(11,Math.max(1,Math.floor(i)))}return{gold:fh,tokens:ph,cards:t,levels:n,unlocked:Du.map(e=>e.id),wins:e.wins,losses:e.losses}}function vh(e,t,n){return t?`∞`:n(e)}var yh=[{id:`tactics-tab`,view:`home`,targets:[`.tabbar .tab[data-tab="tactics"]`,`.pc-nav .pc-tab[data-tab="tactics"]`],title:`먼저 내 스톤을 봅시다`,body:`시작 스톤 <b>10개</b>가 아레나에 이미 배치되어 있습니다. <b>전술</b> 탭에서 배치와 레벨을 바꿀 수 있어요.`,advance:`spot`},{id:`formation`,view:`tactics`,targets:[`[data-subview="place"] .formation-list`,`[data-subview="place"] .panel-head`],title:`배치 10칸`,body:`아군 진영(아래쪽)을 눌러 스톤을 놓고, 드래그로 옮깁니다. 지금도 <b>10칸이 모두 채워져</b> 있으니 그대로 시작해도 됩니다. <b>같은 스톤은 2개까지</b>.`,advance:`next`,action:`다음`},{id:`stone-level`,view:`tactics`,targets:[`.subtab[data-subtab="stones"]`,`.subview[data-subview="stones"]`],title:`스톤 레벨업은 여기서`,body:`<b>스톤</b> 탭의 도감에서 스톤을 고르면 카드와 골드로 <b>Lv.업그레이드</b>할 수 있습니다.`,advance:`next`,action:`다음`},{id:`home-tab`,view:`tactics`,targets:[`.tabbar .tab[data-tab="home"]`,`.pc-nav .pc-tab[data-tab="home"]`],title:`이제 아레나로`,body:`준비가 끝났으면 <b>홈</b>으로 돌아가 <b>플레이</b>를 누릅니다.`,advance:`spot`},{id:`play-button`,view:`home`,targets:[`.home-bottom .play-btn`,`[data-action="start-match"]`],title:`한 판 시작`,body:`<b>플레이</b>를 누르면 코인 토스로 선공을 정하고 아레나에 입장합니다.`,advance:`spot`},{id:`slingshot`,view:`battle`,targets:[],title:`당겨서 쏘세요`,body:`내 스톤을 길게 누른 뒤 <b>뒤로 당겨</b> 조준하고, 손을 떼면 발사됩니다. 상대 스톤을 모두 아레나 밖으로 밀어내면 승리!`,advance:`next`,action:`알겠어요`,passthrough:!0}],bh=`stonearena-tutorial-v1`;function xh(){return{version:1,done:!1,step:0,updatedAt:0}}function Sh(e){let t=xh();if(!e)return t;try{let n=JSON.parse(e);if(!n||typeof n!=`object`||Array.isArray(n))return t;let r=Number(n.step),i=n.done===!0;return{version:1,done:i,step:i?yh.length:Math.min(yh.length,Math.max(0,Number.isFinite(r)?Math.floor(r):0)),updatedAt:Number(n.updatedAt)||0}}catch{return t}}var Ch=e=>e.done||e.step>=yh.length,wh=e=>Ch(e)?null:yh[Math.max(0,Math.min(yh.length-1,e.step))];function Th(e,t){if(Ch(e))return e;let n=wh(e);if(!n)return{...e,done:!0,step:yh.length,updatedAt:Date.now()};let r=()=>({version:1,done:!0,step:yh.length,updatedAt:Date.now()});switch(t.type){case`skip`:return r();case`refresh`:return e;case`advance`:return e.step+1>=yh.length?r():{...e,step:e.step+1,updatedAt:Date.now()};case`shot`:return n.id===`slingshot`?r():e;default:return e}}function Eh(){return{version:1,done:!1,step:0,updatedAt:Date.now()}}var Dh=7,Oh=14,kh=class{options;layer;spot;bubble;countNode;titleNode;bodyNode;nextButton;position;step=null;open=!1;onResize=()=>this.layout();constructor(e,t){this.options=e,this.position=t;let n=e.shell.ownerDocument;this.layer=n.createElement(`div`),this.layer.className=`tut`,this.layer.hidden=!0,this.layer.setAttribute(`role`,`dialog`),this.layer.setAttribute(`aria-modal`,`true`),this.layer.setAttribute(`aria-label`,`첫 플레이 안내`),this.layer.innerHTML=`
      <div class="tut-dim" data-dim aria-hidden="true"></div>
      <div class="tut-hole" data-hole aria-hidden="true"></div>
      <button class="tut-spot" data-spot type="button"></button>
      <div class="tut-bubble" data-bubble role="document" tabindex="-1">
        <span class="tut-count" data-count></span>
        <b class="tut-title" data-title></b>
        <p class="tut-body" data-body></p>
        <div class="tut-actions">
          <button class="tut-skip" data-skip type="button">튜토리얼 건너뛰기</button>
          <button class="tut-next" data-next type="button" hidden></button>
        </div>
      </div>`,e.shell.appendChild(this.layer),this.spot=this.layer.querySelector(`[data-spot]`),this.bubble=this.layer.querySelector(`[data-bubble]`),this.countNode=this.layer.querySelector(`[data-count]`),this.titleNode=this.layer.querySelector(`[data-title]`),this.bodyNode=this.layer.querySelector(`[data-body]`),this.nextButton=this.layer.querySelector(`[data-next]`),this.spot.addEventListener(`click`,()=>this.pressSpot()),this.layer.querySelector(`[data-skip]`).addEventListener(`click`,()=>this.dispatch({type:`skip`})),this.nextButton.addEventListener(`click`,()=>this.dispatch({type:`advance`})),this.layer.addEventListener(`keydown`,e=>{e.key===`Escape`&&(e.preventDefault(),this.dispatch({type:`skip`}))}),window.addEventListener(`resize`,this.onResize),window.addEventListener(`orientationchange`,this.onResize)}get active(){return this.open}get current(){return this.step}getState(){return this.position}setState(e){this.position=e}jumpTo(e){let t=yh.findIndex(t=>t.id===e);t<0||(this.position={version:1,done:!1,step:t,updatedAt:Date.now()},this.options.onChange(this.position),this.open?(this.step=wh(this.position),this.layout()):this.start())}start(){if(this.step=wh(this.position),!this.step){this.close();return}this.open=!0,this.layer.hidden=!1,this.layout(),this.bubble.focus({preventScroll:!0})}close(){this.open=!1,this.layer.hidden=!0,this.step=null}notify(e){this.dispatch(e)}refresh(){this.open&&this.layout()}dispatch(e){let t=Th(this.position,e);if(t!==this.position){if(this.position=t,this.options.onChange(t),Ch(t)){this.close();return}if(this.step=wh(t),!this.step){this.close();return}if(!this.open){this.start();return}this.layout(),this.bubble.classList.remove(`is-in`),this.bubble.offsetWidth,this.bubble.classList.add(`is-in`)}}pressSpot(){let e=this.step;if(!e)return;let t=this.position.step;this.options.onSpot(e),this.position.step===t&&e.advance===`spot`&&this.dispatch({type:`advance`})}findTarget(e){for(let t of e.targets){let e=Array.from(this.options.shell.querySelectorAll(t)).find(e=>{let t=e.getBoundingClientRect();return t.width>8&&t.height>8&&e.getClientRects().length>0});if(e)return e}return null}stepIndex(){return Math.max(0,yh.findIndex(e=>e.id===this.step?.id))}layout(){let e=this.step;if(!e||!this.open)return;let t=this.options.shell.getBoundingClientRect(),n=e.passthrough?null:this.findTarget(e),r;if(n){let e=n.getBoundingClientRect();r={left:e.left-t.left-Dh,top:e.top-t.top-Dh,width:e.width+14,height:e.height+14}}else r=e.passthrough?{left:t.width*.07,top:t.height*.3,width:t.width*.86,height:t.height*.34}:{left:t.width/2-1,top:t.height/2-1,width:2,height:2};let i=r.left+r.width,a=r.top+r.height,o=this.layer.querySelector(`[data-dim]`),s=(e,t)=>`${Math.round(e)}px ${Math.round(t)}px`;o.style.clipPath=`polygon(evenodd, ${s(0,0)}, ${s(t.width,0)}, ${s(t.width,t.height)}, ${s(0,t.height)}, ${s(0,0)}, ${s(r.left,r.top)}, ${s(r.left,a)}, ${s(i,a)}, ${s(i,r.top)}, ${s(r.left,r.top)})`;let c=this.layer.querySelector(`[data-hole]`),l=Math.min(18,r.height/2);Object.assign(c.style,{left:`${r.left}px`,top:`${r.top}px`,width:`${r.width}px`,height:`${r.height}px`,borderRadius:`${l}px`});let u=e.advance===`spot`;Object.assign(this.spot.style,{left:`${r.left}px`,top:`${r.top}px`,width:`${r.width}px`,height:`${r.height}px`,borderRadius:`${l}px`,display:n&&u?`block`:`none`,pointerEvents:n&&u?`auto`:`none`}),this.spot.setAttribute(`aria-label`,n&&u?`${e.title} · ${e.action??`눌러서 계속`}`:``),this.countNode.textContent=`${this.stepIndex()+1} / ${yh.length}`,this.titleNode.textContent=e.title,this.bodyNode.innerHTML=e.body;let d=e.action??(e.advance===`next`?`다음`:``);this.nextButton.hidden=!d,this.nextButton.textContent=d,this.nextButton.setAttribute(`aria-label`,d||`다음 단계`);let f=Math.min(304,Math.max(220,t.width-40));this.bubble.style.width=`${f}px`;let p=this.bubble.offsetHeight||150,m=r.left+r.width/2,h=a+Oh;h+p>t.height-12&&(h=r.top-Oh-p),h<12&&(h=Math.min(t.height-p-12,Math.max(12,a+Oh)));let g=Math.min(Math.max(16,m-f/2),t.width-f-16);Object.assign(this.bubble.style,{left:`${g}px`,top:`${h}px`});let _=Math.min(Math.max(24,m-g),f-24);this.bubble.style.setProperty(`--arrow`,`${_}px`),this.bubble.classList.toggle(`is-above`,h<r.top),this.bubble.classList.add(`is-in`)}},Ah=[`/tactics`,`/shop`,`/road`,`/rewards`,`/rules`,`/account`,`/box`,`/play`,`/index.html`],jh=(()=>{let e=window.location.pathname;for(let t of Ah)if(e.endsWith(t)){e=e.slice(0,-t.length);break}return e.endsWith(`/`)||(e=e.slice(0,e.lastIndexOf(`/`)+1)),e||`/`})(),Mh=`${jh}assets/`,Nh=`${jh}ui/`,Ph=e=>`${Mh}emblems/${e}.png`,Fh=e=>`${Nh}${e}`,Ih=`<img class="ui-ico ico-coin" src="${Nh}gold-coin.png" alt="" draggable="false" />`,Lh=`<img class="ui-ico ico-token" src="${Nh}token-gem.png" alt="" draggable="false" />`;`${Nh}`,`${Nh}`,`${Nh}`;var Rh=`<img class="ui-ico ico-card ico-cards" src="${Nh}stone-cards.png" alt="" draggable="false" />`;`${Nh}`;function zh(e,t,n,r){let i=n.scale>0?n.scale:1,a=(r.scale>0?r.scale:1)/i,o=Number.isFinite(n.shiftY)?n.shiftY:0;return{x:t.x+(e.x-t.x)*a,y:t.y-o+(e.y-t.y)*a+r.shiftY}}var Bh={dx:0,dy:-190,from:.14,peak:.6,rise:44,peakDx:0,peakDy:-234},Vh=600,Hh=900,Uh=320,Wh=.45,Gh=30,Kh=.08,qh=.3,Jh=.6,Yh=.16,Xh=24,Zh=60,Qh=(e,t,n)=>Math.min(n,Math.max(t,e));function $h(e,t,n){let r=e.x-t.x,i=e.y-t.y;if(!Number.isFinite(r)||!Number.isFinite(i)||!Number.isFinite(n.width)||!Number.isFinite(n.height)||n.width<=0||n.height<=0)return{...Bh};let a=Qh(Gh/n.width,Kh,qh),o=Qh(Math.abs(i)*Yh,Xh,Zh);return{dx:r,dy:i,from:a,peak:Qh(Math.max(Jh,a),a,1),rise:o,peakDx:r*.8,peakDy:i-o}}function eg(e,t=640){let n=Math.max(0,Math.abs(Number.isFinite(e)?e:0)-Uh)*Wh;return Math.round(Math.min(Hh,Math.max(Vh,t+n)))}function tg(e,t=110,n=90){return n+(Number.isFinite(e)?Math.max(0,Math.floor(e)):0)*Math.max(0,t)}function ng(e){let t=[];return e.unlockedStone&&t.push(`unlock`),(e.gold??0)>0&&t.push(`gold`),(e.tokens??0)>0&&t.push(`tokens`),(e.cards??0)>0&&t.push(`cards`),t}var rg=3200,ig=Math.PI*2,ag=`#E3A63C`,og=`#6EA8FF`,sg=`#A8D4F5`,cg=e=>Math.max(0,Math.min(1,e)),J=(e,t,n)=>cg((e-t)/(n-t)),Y=e=>1-(1-cg(e))**3,lg=e=>cg(e)**3,ug=e=>{let t=cg(e);return t<.5?4*t*t*t:1-(-2*t+2)**3/2},X=(e,t,n)=>e+(t-e)*n,dg=(e,t,n,r=.06)=>cg(J(e,t,t+r)*(1-J(e,n-r,n)));function fg(e){let t=e.replace(`#`,``),n=t.length===3?t.split(``).map(e=>e+e).join(``):t,r=Number.parseInt(n,16);return[r>>16&255,r>>8&255,r&255]}var pg=e=>fg(e).join(`,`),mg=(e,t)=>`rgba(${pg(e)},${t})`,hg=(e,t,n)=>{let[r,i,a]=fg(e);return`rgb(${Math.round(X(r,t[0],n))},${Math.round(X(i,t[1],n))},${Math.round(X(a,t[2],n))})`};function Z(e,t,n,r,i,a={}){let o=a.alpha??1;if(o<=.01||r<=0)return;if(e.save(),e.globalAlpha=o,a.ghost||(e.fillStyle=`rgba(0,0,0,0.32)`,e.beginPath(),e.ellipse(t,n+r*.88,r*.85,r*.3,0,0,ig),e.fill()),a.glow){let o=e.createRadialGradient(t,n,r*.6,t,n,r*2.6);o.addColorStop(0,mg(a.glowColor??i,.4*a.glow)),o.addColorStop(1,mg(a.glowColor??i,0)),e.fillStyle=o,e.beginPath(),e.arc(t,n,r*2.6,0,ig),e.fill()}let s=e.createRadialGradient(t-r*.38,n-r*.42,r*.1,t,n,r*1.05);if(s.addColorStop(0,hg(i,[255,255,255],.68)),s.addColorStop(.45,i),s.addColorStop(1,hg(i,[8,12,24],.52)),e.fillStyle=s,e.beginPath(),e.arc(t,n,r,0,ig),e.fill(),a.ghost?(e.setLineDash([3,3]),e.lineWidth=1.2,e.strokeStyle=mg(i,.8),e.beginPath(),e.arc(t,n,r,0,ig),e.stroke(),e.setLineDash([])):(e.fillStyle=`rgba(255,255,255,0.55)`,e.beginPath(),e.ellipse(t-r*.34,n-r*.4,r*.28,r*.18,-.6,0,ig),e.fill()),a.frozen){let i=e.createRadialGradient(t-r*.2,n-r*.25,0,t,n,r*1.08);i.addColorStop(0,`rgba(235,250,255,0.85)`),i.addColorStop(.6,`rgba(150,220,255,0.55)`),i.addColorStop(1,`rgba(80,160,220,0.5)`),e.fillStyle=i,e.beginPath(),e.arc(t,n,r*1.02,0,ig),e.fill(),e.strokeStyle=`rgba(255,255,255,0.9)`,e.lineWidth=1.2;for(let i=0;i<3;i+=1){let a=i/3*Math.PI;e.beginPath(),e.moveTo(t-Math.cos(a)*r*.82,n-Math.sin(a)*r*.82),e.lineTo(t+Math.cos(a)*r*.82,n+Math.sin(a)*r*.82),e.stroke()}}e.restore()}function gg(e,t,n,r,i,a,o=2,s){a<=.01||r<=0||(e.save(),e.globalAlpha=cg(a),e.strokeStyle=i,e.lineWidth=o,s&&e.setLineDash(s),e.beginPath(),e.arc(t,n,r,0,ig),e.stroke(),e.restore())}function Q(e,t,n,r,i,a,o,s=.9,c=2.4){a<=0||a>=1||gg(e,t,n,X(r,i,Y(a)),o,s*(1-a),c*(1-a*.5))}function _g(e,t,n,r,i,a,o=1,s=2.2,c=6){if(o<=.01)return;let l=r-t,u=i-n,d=Math.hypot(l,u);if(d<2)return;let f=l/d,p=u/d;e.save(),e.globalAlpha=cg(o),e.strokeStyle=a,e.fillStyle=a,e.lineWidth=s,e.lineCap=`round`,e.beginPath(),e.moveTo(t,n),e.lineTo(r-f*c*.6,i-p*c*.6),e.stroke(),e.beginPath(),e.moveTo(r,i),e.lineTo(r-f*c+p*c*.55,i-p*c-f*c*.55),e.lineTo(r-f*c-p*c*.55,i-p*c+f*c*.55),e.closePath(),e.fill(),e.restore()}function vg(e,t,n,r,i,a=10,o=34,s=2.2){if(r<=0||r>=1)return;e.save();let c=Y(r);e.globalAlpha=1-r,e.fillStyle=i;for(let i=0;i<a;i+=1){let l=i/a*ig+.25,u=o*c*(.62+i*37%10/22),d=t+Math.cos(l)*u,f=n+Math.sin(l)*u*.82,p=s*(1-r*.5);e.beginPath(),e.arc(d,f,Math.max(.4,p),0,ig),e.fill()}e.restore()}function yg(e,t,n,r,i,a,o,s,c=2){if(s<=.01||a<=0)return;e.save(),e.globalAlpha=cg(s);let l=e.createLinearGradient(t,n,t-r*a,n-i*a);l.addColorStop(0,o),l.addColorStop(1,mg(`#000000`,0)),e.strokeStyle=l,e.lineWidth=c,e.lineCap=`round`,e.beginPath(),e.moveTo(t,n),e.lineTo(t-r*a,n-i*a),e.stroke(),e.restore()}function bg(e,t,n,r,i,a=.85){a<=.01||(e.save(),e.globalAlpha=a,e.strokeStyle=i,e.lineWidth=1.4,e.beginPath(),e.arc(t,n,r,0,ig),e.moveTo(t-r*1.4,n),e.lineTo(t-r*.5,n),e.moveTo(t+r*.5,n),e.lineTo(t+r*1.4,n),e.moveTo(t,n-r*1.4),e.lineTo(t,n-r*.5),e.moveTo(t,n+r*.5),e.lineTo(t,n+r*1.4),e.stroke(),e.restore())}function xg(e,t,n,r){let i=e.createLinearGradient(0,0,t,n);i.addColorStop(0,`#0B1424`),i.addColorStop(1,`#121E33`),e.fillStyle=i,e.fillRect(0,0,t,n);let a=e.createRadialGradient(t*.5,n*.5,4,t*.5,n*.5,Math.max(t,n)*.72);a.addColorStop(0,mg(r,.24)),a.addColorStop(1,mg(r,0)),e.fillStyle=a,e.fillRect(0,0,t,n),e.save(),e.strokeStyle=`rgba(255,255,255,0.055)`,e.lineWidth=1;let o=n*.54;for(let r=1;r<6;r+=1){let i=t*r/6;e.beginPath(),e.moveTo(i,14),e.lineTo(i,n-14),e.stroke()}e.beginPath(),e.moveTo(0,o),e.lineTo(t,o),e.stroke(),e.strokeStyle=mg(r,.22),e.beginPath(),e.ellipse(t/2,o,Math.min(52,t*.16),Math.min(52,t*.16)*.5,0,0,ig),e.stroke(),e.restore()}function Sg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.115,c=.36,l=lg(J(i,0,c)),u=Y(J(i,c,.82)),d=J(i,.86,1),f=X(X(n*.2,n*.46,l),n*.28,u),p=X(X(n*.8,n*.54,l),n*.74,u),m=1-d;if(Z(t,f,o,s,a,{alpha:m,glow:i>c&&i<.8?.8:.35}),Z(t,p,o,s*.94,ag,{alpha:m}),i>=c){let e=J(i,c,.7);Q(t,n*.5,o,s*.7,s*4.2,e,`#FFFFFF`,.85,2.4),Q(t,n*.5,o,s*.5,s*3,J(i,c,.78),a,.9,3),vg(t,n*.5,o,e,a,12,30,2);let r=1-J(i,.72,.88);_g(t,n*.46-s,o-s*.1,n*.28,o-s*.1,a,r,2.4),_g(t,n*.54+s,o-s*.1,n*.72,o-s*.1,ag,r,2.4),_g(t,n*.3,o+s*.95,n*.2,o+s*.95,a,r*.8,1.8,5)}}function Cg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.095,c=J(i,.04,.56),l=J(i,.6,.94),u,d;i<.58?(u=X(n*.1,n*.9,ug(c)),d=1):(u=X(n*.9,n*.14,ug(l)),d=-1);let f=1-J(i,.95,1);t.save();for(let e=0;e<6;e+=1){let n=o-s*1.3+e%3*s*1.3,r=26+e*13%20,c=(i*3+e*.17)%1,l=d>0?u-s-r*c:u+s+r*c;t.strokeStyle=mg(a,.34*(1-c)*f),t.lineWidth=1.6,t.beginPath(),t.moveTo(l,n),t.lineTo(l-d*r*.5,n),t.stroke()}t.restore();for(let e=3;e>=1;--e)yg(t,u-d*s*.4,o,d,0,s*(1.4+e*.8),a,.22*f,2.2*e);Z(t,u,o,s,a,{alpha:f,ghost:!1,glow:.9}),i>.54&&i<.72&&Q(t,n*.9,o,s*.5,s*2.6,J(i,.55,.74),`#FFFFFF`,.8,2),i>.9&&Q(t,n*.12,o,s*.5,s*2.2,J(i,.9,.99),a,.7,2)}function wg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.155,c=.42,l=Y(J(i,.05,c)),u=X(n*.18,n*.44,l),d=Y(J(i,c,.86)),f=n*.62,p=i<c?f:X(f,n*1.08,Y(J(i,c,.72))),m=r*.085,h=1-J(i,.9,1);if(gg(t,u,o+s*.95,s*1.15,mg(a,.35),h,2,[4,4]),Z(t,u-d*s*.18,o,s,a,{alpha:h,glow:.45}),Z(t,p,o,m,ag,{alpha:h*(i>c?1-J(i,.72,.86)*.4:1)}),i>=c){let e=J(i,c,.7);Q(t,n*.5,o,s*.6,s*3.4,e,`#FFFFFF`,.75,2.6),vg(t,n*.5,o,e,a,14,34,2.2);let r=1-J(i,.7,.86);_g(t,n*.68,o-m*1.8,n*.87,o-m*1.8,a,r,2.3),_g(t,u-s*1.15,o+s*1.25,u-s*1.35,o+s*1.25,a,r*.7,1.8,4)}for(let e=0;e<3;e+=1)gg(t,u,o+s*1.25,s*(1.25+e*.3),mg(a,.22),h*(.7-e*.18),1.4)}function Tg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.25,s=r*.82,c=r*.095,l=[{x:n*.14,y:r*.66},{x:n*.36,y:s},{x:n*.58,y:o},{x:n*.8,y:s},{x:n*.93,y:r*.38}],u=e=>{let t=cg(e)*(l.length-1),n=Math.min(l.length-2,Math.floor(t)),r=t-n;return{x:X(l[n].x,l[n+1].x,r),y:X(l[n].y,l[n+1].y,r),leg:n,k:r}},d=1-J(i,.94,1);t.save(),t.strokeStyle=mg(a,.16),t.lineWidth=1.4,t.setLineDash([4,5]),t.beginPath(),l.forEach((e,n)=>n===0?t.moveTo(e.x,e.y):t.lineTo(e.x,e.y)),t.stroke(),t.restore();let f=ug(J(i,.04,.92)),p=u(f);for(let e=1;e<=3;e+=1){let n=u(Math.max(0,f-e*.035));Z(t,n.x,n.y,c*(1-e*.16),a,{alpha:.22*d,ghost:!0})}for(let e=0;e<3;e+=1)t.fillStyle=f>(e+.9)/4?a:`rgba(255,255,255,0.16)`,t.beginPath(),t.arc(n*.5-16+e*16,r*.12,3.2,0,ig),t.fill();Z(t,p.x,p.y,c,a,{alpha:d,glow:.8});for(let e=1;e<l.length-1;e+=1){let n=e/(l.length-1);if(f>=n&&f<n+.22){let r=(f-n)/.22;Q(t,l[e].x,l[e].y,c*.4,c*2.4,r,`#FFFFFF`,.8,2),vg(t,l[e].x,l[e].y,r,a,7,22,1.7)}}}function Eg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.12,c=n*.42,l=.42,u=1-J(i,.94,1),d=i<.62,f=1-J(i,l,.58),p=X(n*.98,n*.58,Y(J(i,.05,l))),m=Y(J(i,l,.92)),h=i<l?p:X(n*.58,n*.86,m);if(Z(t,c,o,s,a,{alpha:u,glow:d?.5:.3}),Z(t,h,o,r*.08,ag,{alpha:u}),d){let e=s*1.75,n=t.createRadialGradient(c,o,e*.3,c,o,e);n.addColorStop(0,`rgba(168,212,245,0.04)`),n.addColorStop(.8,mg(sg,.24)),n.addColorStop(1,mg(sg,.6*f)),t.save(),t.globalAlpha=u,t.fillStyle=n,t.beginPath(),t.arc(c,o,e,0,ig),t.fill(),t.strokeStyle=mg(sg,.85*f),t.lineWidth=2.4,t.beginPath(),t.arc(c,o,e,0,ig),t.stroke(),t.restore()}if(i>=l){let e=J(i,l,.78);Q(t,c+s*1.5,o,s*.4,s*4,e,sg,.95,2.6),Q(t,c+s*1.5,o,s*.3,s*2.6,e,`#FFFFFF`,.9,2),t.save(),t.strokeStyle=mg(sg,1-e),t.lineWidth=1.8;for(let n=0;n<7;n+=1){let r=-1.1+n*.36,i=s*1.75+Y(e)*26,a=c+Math.cos(r)*i,l=o+Math.sin(r)*i*.9;t.beginPath(),t.moveTo(a,l),t.lineTo(a+Math.cos(r)*6,l+Math.sin(r)*6),t.stroke()}t.restore();let r=1-J(i,.72,.9);_g(t,n*.6,o+s*1.7,n*.66,o+s*1.7,ag,r*.8,1.8,5),_g(t,c-s*1.4,o+s*1.7,c-s*1.7,o+s*1.7,a,r*.7,1.8,5)}}function Dg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.095,s=n*.1,c=r*.7,l=n*.58,u=r*.22,d=n*.86,f=r*.66,p=1-J(i,.95,1);Z(t,s,c,o,a,{alpha:p,glow:.5}),Z(t,d,f,r*.085,ag,{alpha:p}),bg(t,d,f,12,a,i>.4?.9*p:.35*p);let m=J(i,.06,.42);t.save(),t.strokeStyle=mg(a,.85*p),t.lineWidth=1.8,t.setLineDash([5,4]),t.beginPath(),t.moveTo(s+o,c);let h=Math.hypot(l-s,u-c),g=Math.hypot(d-l,f-u),_=h+g,v=_*m;if(v<=h){let e=v/h;t.lineTo(X(s+o,l,e),X(c,u,e))}else{t.lineTo(l,u);let e=(v-h)/g;t.lineTo(X(l,d,e),X(u,f,e))}if(t.stroke(),t.restore(),i>.42&&i<.62&&Q(t,l,u,4,26,J(i,.42,.62),`#FFFFFF`,.85,2),i>.48&&i<.82){let e=ug(J(i,.48,.8))*_,n,r;if(e<=h){let t=e/h;n=X(s+o,l,t),r=X(c,u,t)}else{let t=(e-h)/g;n=X(l,d,t),r=X(u,f,t)}Z(t,n,r,o*.72,a,{alpha:.95*p,glow:1})}if(i>.8){let e=J(i,.8,.98);Q(t,d,f,8,34,e,a,.9,2.4),vg(t,d,f,e,a,10,26,2)}}function Og(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=.42,c=r*.075,l=r*.14,u=lg(J(i,.04,s)),d=i<s?X(n*.14,n*.44,u):X(n*.44,n*.9,Y(J(i,s,.86))),f=n*.6+(i<s?0:Y(J(i,s,.82)))*16,p=1-J(i,.92,1),m=i<s?.5:.5*(1-J(i,s,.6699999999999999));if(_g(t,f+l+6,o+l*.09,f+l+26,o+l*.09,ag,m*p,2),Z(t,f,o,l,ag,{alpha:.85*p}),Z(t,d,o,c,a,{alpha:p,glow:i>s?1:.6}),yg(t,d-c,o,1,0,i>s?34:18,a,.55*p,2),yg(t,d-c,o-c*.7,1,0,i>s?26:12,a,.35*p,1.6),i>=s){let e=J(i,s,.76);Q(t,n*.46,o,c,c*4,e,a,.9,2.2);let r=J(i,.44,.72),u=X(f-l*.4,d+c*.6,r),m=o-l*1.25-Math.sin(r*Math.PI)*8;_g(t,u-12,m,u,m,a,(1-J(i,.6799999999999999,.8200000000000001))*p,1.8,5)}}function kg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=n*.5,s=r*.54,c=r*.115,l=Y(J(i,.22,.88)),u=1-J(i,.94,1);for(let e=0;e<3;e+=1){let n=(i*1.5+e*.33)%1;Q(t,o,s,c*1.2,c*4.4,n,a,.55,2)}[{x:n*.14,y:r*.26},{x:n*.85,y:r*.3},{x:n*.18,y:r*.82},{x:n*.84,y:r*.8}].forEach((e,n)=>{let i=cg(l*(.72+n*.1));X(e.x,o,i),X(e.y,s,i*.82);let c=Math.atan2(s-e.y,o-e.x)+i*1.8,d=Math.hypot(o-e.x,s-e.y)*(1-i)*.86,f=o-Math.cos(c)*d,p=s-Math.sin(c)*d*.68,m=o-Math.cos(c+.35)*(d+18),h=s-Math.sin(c+.35)*(d+18)*.68;t.save(),t.strokeStyle=mg(a,.5*u),t.lineWidth=1.6,t.beginPath(),t.moveTo(m,h),t.lineTo(f,p),t.stroke(),t.restore(),Z(t,f,p,r*.082,ag,{alpha:u*.95})}),Z(t,o,s,c,a,{alpha:u,glow:.9}),t.save(),t.globalAlpha=.8*u,t.strokeStyle=`#FFFFFF`,t.lineWidth=2,t.beginPath(),t.arc(o,s,c*.55,Math.PI*.15,Math.PI*.85,!0),t.stroke(),t.restore()}function Ag(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.095,c=.34,l=J(i,.04,c),u=Y(J(i,c,.86)),d=i<c?X(n*.12,n*.42,l):X(n*.42,n*.9,u),f=1-J(i,.92,1);if(i>=c){let e=J(i,c,.66);Q(t,n*.42,o,s*.7,s*3.2,e,a,.9,2.6),Q(t,n*.42,o,s*.4,s*2,e,`#FFFFFF`,.85,2)}if(i>=c){for(let e=1;e<=3;e+=1){let r=Math.max(c,i-e*.035);Z(t,X(n*.42,n*.9,Y(J(r,c,.86))),o,s*(1-e*.14),a,{alpha:.2*(1-e*.2)*f,ghost:!0})}yg(t,d-s,o,1,0,46,a,.7*f,3)}for(let e=0;e<3;e+=1){let n=(i*2.6+e*.3)%1,r=d-s*1.4-n*30;t.save(),t.globalAlpha=(1-n)*.75*f,t.strokeStyle=i>c?`#FFFFFF`:a,t.lineWidth=2,t.beginPath(),t.moveTo(r-5,o-7),t.lineTo(r,o),t.lineTo(r-5,o+7),t.stroke(),t.restore()}Z(t,d,o,s,a,{alpha:f,glow:i>c?1:.5})}function jg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.105,c=.32,l=n*.46,u=1-J(i,.94,1),d=Y(J(i,.03,c));if(Z(t,X(n*.1,l,d),o,s,a,{alpha:u,glow:i>=c?.8:.5}),[{a:-2.5,dist:1},{a:-.7,dist:1},{a:.7,dist:1},{a:2.5,dist:1}].forEach(e=>{let a=Math.min(n,r*1.8)*.29*e.dist,s=i>c?Y(J(i,c,.84))*34:0,d=l+Math.cos(e.a)*(a*.78+s),f=o+Math.sin(e.a)*(a*.42+s*.45);Z(t,d,f,r*.078,ag,{alpha:u*.95})}),i>=c){let e=J(i,c,.86);for(let i=0;i<3;i+=1)Q(t,l,o,s*.8,Math.min(n,r*2)*(.26+i*.14),cg(e*1.25-i*.12),i===1?`#FFFFFF`:a,.9-i*.15,3-i*.5);vg(t,l,o,e,a,16,40,2.2),_g(t,l+56,o-40,l+84,o-52,a,(1-J(i,.75,.9))*.85,1.8,5),_g(t,l-56,o-40,l-84,o-52,a,(1-J(i,.75,.9))*.85,1.8,5)}}function Mg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.185,c=.45,l=X(n*.16,n*.42,Y(J(i,.04,c))),u=1-J(i,.94,1);gg(t,l,o+s*.95,s*1.18,mg(a,.3),u,2,[5,4]),Z(t,l,o,s,a,{alpha:u,glow:.5});let d=[{x:n*.64,y:o-16},{x:n*.7,y:o+18},{x:n*.6,y:o+34}],f=i<c?0:Y(J(i,c,.78));if(d.forEach((e,n)=>{let a=e.x+f*(60+n*18),o=e.y+f*(n===0?-26:n===1?10:26);Z(t,a,o,r*.072,ag,{alpha:u*(1-J(i,.78,.94)*.3)})}),i>=c){let e=J(i,c,.75);Q(t,n*.52,o,s*.6,s*3.4,e,`#FFFFFF`,.7,2.4),vg(t,n*.52,o,e,a,14,36,2),_g(t,n*.7,o-44,n*.92,o-52,a,(1-J(i,.72,.88))*.9,2.4),_g(t,l-s*1.2,o+s*1.3,l-s*1.5,o+s*1.3,a,(1-J(i,.72,.88))*.65,1.8,5)}}function Ng(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.105,c=.4,l=1-J(i,.94,1),u=X(n*.14,n*.4,ug(J(i,.04,c))),d=n*.62,f=i>=c,p=f?Y(J(i,c,.66)):0;if(Z(t,d,o,s*.96,ag,{alpha:l,frozen:p>.15,glow:f?.35*p:0}),Z(t,u,o,s,a,{alpha:l,glow:.6}),f){let e=J(i,c,.76);Q(t,d,o,s*.6,s*3.2,e,sg,.95,2.6),vg(t,d,o,e,`#D6F2FF`,12,30,2),t.save(),t.globalAlpha=p*l,t.fillStyle=`rgba(214,242,255,0.75)`;for(let e=0;e<8;e+=1){let n=e/8*ig+.2,r=s*(1.3+e%2*.35)*(.6+p*.4),i=d+Math.cos(n)*s*.9,a=o+Math.sin(n)*s*.9;t.beginPath(),t.moveTo(i+Math.cos(n+.5)*4,a+Math.sin(n+.5)*4),t.lineTo(i+Math.cos(n)*r*.5,a+Math.sin(n)*r*.5),t.lineTo(i+Math.cos(n-.5)*4,a+Math.sin(n-.5)*4),t.closePath(),t.fill()}t.restore();let n=(1-J(i,.82,.95))*l;_g(t,d+s*1.5,o+s*1.7,d+s*2.6,o+s*1.7,sg,n,2.2);for(let e=0;e<4;e+=1){let n=-Math.PI/2+e/4*ig+i*1.2;t.save(),t.globalAlpha=.55*p*l,t.fillStyle=`#D6F2FF`,t.beginPath(),t.arc(d+Math.cos(n)*s*1.9,o+Math.sin(n)*s*1.9,1.8,0,ig),t.fill(),t.restore()}}}function Pg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.115,c=n*.46,l=.5,u=1-J(i,.95,1),d=Y(J(i,.02,.2)),f=i<.2?X(n*.16,c,d):c,p=i<l?Math.abs(Math.sin(i*46)):0,m=i>l?Math.sin(i*120)*2.2*(1-J(i,l,.72)):0;t.save(),t.translate(m,0),Z(t,f,o,s,a,{alpha:u,glow:i<l?.4+p*.7:0,glowColor:`#FF7A33`}),i<l&&(t.fillStyle=p>.4?`#FFE08A`:`#FF7A33`,t.beginPath(),t.arc(f+s*.45,o-s*1.05,2.4+p*1.8,0,ig),t.fill(),gg(t,f,o,s*(1.35+i*4%.4),`#FF7A33`,.5,1.6));let h=[{x:n*.24,y:r*.3},{x:n*.72,y:r*.28},{x:n*.76,y:r*.78},{x:n*.22,y:r*.8}],g=i>l?Y(J(i,l,.86))*34:0;if(h.forEach(e=>{let n=e.x-c,i=e.y-o,a=Math.hypot(n,i)||1;Z(t,e.x+n/a*g,e.y+i/a*g,r*.078,ag,{alpha:u*.95})}),i>=l){let e=J(i,l,.9);Q(t,c,o,s,Math.min(n,r*2)*.42,e,`#FF7A33`,.95,3.2),Q(t,c,o,s*.5,Math.min(n,r*2)*.3,e,`#FFD45E`,.95,2.6),Q(t,c,o,s*.3,Math.min(n,r*2)*.2,e,`#FFFFFF`,.9,2),vg(t,c,o,e,`#FF9A57`,22,46,2.8),vg(t,c,o,e,`#FFD45E`,14,30,2)}t.restore()}function Fg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.1,c=1-J(i,.95,1),l=n*.48,u=o+2,d=X(n*.08,n*.92,ug(J(i,.04,.9))),f=Math.abs(d-l)<s*2.4;Z(t,l,u,s*1.05,og,{alpha:c*.95,glow:.3}),f&&gg(t,l,u,s*1.85,og,.6*c,1.8,[3,4]);for(let e=1;e<=3;e+=1)Z(t,Math.max(n*.08,d-e*18),o+Math.sin((i*4+e)*1.4)*3,s*(1-e*.12),a,{alpha:(.24-e*.05)*c,ghost:!0});if(Z(t,d,o+Math.sin(i*18)*1.4,s,a,{alpha:(f?.5:.95)*c,ghost:f,glow:.6}),f){let e=cg(1-Math.abs(d-l)/(s*2.4));Q(t,l,u,s*1.2,s*2.8,e,`#E6DFFF`,.7,2)}}function Ig(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.105,c=.36,l=1-J(i,.95,1),u=n*.48,d=X(n*.1,u,lg(J(i,.04,c))),f={x:n*.84,y:r*.24},p={x:n*.84,y:r*.82};if(Z(t,f.x,f.y,r*.075,ag,{alpha:l}),Z(t,p.x,p.y,r*.075,ag,{alpha:l}),i<c)Z(t,d,o,s,a,{alpha:l,glow:.6});else{let e=Y(J(i,c,.82)),r=X(u,f.x-12,e),d=X(o,f.y+8,e),m=X(u,p.x-12,e),h=X(o,p.y-8,e);Q(t,u,o,s*.5,s*3.2,J(i,c,.6599999999999999),`#B6F7D9`,.9,2.4),vg(t,u,o,J(i,c,.76),a,14,30,2.2),t.save(),t.strokeStyle=mg(a,.45*(1-e)),t.lineWidth=1.6,t.beginPath(),t.moveTo(u,o),t.quadraticCurveTo(n*.62,o-12,f.x-16,f.y+8),t.moveTo(u,o),t.quadraticCurveTo(n*.62,o+12,p.x-16,p.y-8),t.stroke(),t.restore(),Z(t,r,d,s*.72,a,{alpha:l,glow:.7}),Z(t,m,h,s*.72,a,{alpha:l,glow:.7});let g=J(i,.78,.95);g>0&&(Q(t,f.x,f.y,6,28,g,a,.85,2),Q(t,p.x,p.y,6,28,g,a,.85,2),vg(t,f.x,f.y,g,a,8,20,1.8),vg(t,p.x,p.y,g,a,8,20,1.8))}}function Lg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.105,c=.36,l=1-J(i,.94,1),u=X(n*.84,n*.62,Y(J(i,.04,c))),d=n*.42,f=i<c?d:X(d,n*.24,Y(J(i,c,.86)));if(Z(t,u,o,s,a,{alpha:l,glow:.6}),Z(t,f,o-2,s*.95,ag,{alpha:l,glow:i>=c?.4:0}),i>=c){let e=J(i,c,.78);t.save(),t.strokeStyle=mg(a,.9*(1-e*.4)*l),t.lineWidth=3,t.lineCap=`round`;let r=n*.68,u=n*.3;t.beginPath(),t.moveTo(r,o-34),t.quadraticCurveTo(n*.5,o-58,u,o-22),t.stroke(),t.restore(),_g(t,n*.38,o-28,n*.28,o-16,a,(1-J(i,.7,.9))*l,2.2,6),Q(t,n*.62,o,s*.5,s*2.8,J(i,c,.64),`#D68BFF`,.9,2.4),vg(t,n*.52,o+14,e,a,10,24,2),t.save(),t.globalAlpha=.35*(1-J(i,.7,.9)),t.strokeStyle=ag,t.lineWidth=1.4,t.setLineDash([3,3]),t.beginPath(),t.moveTo(d,o+42),t.lineTo(d-26,o+42),t.stroke(),t.restore()}}function Rg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.085,c=.42,l=1-J(i,.94,1),u=X(n*.12,n*.86,ug(J(i,.04,.88))),d=i>c&&i<.72?1+Math.sin(J(i,c,.72)*Math.PI)*.45:1,f=n*.56,p=o-34+(i>c?Y(J(i,c,.82))*44:0),m=i>c?f+Y(J(i,c,.82))*28:f;Z(t,m,p,r*.085,ag,{alpha:l}),t.save(),t.globalAlpha=l,t.fillStyle=a;for(let e=0;e<10;e+=1){let n=e/10*ig+i*2,r=1.45*d*s;t.beginPath(),t.moveTo(u+Math.cos(n)*s*.85,o+Math.sin(n)*s*.85),t.lineTo(u+Math.cos(n+.22)*s*.9,o+Math.sin(n+.22)*s*.9),t.lineTo(u+Math.cos(n)*r,o+Math.sin(n)*r),t.closePath(),t.fill()}if(t.restore(),Z(t,u,o,s,a,{glow:.7}),i>=c){let e=J(i,c,.76);vg(t,f+12,p+20,e,`#DCFF66`,14,30,2),Q(t,f+12,p+20,6,30,e,a,.9,2.2),_g(t,m+18,p+6,m+42,p-10,a,(1-J(i,.72,.9))*l,2.3),_g(t,m+14,p+22,m+30,p+12,`#DCFF66`,(1-J(i,.72,.9))*.85*l,1.8,5)}}function zg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.095,c=1-J(i,.95,1),l={x:n*.1,y:r*.78},u={x:n*.5,y:o-4},d={x:n*.86,y:r*.34};Z(t,u.x,u.y,r*.13,`#8B95A8`,{alpha:.8*c}),Z(t,d.x,d.y,r*.08,ag,{alpha:c});let f=e=>{let t=n*.48,i=r*.96;return{x:(1-e)*(1-e)*l.x+2*(1-e)*e*t+e*e*d.x,y:(1-e)*(1-e)*l.y+2*(1-e)*e*i+e*e*d.y}},p=J(i,.05,.38);t.save(),t.strokeStyle=mg(a,.75*c),t.lineWidth=1.8,t.setLineDash([5,4]),t.beginPath();for(let e=0;e<=32*p;e+=1){let n=f(e/32);e===0?t.moveTo(n.x,n.y):t.lineTo(n.x,n.y)}if(t.stroke(),t.restore(),Z(t,l.x,l.y,s,a,{alpha:c*(i<.86?1:1-J(i,.86,.95)),glow:.5}),i>.4&&i<.86){let e=f(ug(J(i,.4,.84)));Z(t,e.x,e.y,s*.75,a,{alpha:c,glow:1})}if(i>.82){let e=J(i,.82,.98);Q(t,d.x,d.y,6,30,e,a,.9,2.4),vg(t,d.x,d.y,e,a,10,24,2)}}function Bg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.12,c=.42,l=1-J(i,.94,1),u=X(n*.12,n*.44,lg(J(i,.04,c))),d=n*.62,f=i<c?d:X(d,n*1.02,Y(J(i,c,.74)));if(i<.48&&(t.save(),t.globalAlpha=l,t.strokeStyle=mg(sg,.85),t.lineWidth=2.4,t.beginPath(),t.arc(d,o,s*1.7,0,ig),t.stroke(),t.fillStyle=mg(sg,.12),t.fill(),t.restore()),Z(t,f,o,s,ag,{alpha:l}),Z(t,u,o,s,a,{alpha:l,glow:.6}),i>=c){let e=J(i,c,.76);Q(t,n*.53,o,s*.6,s*4.4,e,a,.95,2.8),Q(t,n*.53,o,s*.4,s*2.8,e,`#FFFFFF`,.9,2),vg(t,n*.53,o,e,a,16,40,2.4),t.save(),t.strokeStyle=mg(sg,1-e),t.lineWidth=2;for(let r=0;r<6;r+=1){let i=-1.2+r*.48,a=s*1.6+Y(e)*34;t.beginPath(),t.moveTo(n*.53+Math.cos(i)*a,o+Math.sin(i)*a),t.lineTo(n*.53+Math.cos(i)*a+8,o+Math.sin(i)*a+6),t.stroke()}t.restore();let r=(1-J(i,.68,.88))*l;_g(t,n*.72,o-s*1.6,n*.94,o-s*1.6,a,r,2.6),_g(t,n*.72,o-s*2.25,n*.86,o-s*2.25,a,r*.7,1.8,5)}}function Vg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.1,c=.34,l=1-J(i,.94,1),u=X(n*.08,n*.36,lg(J(i,.04,c))),d={x:n*.5,y:o+6},f={x:n*.78,y:r*.28},p=i>.72?Y(J(i,.72,.9))*14:0;Z(t,d.x+p,d.y+p*.7,s,ag,{alpha:l,glow:i>c?.6:0}),Z(t,f.x,f.y,s*.95,ag,{alpha:l}),Z(t,u,o,s*.95,a,{alpha:l*(i<.8?1:1-J(i,.8,.94)),glow:.7});let m=(e,n,r,i,a,o)=>{if(!(a<=.01)){t.save(),t.globalAlpha=cg(a)*l,t.strokeStyle=`#A8DCFF`,t.lineWidth=2.6,t.lineJoin=`round`,t.beginPath(),t.moveTo(e,n);for(let a=1;a<=4;a+=1){let s=a/5,c=-(i-n),l=r-e,u=Math.hypot(c,l)||1,d=Math.sin(o*9+a*2.1)*10*(1-s*.5);t.lineTo(X(e,r,s)+c/u*d,X(n,i,s)+l/u*d)}t.lineTo(r,i),t.stroke(),t.strokeStyle=`#FFFFFF`,t.lineWidth=1.1,t.stroke(),t.restore()}};if(i>=c){Q(t,d.x,d.y,s*.5,s*3.2,J(i,c,.64),a,.9,2.4);let e=J(i,.42000000000000004,.66);e>0&&(m(d.x+s*.4,d.y-s*.4,f.x-Math.cos(e*Math.PI*.5)*s,f.y+Math.sin(e*Math.PI*.5)*s,1-J(i,.72,.9),i),Q(t,f.x,f.y,s*.4,s*3,J(i,.48,.8),`#A8DCFF`,.95,2.4),vg(t,f.x,f.y,J(i,.5,.82),`#A8DCFF`,12,26,2))}}function Hg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.115,c=n*.5,l=1-J(i,.95,1),u=Y(J(i,.14,.5));t.save(),t.globalAlpha=l*u;let d=t.createRadialGradient(c,o,4,c,o,Math.min(n,r*2)*.35);d.addColorStop(0,mg(`#3A1C5C`,.7)),d.addColorStop(.72,mg(`#5B3A82`,.34)),d.addColorStop(1,mg(`#3A1C5C`,0)),t.fillStyle=d,t.beginPath(),t.ellipse(c,o+8,Math.min(n*.38,120),Math.min(n*.38,120)*.5,0,0,ig),t.fill(),t.restore();for(let e=0;e<2;e+=1){let r=(i*1.4+e*.5)%1;Q(t,c,o,s*1.5,Math.min(n*.38,120),r,a,.6,2)}let f=u;[{x:n*.22,y:r*.34},{x:n*.78,y:r*.32},{x:n*.76,y:r*.76}].forEach(e=>{let n=e.x,a=e.y+f*8;Z(t,n,a,r*.085*(1+f*.08),ag,{alpha:l,glow:.3*f});let o=f*l*(1-J(i,.8,.94));for(let e=0;e<3;e+=1){let r=a+18+e*7+(i*24+e*4)%6;_g(t,n-8+e*8,r,n-8+e*8,r+8,`#C9A0FF`,o*(.8-e*.2),1.6,4)}_g(t,n+16,a-18,n+28,a-18,`#C9A0FF`,o*.8,1.8,4)}),Z(t,c,o,s,a,{alpha:l,glow:.8}),i>.45&&i<.82&&Q(t,c,o,s*.8,s*3.6,J(i,.45,.82),a,.55,2.2)}function Ug(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.11,c=.46,l=1-J(i,.95,1),u=n*.52,d=n*.14,f=lg(J(i,.05,c)),p=Y(J(i,c,.9)),m=i<c?X(d,u-s*1.5,f):X(u-s*1.5,n*.24,p);Z(t,u,o,s,a,{alpha:l,glow:i>c?.9:.4}),t.save(),t.globalAlpha=.75*l;let h=t.createLinearGradient(u-s,o-s,u+s,o+s);if(h.addColorStop(0,`rgba(255,255,255,0)`),h.addColorStop(.5,`rgba(255,255,255,0.75)`),h.addColorStop(1,`rgba(255,255,255,0)`),t.strokeStyle=h,t.lineWidth=3,t.beginPath(),t.moveTo(u-s*.5,o-s*.8),t.lineTo(u+s*.5,o+s*.8),t.stroke(),t.restore(),Z(t,m,o,r*.09,ag,{alpha:l,glow:i>c?.4:0}),i>=c){let e=J(i,c,.76);Q(t,u-s*.2,o,s*.5,s*3.4,e,`#EAF3FF`,.95,2.6),Q(t,u-s*.2,o,s*.3,s*2.2,e,a,.9,2),vg(t,u-s*.6,o,e,`#EAF3FF`,14,32,2.2);let r=J(i,c,.82);t.save(),t.globalAlpha=(1-r*.2)*l*.9,t.strokeStyle=`#FFFFFF`,t.lineWidth=2.4,t.beginPath(),t.moveTo(u-s,o),t.lineTo(X(u-s,m+12,Y(r)),o),t.stroke(),t.restore(),_g(t,n*.26,o+s*1.8,n*.14,o+s*1.8,`#EAF3FF`,(1-J(i,.72,.9))*l,2.2)}}function Wg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.09,c=.42,l=1-J(i,.95,1),u={x:n*.5,y:o};t.save(),t.globalAlpha=.9*l,t.fillStyle=`#3B4C66`,t.strokeStyle=`rgba(255,255,255,0.22)`,t.lineWidth=1.4;let d=r*.56;t.beginPath(),t.roundRect(u.x-7,u.y-d/2,14,d,5),t.fill(),t.stroke(),t.restore();let f={x:n*.84,y:o};Z(t,f.x,f.y,r*.08,ag,{alpha:l});let p;p=i<c?X(n*.08,u.x-7-s*1.15,lg(J(i,.04,c))):X(u.x+7+s*1.1,n*.8,Y(J(i,.45999999999999996,.82))),i>.38&&i<.45999999999999996?(Q(t,u.x-7-s,o,s*.5,s*2.8,J(i,.38,.52),`#FF8AC8`,.95,2.4),vg(t,u.x-7-s,o,J(i,.38,.54),a,12,26,2)):i>=.45999999999999996&&i<.6&&(Q(t,u.x+7+s*1.1,o,s*.5,s*2.8,J(i,.45999999999999996,.62),`#FFD6EC`,.95,2.4),vg(t,u.x+7+s*1.1,o,J(i,.45999999999999996,.62),`#FFD6EC`,12,26,2)),i>.38&&i<.9&&(t.save(),t.globalAlpha=.7*l,t.strokeStyle=a,t.lineWidth=1.8,t.setLineDash([4,4]),t.beginPath(),t.moveTo(u.x-7-s,o),t.quadraticCurveTo(u.x,o-r*.4,u.x+7+s,o),t.stroke(),t.restore()),(i<.38||i>.48)&&Z(t,p,o,s,a,{alpha:l,ghost:i>c&&i<.72,glow:.8})}function Gg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=n*.5,s=r*.54,c=r*.105,l=1-J(i,.95,1),u=i*Math.PI*6,d=ug(J(i,.1,.88));t.save(),t.globalAlpha=l,t.lineWidth=2.2;for(let e=0;e<3;e+=1){t.strokeStyle=mg(a,.55),t.beginPath();for(let r=0;r<=24;r+=1){let i=r/24,a=u+ig/3*e+i*2.6,l=X(Math.min(n*.4,130),c*1.1,i*(.35+d*.55)),f=o+Math.cos(a)*l,p=s+Math.sin(a)*l*.5;r===0?t.moveTo(f,p):t.lineTo(f,p)}t.stroke()}t.restore(),[{a:.2,color:ag,base:1},{a:2.2,color:og,base:.92},{a:4.1,color:ag,base:1},{a:5.3,color:ag,base:1.05}].forEach(e=>{let i=u*.55+e.a,a=Math.min(n*.4,130)*(1-d*.78)*e.base,c=o+Math.cos(i)*a,f=s+Math.sin(i)*a*.55;Z(t,c,f,r*.075,e.color,{alpha:l*.95})}),Z(t,o,s,c,a,{alpha:l,glow:.9});for(let e=0;e<3;e+=1)Q(t,o,s,c*1.3,c*3.8,(i*1.3+e*.33)%1,a,.5,1.8)}function Kg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=n*.5,s=1-J(i,.95,1),c=r*.105,l=J(i,.04,.24),u=Y(J(i,.4,.82)),d=X(o-24,o,u),f=i<.4?X(r*.5,r*1.08,lg(l)):X(r*.95,r*.44,u);if(i<.26&&Z(t,o-24,f,c,a,{alpha:s*(1-l*.5),glow:.4}),i>=.24&&i<.9){let e=J(i,.24,.5);if(Q(t,o-24,r*.88,c,c*4,e,`#FF7A1A`,.95,2.8),Q(t,o-24,r*.88,c*.5,c*2.6,e,`#FFD166`,.95,2.2),vg(t,o-24,r*.86,e,`#FF9A57`,18,40,2.6),i>=.4){let e=J(i,.4,.84);t.save(),t.globalAlpha=s*(1-J(i,.82,.94));for(let n=-1;n<=1;n+=2){let r=t.createLinearGradient(o,f,o+n*54,f-22);r.addColorStop(0,`rgba(255,209,102,0.8)`),r.addColorStop(1,`rgba(255,122,26,0)`),t.fillStyle=r,t.beginPath(),t.moveTo(d,f-c*.2),t.quadraticCurveTo(d+n*30,f-34-Math.sin(e*4)*5,d+n*56,f-12),t.quadraticCurveTo(d+n*30,f+6,d,f+c*.4),t.closePath(),t.fill()}t.restore()}i>=.5&&Z(t,d,f,c,a,{alpha:s*cg(J(i,.5,.64)),ghost:i<.62,glow:1,glowColor:`#FF7A1A`});for(let e=0;e<6;e+=1){let n=(i*2.2+e*.19)%1,a=o+Math.sin(e*2.1+i*8)*26,c=X(r*.85,r*.18,n);t.fillStyle=mg(`#FFD166`,(1-n)*.8*s),t.beginPath(),t.arc(a,c,2-n,0,ig),t.fill()}if(i>.78){let e=J(i,.78,.96);Q(t,d,f,c*.6,c*3.2,e,`#FFD166`,.9,2.4),Q(t,d,f,c*.4,c*2.2,e,`#FF7A1A`,.8,2)}}}function qg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.11,c=.32,l=1-J(i,.94,1),u=i<c?Y(J(i,.04,c)):ug(J(i,c,.86)),d=i<c?X(n*.12,n*.4,u):X(n*.4,n*.78,u),f=i<c?n*.56:X(n*.56,n*.78+s*1.9,u),p=i>=c&&i<.88,m=o+(i>.6?lg(J(i,.6,.88))*16:0);if(Z(t,f,m,s*.95,ag,{alpha:l}),Z(t,d,m,s,a,{alpha:l,glow:p?.8:.45}),p){let e=(d+f)/2,r=m-2;t.save(),t.globalAlpha=l,t.strokeStyle=mg(a,.9),t.lineWidth=2.4;for(let n=-1;n<=1;n+=1)t.beginPath(),t.moveTo(d+s*.7,m+n*7),t.quadraticCurveTo(e,r+n*12+Math.sin(i*30+n)*2,f-s*.7,m+n*7),t.stroke();t.fillStyle=mg(a,.85),t.beginPath(),t.ellipse(e,r,s*.55,s*.35,0,0,ig),t.fill(),t.restore(),Q(t,n*.59,o,s*.5,s*2.6,J(i,c,.5800000000000001),a,.85,2.2);let u=(1-J(i,.72,.9))*l;_g(t,d-s*1.2,o+s*1.75,d-s*2.3,o+s*1.75,a,u*.8,2)}}function Jg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.1,c=.36,l=1-J(i,.94,1),u=X(n*.1,n*.44,ug(J(i,.03,c))),d=i<c?n*.56:X(n*.56,n*.92,Y(J(i,c,.78)));if(Z(t,d,o,s,og,{alpha:l,glow:i>c?.7:.25+Math.sin(i*30)*.1}),Z(t,u,o,s,a,{alpha:l,glow:.5}),i>=c){let e=J(i,c,.6599999999999999);Q(t,n*.5,o,s*.5,s*3,e,`#FFC78A`,.95,2.4),vg(t,n*.5,o,e,`#FF7A18`,14,30,2.2);let r=(1-J(i,.72,.9))*l,u=n*.44+s,f=Math.min(n*.9,d-s);f>u+8&&_g(t,u,o-s*1.5,f,o-s*1.5,a,r,2.4);for(let e=0;e<3;e+=1){let r=(i*3+e*.3)%1,a=d-s*1.3-r*26;a<n*.46||(t.save(),t.globalAlpha=(1-r)*.7*l,t.strokeStyle=og,t.lineWidth=2,t.beginPath(),t.moveTo(a-5,o-6),t.lineTo(a,o),t.lineTo(a-5,o+6),t.stroke(),t.restore())}yg(t,d-s,o,1,0,28,og,.55*l,2.4)}}function Yg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.125,c=n*.48,l=.3,u=1-J(i,.94,1),d=X(n*.1,c,Y(J(i,.04,l))),f=i>l&&i<.64?Math.sin(i*190)*2.6*(1-J(i,l,.64)):0;t.save(),t.translate(f,f*.5);let p=i>l?Y(J(i,l,.82))*34:0;if([{x:n*.78,y:r*.28,a:-.9},{x:n*.2,y:r*.26,a:-2.3},{x:n*.82,y:r*.8,a:.7}].forEach(e=>{Z(t,e.x+Math.cos(e.a)*p,e.y+Math.sin(e.a)*p*.6,r*.078,ag,{alpha:u*.95})}),Z(t,d,o+(i>=l?2:0),s,a,{alpha:u,glow:i>=l?.8:.4}),i>=l){let e=J(i,l,.56);t.save(),t.globalAlpha=(1-J(i,.8,.94))*u,t.strokeStyle=`#CBA783`,t.lineWidth=2.2;for(let n=0;n<4;n+=1){let r=n/4*ig+.4,i=s*3.1*Y(e);t.beginPath(),t.moveTo(c+Math.cos(r)*s*.8,o+10+Math.sin(r)*s*.4),t.lineTo(c+Math.cos(r+.14)*i*.55,o+10+Math.sin(r+.14)*i*.3),t.lineTo(c+Math.cos(r-.1)*i,o+10+Math.sin(r-.1)*i*.42),t.stroke()}t.restore();let d=J(i,l,.82);for(let e=0;e<3;e+=1)Q(t,c,o+6,s*(.9+e*.3),Math.min(n,r*2)*(.3+e*.12),cg(d*1.2-e*.1),e===1?`#F3E6D4`:a,.9-e*.15,2.8-e*.4);vg(t,c,o+10,J(i,l,.7),a,18,40,2.4),_g(t,n*.62,o-26,n*.84,o-38,a,(1-J(i,.7,.88))*u,2.2)}t.restore()}function Xg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=n*.36,s=r*.54,c=r*.105,l=1-J(i,.95,1),u=.5+Math.sin(i*ig*2)*.5,d={x:o+52,y:s+12},f=.42,p=n*.96,m=i<f?X(p,d.x+32,lg(J(i,.06,f))):X(d.x+32,n*.82,Y(J(i,f,.86))),h=Math.min(n*.34,112);t.save(),t.globalAlpha=l;let g=t.createRadialGradient(o,s,h*.2,o,s,h);g.addColorStop(0,mg(a,.2+u*.08)),g.addColorStop(.86,mg(a,.08)),g.addColorStop(1,mg(a,0)),t.fillStyle=g,t.beginPath(),t.arc(o,s,h,0,ig),t.fill(),t.restore(),gg(t,o,s,h,mg(a,.55+u*.2),l,2),gg(t,o,s,h*.72,mg(a,.25),l,1.4,[3,5]),Z(t,o,s,c,a,{alpha:l,glow:.9});let _=i>f?Y(J(i,f,.78))*10:0;if(Z(t,d.x+_,d.y,r*.085,og,{alpha:l,glow:i>f?.6:.3}),Z(t,m,s-4,r*.085,ag,{alpha:l}),i>=f){let e=J(i,f,.74);Q(t,d.x+22,d.y,6,34,e,a,.95,2.6),Q(t,d.x+22,d.y,3,22,e,`#FFFFFF`,.9,2),vg(t,d.x+26,d.y,e,a,12,28,2);let n=J(i,f,.62);t.save(),t.globalAlpha=(1-J(i,.66,.86))*l,t.strokeStyle=a,t.lineWidth=2,t.setLineDash([4,4]),t.beginPath(),t.moveTo(o,s),t.lineTo(X(o,d.x,n),X(s,d.y,n)),t.stroke(),t.restore(),_g(t,d.x+_+14,d.y+20,d.x+_+26,d.y+20,og,(1-J(i,.72,.9))*l,1.8,5)}}function Zg(e){let{ctx:t,w:n,h:r,t:i,accent:a}=e,o=r*.54,s=r*.1,c=1-J(i,.95,1),l=J(i,.06,.36),u=J(i,.46,.76),d=n*.12,f={x:n*.52,y:r*.34},p={x:n*.66,y:r*.74};if(i<.36){let e=lg(l);Z(t,X(d,f.x-14,e),X(o,f.y,e),s*.8,a,{alpha:c,glow:.9})}else if(i<.46){let e=J(i,.36,.46);Z(t,X(f.x,n*1.06,lg(e)),X(f.y,f.y-20,e),s*.8,ag,{alpha:c*(1-e*.6)}),Q(t,f.x,f.y,6,34,J(i,.36,.52),`#FFF9B8`,.95,2.4),vg(t,f.x,f.y,J(i,.36,.54),a,12,28,2)}else{let e=lg(u);Z(t,X(d,p.x-14,e),X(o,p.y,e),s*.8,a,{alpha:c,glow:1}),i<.46&&Q(t,d,o,s*.6,s*2.8,J(i,.36,.5),a,.8,2)}if(Z(t,d,o,s,a,{alpha:c,glow:.6+(i>.36?.4:0)}),i>.36&&i<.86){let e=dg(i,.36,.86,.05);t.save(),t.globalAlpha=e,t.strokeStyle=a,t.lineWidth=2.2;let n=d,r=o-s*1.9;t.beginPath(),t.moveTo(n-5,r),t.lineTo(n+5,r),t.moveTo(n,r-5),t.lineTo(n,r+5),t.stroke(),t.restore()}if(i<.4&&Z(t,f.x,f.y,r*.078,ag,{alpha:c}),Z(t,p.x+(i>.74?Y(J(i,.74,.92))*46:0),p.y,r*.078,ag,{alpha:c*(i>.86?1-J(i,.86,.95)*.5:.95)}),i>.74){let e=J(i,.74,.95);Q(t,p.x,p.y,6,34,e,a,.95,2.6),vg(t,p.x,p.y,e,a,12,28,2)}}var Qg={balance:Sg,speed:Cg,heavy:wg,bouncer:Tg,shield:Eg,sniper:Dg,mini:Og,magnet:kg,booster:Ag,shockwave:jg,giant:Mg,freeze:Ng,bomber:Pg,ghost:Fg,splitter:Ig,reverse:Lg,spike:Rg,curve:zg,breaker:Bg,chain:Vg,gravity:Hg,mirror:Ug,blink:Wg,vortex:Gg,phoenix:Kg,glue:qg,relay:Jg,quake:Yg,aura:Xg,nova:Zg},$g={balance:`충격을 12% 증폭해 대등하게 튕겨 냅니다`,speed:`가장 빠르고 가장 멀리 미끄러집니다`,heavy:`무거운 몸으로 상대를 멀리 날립니다`,bouncer:`튕길 때마다 가속 · 최대 3연쇄`,shield:`첫 피격을 방패로 절반만 받습니다`,sniper:`벽 반사 예측선으로 정확히 조준합니다`,mini:`부딪힌 상대 속도의 18%를 훔칩니다`,magnet:`자기장이 적 스톤을 끌어당깁니다`,booster:`비행 중 한 번 1.55배 대시합니다`,shockwave:`첫 충돌 자리에서 충격파가 퍼집니다`,giant:`거대한 몸이 상대를 짓밟습니다`,freeze:`닿은 적을 얼려 다음 발사를 늦춥니다`,bomber:`멈춘 뒤 0.5초, 지연 폭발합니다`,ghost:`아군을 통과하며 미끄러집니다`,splitter:`첫 충돌에서 둘로 갈라져 공격합니다`,reverse:`적을 내 쪽으로 끌어옵니다`,spike:`스치기만 해도 25% 더 밀어냅니다`,curve:`휘어지는 궤적으로 뒤쪽을 노립니다`,breaker:`방벽·중량 스톤에 40% 더 강합니다`,chain:`가까운 다른 적에게 번개가 연쇄합니다`,gravity:`중력장이 적을 눌러 발사를 줄입니다`,mirror:`받은 충격의 70%를 되돌려 반격합니다`,blink:`장애물 직전 1회 도약합니다`,vortex:`주변 모든 스톤을 한곳에 모읍니다`,phoenix:`장외되어도 불꽃으로 한 번 부활합니다`,glue:`적에 붙어 함께 미끄러집니다`,relay:`아군에게 바통을 넘겨 1.3배로 쏩니다`,quake:`착지 지진으로 주변을 밀어냅니다`,aura:`3m 내 아군이 받는 넉백을 30% 줄입니다`,nova:`장외 성공 시 한 번 더 발사합니다`};Object.keys(Qg);var e_=class{raf=0;ctx=null;canvas=null;kind=``;start=0;width=0;height=0;get active(){return this.raf!==0}get currentKind(){return this.kind}get currentCanvas(){return this.canvas}startDemo(e,t){this.stop();let n=e.getContext(`2d`);if(!n)return;let r=e.getBoundingClientRect(),i=Math.max(200,Math.round(r.width||320)),a=Math.max(96,Math.round(r.height||128)),o=Math.min(2,(typeof window<`u`?window.devicePixelRatio:1)||1);if(e.width=Math.round(i*o),e.height=Math.round(a*o),n.setTransform(o,0,0,o,0,0),this.canvas=e,this.ctx=n,this.kind=Qg[t]?t:`balance`,this.width=i,this.height=a,typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){this.draw(.42);return}this.start=performance.now();let s=e=>{if(this.ctx!==n)return;let t=(e-this.start)%rg/rg;this.draw(t),this.raf=requestAnimationFrame(s)};this.raf=requestAnimationFrame(s)}draw(e){let t=this.ctx;if(!t)return;let n=Au(this.kind);t.clearRect(0,0,this.width,this.height),xg(t,this.width,this.height,n.accent),t.save(),(Qg[this.kind]??Sg)({ctx:t,w:this.width,h:this.height,t:e,accent:n.accent,ac:pg(n.accent)}),t.restore()}stop(){this.raf&&cancelAnimationFrame(this.raf),this.raf=0,this.ctx=null,this.canvas=null,this.kind=``}},t_=`stonearena-profile-v1`,n_=`stonearena-profile-card-v1`,r_=`stoneclash-formation-v1`,i_=Rf,a_=4.2,o_=e=>`./assets/icons/${e}.png`,s_=e=>`./assets/stones/${e}.png`,c_=`this.style.visibility="hidden"`,l_=e=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${e}</svg>`,u_=l_(`<path d="M12 3.4 19 6v6.1c0 4.4-3 7.5-7 8.9-4-1.4-7-4.5-7-8.9V6z"/><path d="m9.2 12.1 2 2 3.7-3.9"/>`),d_=l_(`<path d="M6.2 20.4c0-4.2 5.3-3.9 5.3-8 0-3.2-3.7-3-3.7-6 0-2.3 1.9-3.5 4.1-3.3"/><circle cx="16.4" cy="17.6" r="2.4"/>`),f_=l_(`<path d="M4 10.6 12 4l8 6.6V19a1 1 0 0 1-1 1h-4.4v-5.6H9.4V20H5a1 1 0 0 1-1-1z"/>`),p_=l_(`<path d="M4.2 8h15.6l-1.1 10.7a1.4 1.4 0 0 1-1.4 1.3H6.7a1.4 1.4 0 0 1-1.4-1.3z"/><path d="M8.6 8V6.4a3.4 3.4 0 0 1 6.8 0V8"/>`),m_=l_(`<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="3"/><path d="M12 1.6v3.2M12 19.2v3.2M1.6 12h3.2M19.2 12h3.2"/>`),h_=l_(`<path d="M14.4 5.6 8 12l6.4 6.4"/>`),g_=l_(`<rect x="4" y="3.8" width="9.2" height="13.4" rx="2" transform="rotate(-11 8.6 10.5)"/><rect x="9.6" y="6.6" width="9.6" height="13.6" rx="2"/>`),__=l_(`<path d="M7.6 4h8.8v3.4a4.4 4.4 0 0 1-8.8 0z"/><path d="M7.6 5.2H5.2v1.2a3 3 0 0 0 2.6 3M16.4 5.2h2.4v1.2a3 3 0 0 1-2.6 3M12 12v3.8M8.6 19.4h6.8"/>`),v_=l_(`<rect x="4.6" y="3.2" width="14.8" height="17.6" rx="2.4"/><path d="M8.2 8.4h7.6M8.2 12h7.6M8.2 15.6h4.8"/>`),y_=l_(`<path d="M4.4 9.4h3.1L12 5.6v12.8l-4.5-3.8H4.4z"/><path d="M15 9.2a4.2 4.2 0 0 1 0 5.6M17.6 6.8a7.8 7.8 0 0 1 0 10.4"/>`),b_=l_(`<path d="M4.4 9.4h3.1L12 5.6v12.8l-4.5-3.8H4.4z"/><path d="m15.2 9.6 4.4 4.8M19.6 9.6l-4.4 4.8"/>`),x_=l_(`<rect x="4" y="9.6" width="16" height="10.4" rx="2"/><path d="M3.2 6.4h17.6v3.2H3.2zM12 6.4v13.6"/><path d="M12 6.4c-1.7 0-3.8-.9-3.8-2.5 0-1.1 1-1.8 2-1.4 1.3.5 1.8 3.9 1.8 3.9zm0 0c1.7 0 3.8-.9 3.8-2.5 0-1.1-1-1.8-2-1.4-1.3.5-1.8 3.9-1.8 3.9z"/>`),S_=l_(`<path d="m9.6 5.8 6.2 6.2-6.2 6.2"/>`),C_=l_(`<path d="M12 19V5.4M6.4 11 12 5.4 17.6 11"/>`),w_=l_(`<path d="M8.4 3.6h7.2l4.8 4.8v7.2l-4.8 4.8H8.4L3.6 15.6V8.4z"/><circle cx="12" cy="12" r="2.4"/>`),T_=l_(`<rect x="4.6" y="10.4" width="14.8" height="10" rx="2.4"/><path d="M8.2 10.4V7.8a3.8 3.8 0 0 1 7.6 0v2.6"/><circle cx="12" cy="15.4" r="1.1"/>`),E_=l_(`<circle cx="12" cy="12" r="4.2"/><path d="M12 2.4v2.6M12 19v2.6M2.4 12h2.6M19 12h2.6M5.2 5.2l1.9 1.9M16.9 16.9l1.9 1.9M18.8 5.2l-1.9 1.9M7.1 16.9l-1.9 1.9"/>`),D_=l_(`<path d="M20 14.6A8.4 8.4 0 0 1 9.4 4a8.6 8.6 0 1 0 10.6 10.6z"/>`),O_=l_(`<path d="m12 3.6 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>`),k_=l_(`<path d="m5.4 12.6 4.2 4.2 9-9.4"/>`),A_=l_(`<path d="M7.4 18.4h9.4a3.6 3.6 0 0 0 .5-7.2 5.2 5.2 0 0 0-10.1-1.1 3.7 3.7 0 0 0 .2 8.3z"/>`),j_=l_(`<circle cx="12" cy="8.6" r="3.6"/><path d="M4.8 20.2a7.4 7.4 0 0 1 14.4 0"/>`),M_=l_(`<path d="M4.6 9.4A7.8 7.8 0 1 1 5 14.6"/><path d="M4.2 4.8v4.8h4.8"/>`),N_=l_(`<path d="M6.4 6.4l11.2 11.2M17.6 6.4 6.4 17.6"/>`),P_=(e,t)=>e+Math.random()*(t-e),F_=(e,t,n)=>Math.max(t,Math.min(n,e)),$=e=>Math.round(e).toLocaleString(`ko-KR`),I_=e=>({play:`#2563EB`,win:`#D97706`,knockout:`#7C3AED`,ability:`#0E9F6E`,upgrade:`#0891B2`,box:`#DB2777`})[e],L_=`stonearena-field-v1`,R_=`stonearena-daily-quests-v1`,z_=`stonearena-sfx-v1`,B_=`stonearena-theme-v1`,V_=`stonearena-shop-boxes-v1`,H_=`stonearena-update-drop-v1`,U_=44;function W_(){try{return localStorage.getItem(bh)}catch{return null}}function G_(e){let t=new Date(e),n=`${String(t.getHours()).padStart(2,`0`)}:${String(t.getMinutes()).padStart(2,`0`)}`,r=new Date;return t.getFullYear()===r.getFullYear()&&t.getMonth()===r.getMonth()&&t.getDate()===r.getDate()?n:`${t.getMonth()+1}월 ${t.getDate()}일 ${n}`}function K_(){try{return!!(localStorage.getItem(t_)||localStorage.getItem(L_)||localStorage.getItem(r_))}catch{return!1}}var q_=()=>{let e=window.location.hash.replace(/^#/,``);if(e)return e.split(`?`)[0]||`/`;let t=window.location.pathname;return(jh===`/`?t:t.startsWith(jh)?`/${t.slice(jh.length)}`:t).replace(/\/index\.html$/,`/`)},J_=()=>{let e=q_();return e===`/tactics`?`tactics`:e===`/shop`?`shop`:e===`/road`||e===`/rewards`?`road`:e===`/rules`?`rules`:e===`/account`?`account`:e===`/daily`||e===`/quests`?`daily`:e===`/box`?`road`:`home`},Y_=e=>{let t=e===`tactics`?`tactics`:e===`shop`?`shop`:e===`road`?`road`:e===`box`?`box`:e===`rules`?`rules`:e===`account`?`account`:e===`daily`?`daily`:``;return t?`#/${t}`:`#/`},X_=class{scene=new Ln;camera=new bo(42,1,.1,100);renderer;raycaster=new Wo;pointer=new z;boardPlane=new Fr(new B(0,1,0),-K.top);pointerWorld=new B;tmp=new B;bodies=[];editorBodies=[];previewBodies=[];root;stage;camGoal=new B(0,24,30);camLook=new B(0,0,0);lookNow=new B(0,0,0);cameraFramed=!1;lowPower=window.matchMedia(`(pointer: coarse)`).matches||(navigator.hardwareConcurrency??8)<=4;wallet;progress;roadSignature=``;theme=`light`;boxStage=null;boxSummary=null;boxTimers=[];shopBoxQueue=[];fallers=[];fx=[];effects=new bu;aimBounceLine;aimBounceRing;aimCurveLine;aimCurvePoints=new Float32Array(144);aimBouncePoints=[new B,new B,new B];crestTextures=new Map;floorMaterial;slabSideMaterial;slabEdgeMaterial;silverMaterial;silverDarkMaterial;playerLedMaterial;rivalLedMaterial;playerGlowMaterial;rivalGlowMaterial;sunLight;rimLight;ambientLight;hemiLight;fillLight;dailyBoard=fm(nm());stoneDemo=new e_;detailSignature=``;updateDropClaimed=``;dailyTick=-1;sfxOn=!0;sfxContext;musicGain;musicTimer=0;musicStep=0;musicPattern=[0,4,7,12,7,4,0,-5];musicChords=[0,5,7,3];tab=`home`;phase=`idle`;subtab=`place`;selectedKind=`balance`;selectedBody=null;dragBody=null;dragPointerId=-1;dragStart=new B;currentPull=new B;aimArrow;aimRing;lastTime=performance.now();coinTime=0;aiDelay=0;settleTime=0;shotActive=!1;shotBody=null;novaChainAvailable=!1;novaChainSpent=!1;turn=`player`;score=0;turnNumber=1;curveFlip=1;bodyId=1;formation=[];orbit=0;toastTimer=0;hudCount={player:-1,ai:-1};coinFace=`YOU`;contactMap;lk=new ch;tutorialState=Sh(null);tutorialLayer;localPristine;syncTimer=0;applyingCloud=!1;cloudBound=!1;lkEmail=``;adminMode=!1;realWallet=null;stoneModalKind=null;lockedOpen=!1;boxArtCache=new Map;card=Dm();cardDraft=Dm();constructor(e,t){this.root=t,this.stage=e.parentElement??document.body,this.tutorialState=Sh(W_()),this.localPristine=!K_(),this.card=this.loadCard(),this.wallet=this.loadWallet(),this.progress=this.loadProgress(),this.shopBoxQueue=this.loadShopBoxes(),this.dailyBoard=mm(nm(),this.loadDailyBoard()),this.saveDailyBoard(!0),this.updateDropClaimed=this.loadUpdateDrop(),this.sfxOn=this.loadSfx(),this.theme=this.loadTheme(),this.renderer=new gu({canvas:e,antialias:!0,alpha:!0}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,this.lowPower?1.25:1.75)),this.renderer.shadowMap.enabled=!this.lowPower,this.renderer.shadowMap.type=2,this.renderer.outputColorSpace=Be,this.renderer.toneMapping=4,this.renderer.toneMappingExposure=1,this.renderer.setClearColor(0,0),this.setupScene(),this.setupAim(),this.formation=this.loadFormation(),this.renderFormation(),this.setupUi(),this.applyTheme(this.theme,!1),this.setupAccount(),this.setupTutorial();let n=window.location.pathname===`/play`&&new URLSearchParams(window.location.search).get(`mode`)===`battle`;if(this.setTab(J_()),n&&this.startMatch(),this.resize(),window.addEventListener(`resize`,()=>this.resize()),typeof ResizeObserver<`u`){new ResizeObserver(()=>this.resize()).observe(this.stage);let e=this.root.querySelector(`.tactics-panel`);e&&new ResizeObserver(()=>{this.tab===`tactics`&&this.layoutCamera()}).observe(e)}window.addEventListener(`popstate`,()=>this.setTab(J_())),window.addEventListener(`keydown`,e=>{e.key===`Escape`&&this.tab===`box`?(e.preventDefault(),this.closeBoxStage()):e.key===`Escape`&&this.stoneModalKind&&(e.preventDefault(),this.closeStoneModal())}),e.addEventListener(`pointerdown`,e=>this.onPointerDown(e)),e.addEventListener(`pointermove`,e=>this.onPointerMove(e)),e.addEventListener(`pointerup`,e=>this.onPointerUp(e)),e.addEventListener(`pointercancel`,e=>this.onPointerUp(e)),e.addEventListener(`dblclick`,e=>this.onDoubleClick(e)),e.addEventListener(`contextmenu`,e=>this.onContextMenu(e)),requestAnimationFrame(this.frame)}setupScene(){this.scene.background=null;let e=new Cs(this.renderer),t=new _u;this.scene.environment=e.fromScene(t,.04).texture,this.scene.environmentIntensity=.55,t.dispose(),e.dispose(),this.effects.mesh.renderOrder=4,this.scene.add(this.effects.mesh),this.ambientLight=new Eo(16777215,.34),this.scene.add(this.ambientLight),this.hemiLight=new so(16054271,13884390,.34),this.scene.add(this.hemiLight),this.sunLight=new To(16644854,1.55),this.sunLight.position.set(-14,30,19),this.sunLight.castShadow=!0,this.sunLight.shadow.mapSize.set(2048,2048),this.sunLight.shadow.camera.left=-22,this.sunLight.shadow.camera.right=22,this.sunLight.shadow.camera.top=28,this.sunLight.shadow.camera.bottom=-28,this.sunLight.shadow.camera.near=6,this.sunLight.shadow.camera.far=90,this.sunLight.shadow.bias=-5e-4,this.sunLight.shadow.normalBias=.02,this.sunLight.shadow.radius=4,this.scene.add(this.sunLight),this.rimLight=new To(14674431,.85),this.rimLight.position.set(9,16,-26),this.scene.add(this.rimLight),this.fillLight=new To(15660031,.3),this.fillLight.position.set(18,12,12),this.scene.add(this.fillLight),this.floorMaterial=new ka({map:this.floorTexture(!1),color:16777215,roughness:.54,metalness:.01,clearcoat:this.lowPower?.1:.2,clearcoatRoughness:.52,envMapIntensity:.2}),this.slabSideMaterial=new ka({color:15397371,roughness:.42,metalness:.02,clearcoat:.35,clearcoatRoughness:.34}),this.slabEdgeMaterial=new Oa({color:13228266,roughness:.34,metalness:.5,envMapIntensity:1.05});let n=new U(new Mi(K.width,.72,K.depth),[this.slabSideMaterial,this.slabSideMaterial,this.floorMaterial,this.slabEdgeMaterial,this.slabSideMaterial,this.slabSideMaterial]);if(n.position.y=K.top-.36,n.receiveShadow=!0,n.castShadow=!0,this.scene.add(n),this.silverMaterial=new Oa({color:15660027,metalness:.32,roughness:.3,envMapIntensity:1.05}),this.silverDarkMaterial=new Oa({color:13096166,metalness:.45,roughness:.42,envMapIntensity:1.05}),this.playerLedMaterial=new Oa({color:4028632,emissive:3107792,emissiveIntensity:.5,roughness:.42,metalness:.1}),this.rivalLedMaterial=new Oa({color:14266722,emissive:13081151,emissiveIntensity:.45,roughness:.42,metalness:.14}),this.playerGlowMaterial=new Ur({color:9290474,transparent:!0,opacity:.12,blending:2,depthWrite:!1}),this.rivalGlowMaterial=new Ur({color:15257498,transparent:!0,opacity:.1,blending:2,depthWrite:!1}),this.buildArenaFrame(),this.buildCourtLines(),this.buildCenterMark(),this.buildZoneRails(),!this.lowPower){let e=document.createElement(`canvas`);e.width=256,e.height=256;let t=e.getContext(`2d`);if(t){let e=t.createRadialGradient(128,128,20,128,128,126);e.addColorStop(0,`rgba(24,38,62,0.42)`),e.addColorStop(.6,`rgba(24,38,62,0.2)`),e.addColorStop(1,`rgba(24,38,62,0)`),t.fillStyle=e,t.fillRect(0,0,256,256)}let n=new Oi(e),r=new U(new pa(56,70),new Ur({map:n,transparent:!0,depthWrite:!1}));r.rotation.x=-Math.PI/2,r.position.y=-1.16,this.scene.add(r);let i=new U(new pa(78,96),new Ur({map:n,transparent:!0,opacity:.42,depthWrite:!1}));i.rotation.x=-Math.PI/2,i.position.y=-1.2,this.scene.add(i)}}buildArenaFrame(){let e=K.width/2,t=K.depth/2,n=.52,r=K.top+.08,i=K.top-.7,a=r-i,o=(r+i)/2,s=(e,t,n,r,i,a,o)=>{let s=new U(new Mi(e,t,n),o);return s.position.set(r,i,a),s.castShadow=!0,s.receiveShadow=!0,this.scene.add(s),s},c=new Oa({color:13885682,metalness:.26,roughness:.42,envMapIntensity:1}),l=(e,t,n,r)=>{let i=new U(new Mi(e,a,t),[c,c,this.silverMaterial,c,c,c]);i.position.set(n,o,r),i.castShadow=!0,i.receiveShadow=!0,this.scene.add(i)};l(K.width+n*2,n,0,t+n/2),l(K.width+n*2,n,0,-t-n/2),l(n,K.depth+n*2,e+n/2,0),l(n,K.depth+n*2,-e-n/2,0);let u=new Oa({color:16777215,metalness:.16,roughness:.22,envMapIntensity:1.15}),d=.02;s(K.width+n*2-.24,d,.35,0,r+d/2,t+n/2,u),s(K.width+n*2-.24,d,.35,0,r+d/2,-t-n/2,u),s(.35,d,K.depth+n*2-.24,e+n/2,r+d/2,0,u),s(.35,d,K.depth+n*2-.24,-e-n/2,r+d/2,0,u);let f=new Oa({color:12767716,metalness:.3,roughness:.5});s(K.width+n*2-.28,.01,.02,0,r+d+.003,t+n/2,f),s(K.width+n*2-.28,.01,.02,0,r+d+.003,-t-n/2,f),s(.02,.01,K.depth+n*2-.28,e+n/2,r+d+.003,0,f),s(.02,.01,K.depth+n*2-.28,-e-n/2,r+d+.003,0,f);let p=new Oa({color:14202483,metalness:.9,roughness:.28,emissive:12160835,emissiveIntensity:.16,envMapIntensity:1.2}),m=.026;s(K.width-.5,.008,m,0,r+d+.005,t-.12,p),s(K.width-.5,.008,m,0,r+d+.005,-t+.12,p),s(m,.008,K.depth-.5,e-.12,r+d+.005,0,p),s(m,.008,K.depth-.5,-e+.12,r+d+.005,0,p);let h=new Oa({color:16382975,metalness:.2,roughness:.24,envMapIntensity:1.1});s(K.width,.016,.04,0,K.top+.008,t-.02,h),s(K.width,.016,.04,0,K.top+.008,-t+.02,h),s(.04,.016,K.depth,e-.02,K.top+.008,0,h),s(.04,.016,K.depth,-e+.02,K.top+.008,0,h);let g=(e,t,n,i,a)=>{s(e,.01,t,n,r+.008,i,a?this.playerLedMaterial:this.rivalLedMaterial)};for(let r of[1,-1]){let i=r*(e+n/2);g(.05,t-.9,i,t/2,!0),g(.05,t-.9,i,-t/2,!1)}g(K.width-.9,.05,0,t+n/2,!0),g(K.width-.9,.05,0,-t-n/2,!1)}buildZoneRails(){let e=(e,t,n,r,i)=>{let a=new U(new Mi(Math.max(.06,Math.abs(n-e)),.01,Math.max(.06,Math.abs(r-t))),i?this.playerLedMaterial:this.rivalLedMaterial);a.position.set((e+n)/2,K.top+.006,(t+r)/2),this.scene.add(a)},t=(t,n,r)=>{e(-q.x,t,q.x,t,r),e(-q.x,n,q.x,n,r),e(-q.x,t,-q.x,n,r),e(q.x,t,q.x,n,r)};t(q.zNear,q.zFar,!0),t(-q.zNear,-q.zFar,!1)}buildCourtLines(){let e=new Oa({color:12110818,roughness:.5,metalness:.05,emissive:9415112,emissiveIntensity:.22}),t=new Oa({color:4028632,roughness:.45,metalness:.08,emissive:3107792,emissiveIntensity:.3}),n=new Oa({color:14202483,roughness:.34,metalness:.7,emissive:12160835,emissiveIntensity:.14}),r=K.top+.003,i=.1;for(let t=1;t<8;t+=1){let n=-K.width/2+K.width/8*t,a=new U(new Mi(i,.006,K.depth),e);a.position.set(n,r,0),a.receiveShadow=!0,this.scene.add(a)}for(let t=1;t<12;t+=1){let n=-K.depth/2+K.depth/12*t,a=new U(new Mi(K.width,.006,i),e);a.position.set(0,r,n),a.receiveShadow=!0,this.scene.add(a)}let a=new U(new Mi(K.width,.007,.11),t);a.position.set(0,r+.002,0),this.scene.add(a);let o=new U(new Mi(K.width,.006,.026),n);o.position.set(0,r+.002,.12),this.scene.add(o)}buildCenterMark(){let e=new U(new pa(1.5,1.5),new Ur({map:this.emblemTexture(!1),transparent:!0,opacity:.4,depthWrite:!1,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));e.rotation.x=-Math.PI/2,e.position.set(0,K.top+.004,0),this.scene.add(e)}emblemTexture(e){let t=document.createElement(`canvas`);t.width=256,t.height=256;let n=t.getContext(`2d`);n.clearRect(0,0,256,256);let r=e?`#d8b673`:`#cba85f`;n.strokeStyle=r,n.fillStyle=r,n.lineWidth=11,n.lineJoin=`round`,n.lineCap=`round`,n.beginPath(),n.moveTo(128,34),n.lineTo(196,66),n.lineTo(196,132),n.lineTo(128,214),n.lineTo(60,132),n.lineTo(60,66),n.closePath(),n.stroke();for(let e=0;e<3;e+=1){let t=84+e*26;n.beginPath(),n.moveTo(92,t),n.lineTo(128,t+20),n.lineTo(164,t),n.stroke()}let i=new Oi(t);return i.colorSpace=Be,i.anisotropy=this.renderer.capabilities.getMaxAnisotropy(),i}floorTexture(e){let t=1080,n=1620,r=document.createElement(`canvas`);r.width=t,r.height=n;let i=r.getContext(`2d`),a=i.createLinearGradient(0,0,t*.35,n);a.addColorStop(0,e?`#F7FAFF`:`#FFFFFF`),a.addColorStop(.55,e?`#F2F6FD`:`#FBFDFF`),a.addColorStop(1,e?`#EAF1FB`:`#F4F8FE`),i.fillStyle=a,i.fillRect(0,0,t,n);let o=i.createLinearGradient(t,0,0,n);o.addColorStop(0,`rgba(196,214,236,0.12)`),o.addColorStop(.5,`rgba(226,236,249,0.02)`),o.addColorStop(1,`rgba(196,214,236,0.14)`),i.fillStyle=o,i.fillRect(0,0,t,n);for(let e=0;e<18;e+=1){let e=P_(-60,1140),t=P_(-60,1680),n=P_(160,340),r=i.createRadialGradient(e,t,0,e,t,n);r.addColorStop(0,`rgba(214,228,245,${.03+Math.random()*.025})`),r.addColorStop(1,`rgba(255,255,255,0)`),i.fillStyle=r,i.fillRect(e-n,t-n,n*2,n*2)}for(let e=0;e<1400;e+=1)i.fillStyle=Math.random()>.5?`rgba(255,255,255,${Math.random()*.05})`:`rgba(176,196,220,${Math.random()*.035})`,i.fillRect(Math.random()*t,Math.random()*n,1.4,1.4);i.save(),i.translate(t/2,n/2),i.rotate(-.38);let s=(e,r,a)=>{let o=-669.6,s=t*1.24,c=i.createLinearGradient(o,0,669.6,0),l=e=>(e*s-o)/s;c.addColorStop(0,`rgba(210,226,246,0)`),c.addColorStop(Math.max(0,l(e-r)),`rgba(210,226,246,0)`),c.addColorStop(l(e),`rgba(198,218,242,${a})`),c.addColorStop(Math.min(1,l(e+r)),`rgba(210,226,246,0)`),c.addColorStop(1,`rgba(210,226,246,0)`),i.fillStyle=c,i.fillRect(-1080,-1620,t*2,n*2)};s(-.06,.12,.16),s(.34,.04,.1),i.restore(),i.fillStyle=`rgba(206,224,246,0.2)`,i.fillRect(0,n/2-26,t,52),i.strokeStyle=`rgba(203,168,95,0.55)`,i.lineWidth=2.4,i.strokeRect(12,12,1056,1596),i.strokeStyle=`rgba(148,175,208,0.32)`,i.lineWidth=1.4,i.strokeRect(24,24,1032,1572);let c=(e,t,n)=>{i.fillStyle=n,i.fillRect(e.left,e.top,e.width,e.height),i.strokeStyle=t,i.lineWidth=4.2,i.strokeRect(e.left,e.top,e.width,e.height),i.save(),i.globalAlpha=.42,i.lineWidth=1.2,i.strokeRect(e.left+9,e.top+9,e.width-18,e.height-18),i.globalAlpha=.85,i.lineWidth=5;for(let[t,n,r,a]of[[e.left+9,e.top+9,1,1],[e.left+e.width-9,e.top+9,-1,1],[e.left+9,e.top+e.height-9,1,-1],[e.left+e.width-9,e.top+e.height-9,-1,-1]])i.beginPath(),i.moveTo(t+r*34,n),i.lineTo(t,n),i.lineTo(t,n+a*34),i.stroke();i.restore()};c(Gf(t,n,q.zNear,q.zFar),`rgba(61,120,216,0.95)`,`rgba(122,166,226,0.07)`),c(Gf(t,n,-q.zFar,-q.zNear),`rgba(203,168,95,0.9)`,`rgba(226,199,140,0.06)`),i.save(),i.font=`700 27px system-ui, sans-serif`,i.textAlign=`center`;let l=i;l.letterSpacing=`7px`,i.globalAlpha=.62,i.fillStyle=`#3D78D8`,i.fillText(`YOUR SIDE`,t/2,1580),i.fillStyle=`#B08E4C`,i.fillText(`RIVAL SIDE`,t/2,62),i.restore();for(let[e,r,a,o]of[[0,0,0,1],[0,n,0,1619],[0,0,1,0],[t,0,1079,0]]){let s=i.createLinearGradient(e,r,e+(a-e)*78,r+(o-r)*78);s.addColorStop(0,`rgba(154,178,206,0.16)`),s.addColorStop(1,`rgba(154,178,206,0)`),i.fillStyle=s,i.fillRect(0,0,t,n)}let u=i.createRadialGradient(t/2,n/2,n*.3,t/2,n/2,n*.74);u.addColorStop(0,`rgba(0,0,0,0)`),u.addColorStop(1,e?`rgba(30,42,60,0.1)`:`rgba(150,172,200,0.06)`),i.fillStyle=u,i.fillRect(0,0,t,n);let d=new Oi(r);return d.colorSpace=Be,d.anisotropy=this.renderer.capabilities.getMaxAnisotropy(),d}contactTexture(){let e=document.createElement(`canvas`);e.width=128,e.height=128;let t=e.getContext(`2d`),n=t.createRadialGradient(64,64,2,64,64,64);n.addColorStop(0,`rgba(15,23,42,0.32)`),n.addColorStop(.5,`rgba(15,23,42,0.12)`),n.addColorStop(1,`rgba(15,23,42,0)`),t.fillStyle=n,t.fillRect(0,0,128,128);let r=new Oi(e);return r.colorSpace=Be,r}crestTexture(e){let t=this.crestTextures.get(e);if(t)return t;let n=new ao().load(Ph(e));return n.colorSpace=Be,n.anisotropy=this.renderer.capabilities.getMaxAnisotropy(),n.minFilter=c,this.crestTextures.set(e,n),n}setupAim(){this.aimArrow=new Xo(new B(0,0,1),new B,1,2450411,.45,.22),this.aimArrow.visible=!1,this.scene.add(this.aimArrow),this.aimRing=new U(new ma(.7,.77,32),new Ur({color:2450411,transparent:!0,opacity:.55,side:2})),this.aimRing.rotation.x=-Math.PI/2,this.aimRing.visible=!1,this.scene.add(this.aimRing);let e=new jr().setFromPoints(this.aimBouncePoints);this.aimBounceLine=new Ti(e,new Na({color:16735342,dashSize:.5,gapSize:.32,transparent:!0,opacity:.95})),this.aimBounceLine.visible=!1,this.aimBounceLine.computeLineDistances(),this.scene.add(this.aimBounceLine),this.aimBounceRing=new U(new ma(.32,.4,28),new Ur({color:16735342,transparent:!0,opacity:.9,side:2,depthWrite:!1})),this.aimBounceRing.rotation.x=-Math.PI/2,this.aimBounceRing.visible=!1,this.scene.add(this.aimBounceRing);let t=new jr;t.setAttribute(`position`,new gr(this.aimCurvePoints,3)),t.setDrawRange(0,0),this.aimCurveLine=new Ti(t,new Na({color:16751288,dashSize:.42,gapSize:.26,transparent:!0,opacity:.95,toneMapped:!1})),this.aimCurveLine.visible=!1,this.aimCurveLine.frustumCulled=!1,this.scene.add(this.aimCurveLine)}setupUi(){this.root.innerHTML=`
      <div class="app-shell">
        <header class="pc-header">
          <button class="pc-brand" data-tab="home" aria-label="Stone Arena 홈">
            <span class="pc-mark">${w_}</span>
            <b>Stone Arena</b>
          </button>
          <nav class="pc-nav" aria-label="화면 이동">
            <button class="pc-tab is-active" data-tab="home">홈</button>
            <button class="pc-tab" data-tab="tactics">전술</button>
            <button class="pc-tab" data-tab="shop">상점</button>
          </nav>
          <div class="pc-right">
            <div class="purse">
              <button class="chip chip-gold" data-tab="shop" aria-label="골드">${Ih}<b data-wallet="gold">0</b></button>
              <button class="chip chip-token" data-tab="shop" aria-label="토큰">${Lh}<b data-wallet="tokens">0</b></button>
              <button class="chip chip-card" data-action="open-collection" aria-label="스톤 카드">${g_}<b data-wallet="cards">0</b></button>
            </div>
            <div class="tools">
              <button class="icon-btn account-btn" data-tab="account" data-account-btn aria-label="LK 계정 로그인">${A_}<i class="account-dot" data-account-dot></i></button>
              <button class="icon-btn" data-tab="road" aria-label="보상 및 레벨">${x_}</button>
              <button class="icon-btn" data-tab="rules" aria-label="게임 규칙">${v_}</button>
              <button class="icon-btn" data-theme-toggle data-action="toggle-theme" aria-label="다크 모드로 전환">${D_}</button>
              <button class="icon-btn" data-action="toggle-sound" data-sound-toggle aria-label="효과음">${y_}</button>
            </div>
          </div>
        </header>

        <main class="screens">
          <section class="screen screen-home is-active" data-screen="home">
            <header class="topbar">
              <div class="brand">
                <h1>Stone Arena</h1>
              </div>
              <div class="purse">
                <button class="chip chip-gold" data-tab="shop" aria-label="골드">${Ih}<b data-wallet="gold">0</b></button>
                <button class="chip chip-token" data-tab="shop" aria-label="토큰">${Lh}<b data-wallet="tokens">0</b></button>
              </div>
              <div class="tools">
                <button class="icon-btn account-btn" data-tab="account" data-account-btn aria-label="LK 계정 로그인">${A_}<i class="account-dot" data-account-dot></i></button>
                <button class="icon-btn" data-tab="road" aria-label="보상 및 레벨">${x_}</button>
                <button class="icon-btn" data-tab="rules" aria-label="게임 규칙">${v_}</button>
                <button class="icon-btn" data-theme-toggle data-action="toggle-theme" aria-label="다크 모드로 전환">${D_}</button>
                <button class="icon-btn" data-action="toggle-sound" data-sound-toggle aria-label="효과음">${y_}</button>
              </div>
            </header>

            <div class="home-rail">
              <button class="field-card" data-tab="road" aria-label="보상 및 레벨">
                <span class="fc-head">
                  <b class="fc-field">필드 <span data-field>1</span></b>
                  <span class="fc-sep">·</span>
                  <span class="fc-count" data-pass-count>0 / 500</span>
                  <span class="fc-lv" data-reward-level>Lv.1</span>
                  <span class="fc-box" data-box-badge>상자 0</span>
                  <span class="fc-link">보상 ${S_}</span>
                </span>
                <span class="fc-bar"><i data-pass-meter></i></span>
                <span class="fc-foot">
                  <span>필드 스코어</span><b data-field-score>0</b>
                </span>
              </button>

              <section class="rail-deck">
                <div class="rail-deck-head">
                  <b data-deck-name>진형 A · 평균 Lv.1</b>
                  <button data-tab="tactics">전술 편집 ${S_}</button>
                </div>
                <div class="deck-stones" data-deck-stones></div>
              </section>

              <div class="home-bottom">
                <button class="play-btn" data-action="start-match">
                  <span class="play-label">플레이</span>
                  <span class="play-meta">클래식 · <b data-deck-count>5/10</b></span>
                </button>
                <button class="daily-btn" data-tab="daily" aria-label="일일 퀘스트">
                  <span class="daily-dot" data-daily-badge></span>
                  <span class="daily-ico" aria-hidden="true">${x_}</span><span>일일 퀘스트</span><em data-daily-timer>자정까지 —</em>
                </button>
              </div>
            </div>
          </section>

          <section class="screen screen-daily" data-screen="daily">
            <div class="page daily-page">
              <header class="page-head">
                <button class="back-btn" data-tab="home" aria-label="홈으로">${h_}<span>홈</span></button>
                <div>
                  <h2>일일 퀘스트</h2>
                  <p>매일 자정(KST)에 새 퀘스트 5개가 열립니다</p>
                </div>
                <span class="road-head-fs">완료 <b data-quest-done>0/5</b></span>
              </header>
              <section class="quest-summary card">
                <div class="qs-copy">
                  <b data-quest-summary-title>오늘의 퀘스트 5개</b>
                  <p data-quest-summary-note>목표를 달성하면 받기 버튼이 열립니다</p>
                </div>
                <span class="qs-reset" data-quest-reset-long>자정 리셋까지 —</span>
              </section>
              <ol class="quest-list" data-quest-list></ol>
              <p class="quest-foot">받은 보상은 바로 지갑에 들어갑니다 · 진행도는 경기·능력·업그레이드·상자에서 실시간으로 쌓입니다</p>
            </div>
          </section>

          <section class="screen screen-tactics" data-screen="tactics">
            <header class="tactics-top">
              <div class="brand"><h1>전술</h1><p>아군 진영에 스톤을 배치하세요</p></div>
              <div class="purse">
                <span class="chip chip-gold">${Ih}<b data-wallet="gold">0</b></span>
                <span class="chip chip-token">${Lh}<b data-wallet="tokens">0</b></span>
              </div>
            </header>
            <aside class="tactics-panel">
              <header class="rail-title">
                <h2>전술</h2>
                <p>아군 진영에 스톤을 배치하세요</p>
              </header>
              <div class="subtabs">
                <button class="subtab is-active" data-subtab="place">배치</button>
                <button class="subtab" data-subtab="stones">스톤</button>
              </div>
              <div class="subview" data-subview="place">
                <div class="panel-head"><span>아레나 배치</span><b class="formation-count">0 / 10</b></div>
                <div class="meter-track"><i></i></div>
                <button class="place-picked" data-subtab="stones" aria-label="배치할 스톤 변경">
                  <img class="picked-portrait" data-picked-portrait src="./assets/stones/balance.png" alt="" onerror='${c_}' />
                  <span class="picked-copy"><small>배치할 스톤</small><b data-picked-name>밸런스</b><small class="picked-state" data-picked-state>배치 가능</small></span>
                  <em>변경</em>
                </button>
                <div class="tactics-actions">
                  <button class="small-btn" data-action="random-fill">랜덤 10개</button>
                  <button class="small-btn" data-action="save-formation">진형 저장</button>
                  <button class="small-btn" data-action="clear-formation">전체 제거</button>
                </div>
                <div class="formation-list" data-formation-list></div>
                <p class="panel-hint">아군 진영을 눌러 스톤을 놓고, 드래그로 옮기세요. 아래 목록의 ×로 스톤을 하나씩 뺄 수 있습니다.</p>
                <p class="deck-note" data-deck-note>스톤 10개를 모두 배치해 주세요 (현재 0/10)</p>
                <button class="start-btn" data-action="start-match">전투 시작 ${S_}</button>
              </div>
              <div class="subview" data-subview="stones" hidden>
                <div class="collection-head"><span>스톤 도감</span><span class="collection-count" data-collection-count>0장</span></div>
                <div class="collection" data-collection></div>
              </div>
            </aside>
          </section>

          <section class="screen screen-shop" data-screen="shop">
            <div class="page">
              <header class="page-head">
                <div>
                  <h2>상점</h2>
                  <p>토큰으로 스톤 카드를 모으세요</p>
                </div>
                <div class="purse">
                  <span class="chip chip-gold">${Ih}<b data-wallet="gold">0</b></span>
                  <span class="chip chip-token">${Lh}<b data-wallet="tokens">0</b></span>
                </div>
              </header>
              <section class="update-drop" data-update-drop>
                <article class="update-product card">
                  <img class="update-icon ui-ico" src="${Fh(`box-chest.png`)}" alt="" draggable="false" />
                  <div class="update-copy">
                    <b>업데이트 기념 무료 상자</b>
                    <p data-update-note>v${_p} 업데이트 기념 · 이번 버전에서 1회 무료</p>
                  </div>
                  <button class="update-free" data-action="claim-update-box" data-update-box><b>무료 (1회)</b><small>5번 눌러 등급 UP</small></button>
                </article>
              </section>
              <section class="exchange card">
                <div class="exchange-copy">
                  <span class="panel-kicker">골드 환전</span>
                  <p>100 골드 = 1 토큰</p>
                  <small>골드는 전투 승리와 보상 상자로 모을 수 있습니다.</small>
                </div>
                <div class="exchange-actions">
                  <button class="gold-btn" data-tokens="5">5 토큰<small>500 골드</small></button>
                  <button class="gold-btn" data-tokens="10">10 토큰<small>1,000 골드</small></button>
                  <button class="gold-btn" data-tokens="25">25 토큰<small>2,500 골드</small></button>
                </div>
              </section>
              <section class="shop-block">
                <header class="block-head">
                  <div class="block-copy"><b>보상 상자</b><p>사면 개봉 무대로 바로 이동합니다 · 5번 눌러 등급을 올립니다</p></div>
                </header>
                <div class="shop-grid" data-box-grid></div>
                <button class="pending-box" data-action="open-shop-box" data-shop-box hidden>미개봉 상자 <b data-shop-box-count>0</b>개 · 열기</button>
              </section>
              <section class="shop-block">
                <header class="block-head">
                  <div class="block-copy"><b>스톤 잠금 해제</b><p>랜덤 해금이 가장 저렴하고, 원하는 스톤을 콕 집으면 조금 더 듭니다</p></div>
                </header>
                <div class="unlock-grid" data-unlock-grid></div>
              </section>
              <section class="shop-block">
                <header class="block-head">
                  <div class="block-copy"><b>카드 · 보물</b><p>스톤 카드와 골드를 토큰으로 삽니다</p></div>
                </header>
                <div class="shop-grid" data-shop-grid></div>
              </section>
            </div>
          </section>

          <section class="screen screen-road" data-screen="road">
            <div class="page rewards-page">
              <header class="page-head">
                <button class="back-btn" data-tab="home" aria-label="홈으로">${h_}<span>홈</span></button>
                <div>
                  <h2>보상 및 레벨</h2>
                  <p>50점마다 보상 상자 · 500점마다 새 필드</p>
                </div>
                <span class="road-head-fs">FS <b data-road-fs>0</b></span>
              </header>

              <section class="road-summary card">
                <div class="rs-top">
                  <b>필드 <span data-road-field>1</span></b>
                  <span class="rs-lv" data-road-level>리워드 Lv.1</span>
                  <span class="rs-range" data-road-range>0 – 499</span>
                </div>
                <div class="rs-score">
                  <span>필드 스코어</span>
                  <b data-road-score>0</b>
                  <em>다음 필드까지 <b data-road-left>500</b>점</em>
                </div>
                <div class="rs-meter"><i data-road-meter></i></div>
                <div class="rs-foot">
                  <span class="rs-record">${__}<b data-record>0승 0패</b></span>
                  <span class="rs-boxbadge" data-box-count>받을 상자 0개</span>
                  <div class="rs-actions">
                    <button class="small-btn stage-open" data-action="claim-next" data-claim-next disabled>상자 열기</button>
                    <button class="small-btn" data-action="claim-all" data-claim-all disabled>모두 열기</button>
                  </div>
                </div>
              </section>

              <section class="trophy-road card">
                <header class="tr-head">
                  <div class="block-copy"><b>트로피 로드</b><p>점수 행을 누르면 상자를 열 수 있습니다</p></div>
                  <span class="tr-legend-pill">50점 = 상자 · 500점 = 5성</span>
                </header>
                <div class="tr-track" data-road-track>
                  <ol class="tr-nodes" data-road-nodes></ol>
                </div>
                <p class="tr-note">승리 <b>+30 + 남은 스톤</b> · 패배 <b>−(30 + 상대 남은 스톤)</b>. 현재 필드 최저점 <b data-road-floor>0</b> 아래로는 내려가지 않습니다.</p>
              </section>

              <aside class="level-card card">
                <header class="block-head">
                  <div class="block-copy"><b>리워드 레벨</b><p>레벨이 높을수록 상자 보상의 골드·토큰과 전투 보상의 골드가 늘어납니다</p></div>
                  <span data-level-current>Lv.1</span>
                </header>
                <p class="level-note">1000점까지 Lv.1, 이후 500점마다 한 단계 오릅니다.</p>
                <ol class="level-rows" data-level-list></ol>
              </aside>
            </div>
          </section>

          <section class="screen screen-box" data-screen="box">
            <div class="box-stage" data-box-stage data-box-tap data-stars="1" data-mode="tap">
              <div class="bs-sky" aria-hidden="true"></div>
              <header class="bs-head">
                <button class="bs-back" data-action="box-close" aria-label="돌아가기">${h_}</button>
                <div class="bs-titles"><span>REWARD BOX</span><b data-box-title>보상 상자</b></div>
                <span class="bs-grade" data-box-grade>1성</span>
              </header>
              <div class="bs-body">
                <span class="bs-mouth-light" data-box-mouth-light aria-hidden="true"></span>
                <div class="bs-tapbar" data-box-tapbar>
                  <span class="bs-tap-label">남은 기회</span>
                  <b data-box-taps>5</b>
                  <i class="bs-pips" data-box-pips></i>
                </div>
                <div class="bs-stars" data-box-stars aria-hidden="true"></div>
                <button class="box-scene bs-scene" data-box-tap aria-label="상자를 눌러 등급 올리기">
                  <div class="box-aura"></div>
                  <div class="box-bloom" aria-hidden="true"></div>
                  <div class="box-sparks" data-box-sparks></div>
                  <div class="gift">
                    <span class="gift-shadow" aria-hidden="true"></span>
                    <img class="gift-art" data-box-art src="${Fh(`box-chest.png`)}" alt="" draggable="false" />
                    <span class="bs-mouth" data-box-mouth aria-hidden="true"></span>
                  </div>
                  <div class="box-light"></div>
                  <div class="box-flash" aria-hidden="true"></div>
                </button>
                <p class="bs-hint" data-box-hint>상자를 눌러 등급을 올리세요 · 남은 5번</p>
                <div class="bs-lift" data-box-lift></div>
                <ol class="bs-list" data-box-batch hidden></ol>
                <div class="bs-actions">
                  <button class="gold-btn bs-done" data-action="box-close" data-box-done hidden>돌아가기</button>
                </div>
              </div>
            </div>
          </section>

          <section class="screen screen-rules" data-screen="rules">
            <div class="page">
              <header class="page-head">
                <button class="back-btn" data-tab="home" aria-label="홈으로">${h_}<span>홈</span></button>
                <div>
                  <h2>게임 규칙</h2>
                  <p>아레나에서 이기는 방법</p>
                </div>
              </header>
              <div class="rules-card">
                <div class="rule-row"><span class="rule-icon">${u_}</span><div><b>승리 조건</b><p>내 스톤을 당겨 조준하고, 손을 떼면 발사됩니다. 상대 스톤을 아레나 밖으로 모두 밀어내면 승리합니다.</p></div></div>
                <div class="rule-row"><span class="rule-icon blue">${d_}</span><div><b>필드 스코어</b><p>승리하면 <b>30 + 내 남은 스톤</b>점을 얻고, 패배하면 <b>30 + 상대 남은 스톤</b>점을 잃습니다. 500점마다 새 필드로 승급하며 점수 제한은 없습니다. 패배해도 현재 필드의 최저점 아래로는 내려가지 않습니다.</p></div></div>
                <div class="rule-row"><span class="rule-icon gold">${x_}</span><div><b>보상 상자</b><p>50점 단위로 <b>1성~5성</b> 보상 상자가 도착합니다. 상자를 열면 <b>골드 · 토큰 · 스톤 카드 뭉텅이 · 새 스톤 해금</b> 중 <b>한 가지만</b> 크게 나옵니다. 잠긴 스톤이 남아 있으면 <b>4성 약 10% · 5성 약 22%</b> 확률로 새 스톤이 바로 해금됩니다. 별이 높을수록 금액과 해금 확률이 올라가고, 새 필드(500점 단위) 보상은 <b>5성 확정</b>입니다. 이미 받은 점수는 다시 올라와도 또 주지 않습니다.</p></div></div>
                <div class="rule-row"><span class="rule-icon">${O_}</span><div><b>리워드 레벨</b><p><b>1000점까지 Lv.1</b>, 이후 <b>500점마다 1단계</b> 오릅니다. 레벨이 높을수록 상자 보상이 커집니다 — 레벨 1당 <b>골드 +25% · 토큰 +20% · 카드 +20% · 새 스톤 확률 +5%p</b>.</p></div></div>
                <div class="rule-row"><span class="rule-icon mint">${g_}</span><div><b>스톤과 덱</b><p>처음에는 5종 스톤으로 시작하고 나머지 25종은 보상 상자·상점으로 해금합니다. 일반 8종 · 희귀 8종 · 영웅 8종 · <b>전설 6종</b>으로 모두 30종이며, 전투는 언제나 <b>스톤 10개</b>로 진행합니다. 스톤 업그레이드는 등급마다 다릅니다 — Lv.1→2에 일반 2장 · 희귀 4장 · 영웅 6장 · 전설 8장, 전설은 Lv.10→11에 200장까지 듭니다.</p></div></div>
                <div class="rule-row"><span class="rule-icon">${__}</span><div><b>전투 보상</b><p>승리하면 <b>남은 스톤 수 × 10 골드</b>를 받습니다. 패배하면 <b>골드·카드·토큰 보상 없이 필드 스코어만</b> 떨어집니다. 토큰과 스톤 카드는 보상 상자·상점·일일 퀘스트에서 얻습니다. 상점에서 100 골드를 토큰 1개로 바꿀 수 있습니다.</p></div></div>
                <div class="rule-row"><span class="rule-icon blue">${k_}</span><div><b>일일 퀘스트</b><p>매일 자정(KST)에 <b>퀘스트 5개</b>가 새로 열립니다 — 경기 플레이·승리·스톤 떨어뜨리기·능력 발동·업그레이드·상자 열기 중 5가지이고 목표 수는 날마다 무작위로 정해집니다. 달성하면 <b>골드·토큰</b>을 받습니다.</p></div></div>
              </div>
              <section class="rules-extra card">
                <div class="rules-extra-row">
                  <div><b>처음 안내 다시 보기</b><p>스포트라이트 튜토리얼을 처음부터 다시 봅니다.</p></div>
                  <button class="small-btn" data-action="tutorial-restart">${M_}튜토리얼 다시 보기</button>
                </div>
                <div class="rules-extra-row">
                  <div><b>LK 계정</b><p data-rules-account>로그인하면 골드·스톤·진형이 기기 사이로 이어집니다.</p></div>
                  <button class="small-btn" data-tab="account">${A_}계정 설정</button>
                </div>
              </section>
              <p class="credit">Tomorrow Games</p>
            </div>
          </section>

          <section class="screen screen-account" data-screen="account">
            <div class="page account-page">
              <header class="page-head">
                <button class="back-btn" data-tab="home" aria-label="홈으로">${h_}<span>홈</span></button>
                <div>
                  <h2>LK 계정</h2>
                  <p>Tomorrow Games · 스톤 아레나</p>
                </div>
              </header>

              <!-- 1. 내 프로필 카드: 친구가 보게 될 모습 그대로 -->
              <article class="pcard" data-profile-card data-theme-color="blue">
                <div class="pcard-orb" aria-hidden="true"></div>
                <header class="pcard-top">
                  <span class="pcard-avatar"><img data-profile-avatar src="./assets/stones/balance.png" alt="" onerror='${c_}' /></span>
                  <div class="pcard-id">
                    <b data-profile-name>플레이어</b>
                    <p data-profile-tagline>칭호를 남겨 보세요</p>
                  </div>
                  <span class="pcard-stone" data-profile-stone-label>대표 스톤 · 밸런스</span>
                </header>
                <div class="pcard-stats">
                  <span><small>필드</small><b data-profile-field>1</b></span>
                  <span><small>필드 스코어</small><b data-profile-score>0</b></span>
                  <span><small>전적</small><b data-profile-record>0승 0패</b></span>
                </div>
                <footer class="pcard-foot">
                  <span data-profile-note>내 카드 · 친구에게 이렇게 보입니다</span>
                  <button class="small-btn pcard-edit" type="button" data-action="profile-edit" aria-expanded="false" aria-controls="profile-editor">프로필 꾸미기</button>
                </footer>
              </article>

              <div class="account-side">
              <!-- 2. 프로필 꾸미기: 팝업 없이 카드 아래 인라인 편집 -->
              <section class="pedit card" id="profile-editor" data-profile-editor hidden>
                <header class="pedit-head">
                  <div class="block-copy"><b>프로필 꾸미기</b><p>닉네임·대표 스톤·컬러·칭호를 정하면 카드에 바로 반영됩니다</p></div>
                  <span class="pedit-state" data-profile-state>저장됨</span>
                </header>
                <label class="pedit-field">
                  <span>닉네임 <em data-profile-count>0/16</em></span>
                  <input type="text" maxlength="16" autocomplete="off" spellcheck="false" placeholder="2~16자" data-profile-nickname />
                </label>
                <div class="pedit-field">
                  <span>대표 스톤</span>
                  <div class="pedit-stones" data-profile-stones></div>
                </div>
                <div class="pedit-field">
                  <span>프로필 컬러</span>
                  <div class="pedit-themes" data-profile-themes></div>
                </div>
                <label class="pedit-field">
                  <span>칭호 · 한마디 <em data-tagline-count>0/24</em></span>
                  <input type="text" maxlength="24" autocomplete="off" spellcheck="false" placeholder="예: 필드 5의 돌격대장" data-profile-tagline-input />
                </label>
                <p class="pedit-msg" data-profile-msg role="status"></p>
                <div class="pedit-actions">
                  <button class="small-btn" type="button" data-action="profile-cancel">취소</button>
                  <button class="gold-btn pedit-save" type="button" data-action="profile-save">저장</button>
                </div>
              </section>

              <!-- 3. LK 계정: 로그인과 클라우드 동기화 -->
              <section class="account-card card" data-account-card>
                <header class="acc-head">
                  <div class="block-copy"><b>LK 계정</b><p>Soft Hub·VeloMusic과 같은 계정 하나로 이어서 플레이합니다</p></div>
                  <span class="acc-state" data-account-state>동기화 대기</span>
                </header>

                <div class="account-out" data-account-out>
                  <button class="lk-login" type="button" data-action="lk-login" data-lk-login>LK로 로그인</button>
                  <p class="acc-hint">LK 계정 페이지로 이동해 로그인하고, 끝나면 이 화면으로 돌아옵니다.</p>
                  <p class="acc-msg" data-account-msg role="status"></p>
                  <button class="acc-alt-toggle" type="button" data-action="lk-alt-toggle" data-lk-alt-toggle aria-expanded="false">이 브라우저에서 이메일 코드로 로그인</button>
                  <div class="acc-alt" data-lk-alt hidden>
                    <div class="acc-form">
                      <label class="acc-field">
                        <span>이메일</span>
                        <input type="email" inputmode="email" autocomplete="email" spellcheck="false" placeholder="name@example.com" data-lk-email />
                      </label>
                      <button class="small-btn acc-send" type="button" data-action="lk-send-code">인증 코드 받기</button>
                      <label class="acc-field">
                        <span>6자리 코드</span>
                        <input type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="123456" data-lk-code />
                      </label>
                      <button class="gold-btn acc-verify" type="button" data-action="lk-verify-code">로그인</button>
                    </div>
                    <div class="acc-google" data-account-google>
                      <button class="google-btn" type="button" data-action="lk-google">
                        <span class="google-mark" aria-hidden="true">G</span>
                        <span>Google 계정으로 계속</span>
                      </button>
                    </div>
                    <p class="acc-hint" data-lk-hint>LK ID는 Soft Hub·VeloMusic과 같은 계정입니다. 처음 쓰는 이메일은 그대로 새 LK ID가 됩니다.</p>
                  </div>
                </div>

                <div class="account-in" data-account-in hidden>
                  <div class="acc-signed">
                    <span class="acc-avatar" data-account-avatar-in>L</span>
                    <div class="acc-id">
                      <b data-account-name-in>LK 사용자</b>
                      <p data-account-email-in></p>
                    </div>
                    <span class="admin-badge" data-admin-badge hidden>${uh}</span>
                  </div>
                  <ol class="acc-sync-list" data-account-sync-list>
                    <li><span>재화</span><b data-sync-wallet>골드 · 토큰 · 스톤 카드 · 레벨 · 해금</b></li>
                    <li><span>진행</span><b data-sync-progress>필드 스코어 · 승패 · 받은 보상</b></li>
                    <li><span>편성</span><b data-sync-deck>스톤 10개 배치 · 미개봉 상자</b></li>
                    <li><span>카드</span><b data-sync-profile>닉네임 · 대표 스톤 · 컬러 · 칭호</b></li>
                  </ol>
                  <p class="acc-last" data-account-last>마지막 동기화 —</p>
                  <p class="acc-msg" data-account-msg-in role="status"></p>
                  <div class="acc-actions">
                    <button class="small-btn" type="button" data-action="lk-sync">${A_}지금 동기화</button>
                    <button class="small-btn" type="button" data-action="lk-switch">계정 전환</button>
                    <button class="small-btn acc-signout" type="button" data-action="lk-signout">로그아웃</button>
                  </div>
                  <p class="acc-hint">로그아웃해도 이 기기의 저장본과 프로필 카드는 남습니다. 같은 계정으로 다시 로그인하면 더 진행된 쪽을 기준으로 안전하게 합칩니다.</p>
                </div>
              </section>
              </div>
            </div>
          </section>
        </main>

        <nav class="tabbar">
          <button class="tab" data-tab="shop">${p_}<span>상점</span></button>
          <button class="tab is-active" data-tab="home">${f_}<span>홈</span></button>
          <button class="tab" data-tab="tactics">${m_}<span>전술</span></button>
        </nav>

        <div class="battle-panel" data-battle-panel>
          <div class="battle-hud" data-battle-hud>
            <div class="team-chip player-chip"><span class="chip-dot"></span><span>YOU</span><b class="player-count">0</b></div>
            <div class="turn-status"><span class="turn-label">YOUR TURN</span><strong class="turn-number">TURN 01</strong></div>
            <div class="team-chip ai-chip"><b class="ai-count">10</b><span>AI</span><span class="chip-dot"></span></div>
          </div>
          <div class="battle-actions">
            <button class="small-btn battle-restart" data-action="restart-match">재시작</button>
            <button class="small-btn battle-quit" data-action="leave-battle">그만두기</button>
          </div>
          <div class="aim-hud" data-aim-hud><div class="aim-label">POWER</div><strong class="power-value">0%</strong><div class="power-track"><i></i></div><span class="aim-tip">스톤을 뒤로 당겨 조준하세요</span></div>
          <div class="selected-card" data-selected-card>
            <img class="selected-portrait" data-selected-portrait src="./assets/stones/balance.png" alt="" onerror='${c_}' />
            <div><b class="selected-name">밸런스</b><small class="selected-tag">표준형</small></div>
            <p class="selected-ability">속도·무게·탄성이 균형 잡힌 기본 스톤</p>
            <button class="curve-flip" data-action="curve-flip" hidden>커브 ← 좌</button>
          </div>
          <div class="touch-guide">스톤을 길게 누르고 뒤로 당겨 조준 · 손을 떼면 발사</div>
        </div>

        <section class="coin-overlay" data-coin-overlay aria-hidden="true">
          <div class="coin-kicker">COIN TOSS</div>
          <div class="coin-stage">
            <div class="coin" data-coin>
              <div class="coin-flip" data-coin-flip>
                <span class="coin-face coin-front">YOU</span>
                <span class="coin-face coin-back">AI</span>
                <span class="coin-edge"></span>
              </div>
            </div>
            <div class="coin-shadow"></div>
          </div>
          <h2 class="coin-title">선공을 결정합니다</h2>
          <p class="coin-result"></p>
        </section>

        <section class="result-overlay" data-result-overlay aria-hidden="true">
          <div class="result-card">
            <p class="eyebrow">MATCH COMPLETE</p>
            <h2 class="result-title">승리</h2>
            <p class="result-copy"></p>
            <div class="result-rewards" data-result-rewards></div>
            <div class="result-fs" data-result-fs></div>
            <div class="result-boxes" data-result-boxes></div>
            <div class="result-score"><span>SCORE</span><strong>0</strong></div>
            <div class="result-actions"><button class="gold-btn result-again" data-action="restart-match">다시 전투</button><button class="small-btn" data-action="leave-battle">아레나로</button></div>
            <div class="result-fireworks" data-result-fireworks aria-hidden="true"></div>
          </div>
        </section>

        <div class="toast" data-toast></div>
      </div>
      <div class="stone-modal" data-stone-modal hidden>
        <div class="sm-dim" data-action="stone-modal-close"></div>
        <section class="sm-card" role="dialog" aria-modal="true" aria-labelledby="sm-title" data-stone-detail></section>
      </div>`,this.root.addEventListener(`click`,e=>this.onUiClick(e))}onUiClick(e){let t=e.target.closest(`[data-tab],[data-subtab],[data-action],[data-stone],[data-buy],[data-tokens],[data-claim],[data-quest-claim],[data-unlock],[data-locked],[data-box-tap],[data-remove-body],[data-upgrade],[data-profile-stone],[data-profile-theme]`);if(!t)return;this.blip(`tap`);let n=t.dataset.upgrade;if(n){this.upgradeSelected(n);return}let r=t.dataset.removeBody;if(r!==void 0){this.removeFormationStone(Number(r));return}if(t.dataset.boxTap!==void 0){this.tapBox();return}if(t.dataset.locked){t.closest(`.tr-node`)?.classList.toggle(`is-note`);return}let i=t.dataset.subtab;if(i){this.setSubtab(i===`stones`?`stones`:`place`);return}let a=t.dataset.profileStone;if(a){this.pickProfileStone(a);return}let o=t.dataset.profileTheme;if(o){this.pickProfileTheme(o);return}let s=t.dataset.questClaim;if(s){this.claimDailyQuest(s);return}let c=t.dataset.tab;if(c){this.navigate(c);return}let l=t.dataset.stone;if(l){this.selectStone(l);return}let u=t.dataset.buy;if(u){this.buyProduct(u);return}let d=t.dataset.tokens;if(d){this.exchange(Number(d));return}let f=t.dataset.claim;if(f){this.claimMilestone(Number(f));return}let p=t.dataset.unlock;if(p){this.purchaseUnlock(p);return}switch(t.dataset.action){case`start-match`:this.startMatch();break;case`restart-match`:this.startMatch(!0);break;case`leave-battle`:this.leaveBattle();break;case`random-fill`:this.randomFill();break;case`save-formation`:this.saveFormation(!0);break;case`clear-formation`:this.clearFormation();break;case`pick-stone`:{let e=Au(this.selectedKind);if((this.placedCounts().get(e.id)??0)>=2){this.showToast(`${e.name}은(는) 최대 2개까지 배치합니다`);break}this.setSubtab(`place`),this.showToast(`${e.name} 스톤을 배치합니다`);break}case`open-collection`:this.navigate(`tactics`),this.setSubtab(`stones`);break;case`stone-modal-close`:this.closeStoneModal();break;case`toggle-locked`:this.lockedOpen=!this.lockedOpen,this.renderCollection();break;case`equip-stone`:this.equipSelectedStone();break;case`unequip-stone`:this.unequipSelectedStone();break;case`claim-daily`:this.navigate(`daily`);break;case`claim-next`:this.claimNext();break;case`claim-update-box`:this.claimUpdateBox();break;case`claim-all`:this.claimAll();break;case`box-close`:this.closeBoxStage();break;case`open-shop-box`:this.openShopBox();break;case`toggle-theme`:this.toggleTheme();break;case`curve-flip`:this.curveFlip=this.curveFlip>0?-1:1,this.showToast(this.curveFlip>0?`커브 · 왼쪽으로 휩니다`:`커브 · 오른쪽으로 휩니다`),this.updateUi();break;case`toggle-sound`:this.toggleSound();break;case`tutorial-restart`:this.replayTutorial();break;case`lk-login`:this.lk.startRedirectLogin();break;case`lk-alt-toggle`:this.toggleLkForm();break;case`lk-switch`:this.switchLkAccount();break;case`lk-send-code`:this.sendLkCode();break;case`lk-verify-code`:this.verifyLkCode();break;case`lk-google`:this.lk.signInWithGoogle();break;case`lk-sync`:this.syncNow(`manual`);break;case`lk-signout`:this.signOutLk();break;case`profile-edit`:this.openProfileEditor();break;case`profile-save`:this.saveProfileEditor();break;case`profile-cancel`:this.cancelProfileEditor()}}navigate(e){this.tab!==e&&window.history.pushState({},``,Y_(e)),this.setTab(e)}setTab(e){if((this.phase===`battle`||this.phase===`coin`)&&e!==this.tab){this.showToast(`전투 중에는 탭을 이동할 수 없습니다`,!0);return}this.tab===`box`&&e!==`box`&&this.abandonBoxStage(),e!==`tactics`&&this.closeStoneModal(),this.tab=e,e===`tactics`&&this.phase!==`idle`&&this.resetToEditor(),this.root.querySelectorAll(`[data-screen]`).forEach(t=>t.classList.toggle(`is-active`,t.dataset.screen===e)),this.syncTabs(),document.body.dataset.tab=e,this.updateUi(),this.layoutCamera(),(e===`shop`||e===`road`||e===`rules`||e===`account`||e===`daily`)&&this.root.querySelector(`.screen-${e}`)?.scrollTo({top:0}),this.renderAccount(),this.syncTutorial(),e===`tactics`&&requestAnimationFrame(()=>this.layoutCamera())}syncTabs(){this.root.querySelectorAll(`.tab`).forEach(e=>e.classList.toggle(`is-active`,e.dataset.tab===this.tab));let e=this.tab===`road`||this.tab===`rules`||this.tab===`box`||this.tab===`daily`?`home`:this.tab;this.root.querySelectorAll(`.pc-tab`).forEach(t=>t.classList.toggle(`is-active`,t.dataset.tab===e))}setSubtab(e){this.subtab=e,this.dragBody=null,this.dragPointerId=-1,this.hideAim(),this.root.querySelectorAll(`[data-subview]`).forEach(t=>{let n=t.dataset.subview===e;t.classList.toggle(`is-active`,n),t.hidden=!n}),this.root.querySelectorAll(`.subtab`).forEach(t=>t.classList.toggle(`is-active`,t.dataset.subtab===e)),document.body.dataset.subtab=e,this.updateUi(),this.layoutCamera(),requestAnimationFrame(()=>this.layoutCamera())}setupAccount(){let e=this.root.querySelector(`[data-account-google]`);e&&(e.hidden=!1);let t=this.root.querySelector(`[data-lk-hint]`);t&&(t.textContent=`LK ID는 Soft Hub·VeloMusic과 같은 계정입니다. 처음 쓰는 이메일은 그대로 새 LK ID가 됩니다.`);let n=this.lk.redirectAvailable(),r=this.root.querySelector(`[data-lk-login]`);r&&(r.hidden=!n);let i=this.root.querySelector(`[data-lk-alt-toggle]`);i&&(i.hidden=!n);let a=this.root.querySelector(`[data-lk-alt]`);a&&!n&&(a.hidden=!1),this.lk.onChange(()=>{this.syncAdminMode(),this.renderAccount()}),this.lk.onAuth(()=>{this.showToast(`LK 계정으로 로그인했습니다`),this.syncNow(`login`)}),this.root.querySelector(`[data-profile-nickname]`)?.addEventListener(`input`,()=>this.onProfileInput()),this.root.querySelector(`[data-profile-tagline-input]`)?.addEventListener(`input`,()=>this.onProfileInput()),this.syncAdminMode(),this.renderProfile(),this.renderAccount();let o=this.lk.takeReturnFlag();if(!(this.lk.captureRedirect()||this.lk.adoptHostSession())){if(o&&!this.lk.hasSession()){this.lk.setMessage(``,`LK 계정 페이지에서 로그인하지 못했습니다 · 다시 시도해 주세요`);return}this.lk.hasSession()&&this.syncNow(`login`)}}toggleLkForm(){let e=this.root.querySelector(`[data-lk-alt]`),t=this.root.querySelector(`[data-lk-alt-toggle]`);e&&(e.hidden=!e.hidden,t&&(t.setAttribute(`aria-expanded`,e.hidden?`false`:`true`),t.textContent=e.hidden?`이 브라우저에서 이메일 코드로 로그인`:`이메일 코드 로그인 닫기`))}async switchLkAccount(){if(!this.lk.redirectAvailable()){await this.signOutLk(),this.showToast(`로그아웃했습니다 · 아래에서 다른 계정으로 로그인할 수 있습니다`);return}this.showToast(`계정을 바꾸려면 LK 계정 페이지에서 로그인해 주세요`),await this.lk.switchAccount()}syncAdminMode(){let e=gh(this.lk.status());e!==this.adminMode&&(e?(this.realWallet=this.wallet,this.wallet=_h(this.wallet),this.adminMode=!0,this.showToast(`${uh} 모드 · 재화와 스톤이 무제한입니다`)):(this.adminMode=!1,this.wallet=this.realWallet??this.loadWallet(),this.realWallet=null,this.formation=this.formation.filter(e=>_f(this.wallet,e.kind)),this.phase===`idle`&&this.renderFormation(),this.showToast(`관리자 모드를 종료했습니다 · 일반 계정으로 돌아왔습니다`)),document.body.dataset.admin=this.adminMode?`on`:``,this.updateUi(),this.renderProfile())}upgradeField(){return this.adminMode?dh:Xf(this.progress.score)}renderAccount(){let e=this.lk.status();for(let e of this.root.querySelectorAll(`[data-admin-badge]`))e.hidden=!this.adminMode;let t=this.root.querySelector(`[data-account-out]`),n=this.root.querySelector(`[data-account-in]`);t&&(t.hidden=e.signedIn),n&&(n.hidden=!e.signedIn);for(let t of this.root.querySelectorAll(`[data-account-btn]`))t.classList.toggle(`is-signed`,e.signedIn),t.classList.toggle(`is-syncing`,e.syncing),t.setAttribute(`aria-label`,e.signedIn?`LK 계정 · ${e.name||e.email}`:`LK 계정 로그인`),t.innerHTML=e.signedIn?`${j_}<i class="account-dot is-on" data-account-dot></i>`:`${A_}<i class="account-dot${e.error?` is-bad`:``}" data-account-dot></i>`;let r=this.root.querySelector(`[data-account-state]`),i=this.root.querySelector(`[data-account-last]`),a=this.root.querySelector(`[data-account-msg-in]`),o=this.root.querySelector(`[data-rules-account]`),s=e.name||e.email||`LK 사용자`,c=(s.trim()[0]??`L`).toUpperCase();for(let e of this.root.querySelectorAll(`[data-account-name],[data-account-name-in]`))e.textContent=s;for(let t of this.root.querySelectorAll(`[data-account-email],[data-account-email-in]`))t.textContent=e.email;for(let e of this.root.querySelectorAll(`[data-account-avatar],[data-account-avatar-in]`))e.textContent=c;if(r&&(r.textContent=e.syncing?`동기화 중…`:e.error?`연결 오류`:e.lastSync?`동기화됨`:e.signedIn?`동기화 대기`:`로그인 전`,r.classList.toggle(`is-bad`,!!e.error),r.classList.toggle(`is-busy`,e.syncing),r.classList.toggle(`is-off`,!e.signedIn)),i&&(i.textContent=e.lastSync?`마지막 동기화 ${G_(e.lastSync)}`:`아직 클라우드에 저장한 적이 없습니다`),a){let t=e.error||e.message;a.textContent=t,a.classList.toggle(`is-bad`,!!e.error),a.classList.toggle(`is-on`,!!t)}o&&(o.textContent=e.signedIn?`${e.email}로 로그인됨${e.lastSync?` · 마지막 동기화 ${G_(e.lastSync)}`:``}`:`로그인하면 골드·스톤·진형·프로필 카드가 기기 사이로 이어집니다.`);let l=this.root.querySelector(`[data-account-sync-list]`);l&&(l.dataset.synced=e.signedIn&&!e.error?`on`:``);let u=this.root.querySelector(`[data-profile-note]`);u&&(u.textContent=e.signedIn?`이 카드는 ${e.email} 계정에 함께 저장됩니다`:`내 카드 · 로그인하면 계정에도 함께 저장됩니다`),this.renderProfile()}loadCard(){try{let e=localStorage.getItem(n_);if(e)return Fm(JSON.parse(e))}catch{}return Dm()}saveCard(){try{localStorage.setItem(n_,JSON.stringify(this.card))}catch{}this.queueSync()}cardValues(){return this.isProfileEditorOpen()?this.cardDraft:this.card}isProfileEditorOpen(){let e=this.root.querySelector(`[data-profile-editor]`);return!(!e||e.hidden)}renderProfile(){let e=this.cardValues(),t=this.root.querySelector(`[data-profile-card]`);t&&(t.dataset.themeColor=e.themeColor);let n=Au(e.avatarStoneId),r=this.root.querySelector(`[data-profile-avatar]`);r&&(r.src=s_(n.id));let i=this.lk.status().name,a=e.nickname||i||`플레이어`,o=(e,t,n=!1)=>{for(let r of this.root.querySelectorAll(e))r.textContent=t,r.classList.toggle(`is-empty`,n)};o(`[data-profile-name]`,a,!e.nickname&&!i),o(`[data-profile-tagline]`,e.tagline||`칭호를 남겨 보세요`,!e.tagline),o(`[data-profile-stone-label]`,`대표 스톤 · ${n.name}`),o(`[data-profile-field]`,String(Xf(this.progress.score))),o(`[data-profile-score]`,$(this.progress.score)),o(`[data-profile-record]`,`${this.wallet.wins}승 ${this.wallet.losses}패`);let s=this.root.querySelector(`[data-profile-stones]`);s&&(s.innerHTML=Du.map(t=>`
        <button class="pedit-stone${t.id===e.avatarStoneId?` is-on`:``}" type="button" data-profile-stone="${t.id}" aria-pressed="${t.id===e.avatarStoneId}" style="--stone:${t.accent}">
          <img src="${s_(t.id)}" alt="" onerror='${c_}' />
          <span>${t.name}</span>
        </button>`).join(``));let c=this.root.querySelector(`[data-profile-themes]`);c&&(c.innerHTML=Tm.map(t=>`
        <button class="pedit-theme${t===e.themeColor?` is-on`:``}" type="button" data-profile-theme="${t}" aria-pressed="${t===e.themeColor}" data-swatch="${t}">
          <i aria-hidden="true"></i><span>${Em[t]}</span>
        </button>`).join(``)),this.updateProfileCounters()}updateProfileCounters(){let e=this.root.querySelector(`[data-profile-nickname]`),t=this.root.querySelector(`[data-profile-tagline-input]`),n=this.root.querySelector(`[data-profile-count]`),r=this.root.querySelector(`[data-tagline-count]`);n&&(n.textContent=`${(e?.value??``).length}/16`),r&&(r.textContent=`${(t?.value??``).length}/24`)}openProfileEditor(){let e=this.root.querySelector(`[data-profile-editor]`);if(!e)return;this.cardDraft={...this.card};let t=this.root.querySelector(`[data-profile-nickname]`),n=this.root.querySelector(`[data-profile-tagline-input]`);t&&(t.value=this.cardDraft.nickname),n&&(n.value=this.cardDraft.tagline);let r=this.root.querySelector(`[data-profile-state]`);r&&(r.textContent=`편집 중`);let i=this.root.querySelector(`[data-profile-msg]`);i&&i.classList.remove(`is-on`,`is-bad`),e.hidden=!1,this.root.querySelector(`[data-action="profile-edit"]`)?.setAttribute(`aria-expanded`,`true`),this.renderProfile(),window.setTimeout(()=>t?.focus({preventScroll:!0}),60)}closeProfileEditor(){let e=this.root.querySelector(`[data-profile-editor]`);e&&(e.hidden=!0),this.root.querySelector(`[data-action="profile-edit"]`)?.setAttribute(`aria-expanded`,`false`),this.renderProfile()}onProfileInput(){let e=this.root.querySelector(`[data-profile-nickname]`),t=this.root.querySelector(`[data-profile-tagline-input]`);this.cardDraft={...this.cardDraft,nickname:(e?.value??``).slice(0,16),tagline:(t?.value??``).slice(0,24)},this.updateProfileCounters();let n=this.root.querySelector(`[data-profile-msg]`);n&&n.classList.remove(`is-on`,`is-bad`),this.isProfileEditorOpen()&&this.renderProfile()}saveProfileEditor(){let e=this.root.querySelector(`[data-profile-nickname]`),t=this.root.querySelector(`[data-profile-tagline-input]`),n=Fm({nickname:e?.value??``}).nickname,r=Fm({tagline:t?.value??``}).tagline,i=this.root.querySelector(`[data-profile-msg]`);if(n.length>0&&n.length<2){i&&(i.textContent=`닉네임은 비우거나 2~16자로 정해 주세요`,i.classList.add(`is-on`,`is-bad`)),e?.focus();return}this.card={...this.cardDraft,nickname:n,tagline:r,updatedAt:Date.now()},this.saveCard(),this.closeProfileEditor();let a=this.root.querySelector(`[data-profile-state]`);a&&(a.textContent=`저장됨`),this.showToast(`프로필 카드를 저장했습니다`),this.renderProfile()}cancelProfileEditor(){this.cardDraft={...this.card};let e=this.root.querySelector(`[data-profile-state]`);e&&(e.textContent=`저장됨`),this.closeProfileEditor()}pickProfileStone(e){this.isProfileEditorOpen()||(this.cardDraft={...this.card}),this.cardDraft={...this.cardDraft,avatarStoneId:Au(e).id},this.renderProfile()}pickProfileTheme(e){this.isProfileEditorOpen()||(this.cardDraft={...this.card}),this.cardDraft={...this.cardDraft,themeColor:Tm.includes(e)?e:`blue`},this.renderProfile()}snapshotSave(){let e=this.realWallet??this.wallet,t=(this.phase===`idle`&&this.editorBodies.length?this.editorBodies.filter(e=>e.alive).map(e=>({kind:e.kind.id,x:Math.round(e.mesh.position.x*100)/100,z:Math.round(e.mesh.position.z*100)/100})):this.formation).filter(t=>_f(e,t.kind)),n=hm(this.dailyBoard);return{version:1,savedAt:Date.now(),wallet:e,progress:{score:this.progress.score,claimed:[...this.progress.claimed]},formation:t,shopBoxes:[...this.shopBoxQueue],daily:{claimed:``,played:``,questDate:n.date,questProgress:n.progress,questClaims:n.claimed},settings:{theme:this.theme,sfx:this.sfxOn},tutorial:{done:Ch(this.tutorialState)},profile:{...this.card},updateDrop:{claimed:this.updateDropClaimed}}}applySave(e){this.applyingCloud=!0;try{let t=pf(e.wallet);this.adminMode?(this.realWallet=t,this.wallet=_h(t)):(this.wallet=t,this.saveWallet()),this.progress={score:e.progress.score,claimed:[...e.progress.claimed]},this.saveProgress(),this.shopBoxQueue=[...e.shopBoxes],this.saveShopBoxes(),this.dailyBoard=mm(nm(),Cm({date:e.daily.questDate,progress:e.daily.questProgress,claimed:e.daily.questClaims})),this.saveDailyBoard(),this.updateDropClaimed=e.updateDrop?.claimed??``,this.saveUpdateDrop(this.updateDropClaimed),this.sfxOn=e.settings.sfx;try{localStorage.setItem(z_,this.sfxOn?`on`:`off`)}catch{}if(this.applyTheme(e.settings.theme),e.tutorial.done&&!Ch(this.tutorialState)&&(this.tutorialState={version:1,done:!0,step:yh.length,updatedAt:Date.now()},this.persistTutorial(this.tutorialState),this.tutorialLayer?.close()),e.profile){this.card={...e.profile};try{localStorage.setItem(n_,JSON.stringify(this.card))}catch{}this.renderProfile()}e.formation.length&&(this.formation=e.formation,this.phase===`idle`&&this.renderFormation()),this.updateUi()}finally{this.applyingCloud=!1}}queueSync(){this.lk.hasSession()&&!this.applyingCloud&&(window.clearTimeout(this.syncTimer),this.syncTimer=window.setTimeout(()=>{this.syncNow(`auto`)},2200))}async syncNow(e){if(!this.lk.hasSession()){e!==`auto`&&(this.navigate(`account`),this.showToast(`LK 계정으로 로그인해 주세요`));return}e!==`auto`&&this.lk.setMessage(`클라우드와 맞추는 중…`);let t=this.localPristine&&!this.cloudBound,n=await this.lk.sync(e=>Vm(this.snapshotSave(),e,t&&!!e));if(!n){e!==`auto`&&this.showToast(this.lk.status().error||`클라우드에 연결하지 못했습니다`);return}this.applySave(n.save),this.cloudBound=!0;try{await this.lk.pushSave({...n.save,savedAt:Date.now()});let t=n.strategy===`adopt-cloud`?`클라우드 저장본을 불러왔습니다`:n.strategy===`seed-cloud`?`이 기기의 저장본을 클라우드에 올렸습니다`:`이 기기와 클라우드 저장본을 합쳤습니다`,r=n.notes.length?` · ${n.notes[0]}`:``;this.lk.setMessage(`${t}${r} · ${G_(Date.now())}`),e!==`auto`&&this.showToast(t)}catch(t){this.lk.setMessage(``,t.message||`클라우드에 저장하지 못했습니다`),e!==`auto`&&this.showToast(t.message||`클라우드에 저장하지 못했습니다`)}}async sendLkCode(){let e=(this.root.querySelector(`[data-lk-email]`)?.value??``).trim(),t=this.root.querySelector(`[data-account-msg]`);try{await this.lk.requestCode(e),this.lkEmail=e,t&&(t.textContent=`${e}로 6자리 인증 코드를 보냈습니다 · 메일함과 스팸함을 확인해 주세요`,t.classList.remove(`is-bad`),t.classList.add(`is-on`)),this.root.querySelector(`[data-lk-code]`)?.focus()}catch(e){t&&(t.textContent=e.message,t.classList.add(`is-on`,`is-bad`))}}async verifyLkCode(){let e=this.root.querySelector(`[data-lk-email]`),t=this.root.querySelector(`[data-lk-code]`),n=(e?.value??this.lkEmail).trim(),r=this.root.querySelector(`[data-account-msg]`);try{await this.lk.verifyCode(n,t?.value??``),r&&(r.textContent=``,r.classList.remove(`is-bad`,`is-on`)),this.showToast(`LK 계정으로 로그인했습니다`),await this.syncNow(`login`)}catch(e){r&&(r.textContent=e.message,r.classList.add(`is-on`,`is-bad`))}}async signOutLk(){await this.lk.signOut(),this.cloudBound=!1,this.lk.setMessage(``),this.showToast(`로그아웃했습니다 · 이 기기의 저장본은 그대로입니다`)}setupTutorial(){let e=this.root.querySelector(`.app-shell`);e&&(this.tutorialLayer=new kh({shell:e,onChange:e=>{this.tutorialState=e,this.persistTutorial(e),this.queueSync()},onSpot:e=>this.tutorialSpotAction(e)},this.tutorialState),window.setTimeout(()=>this.syncTutorial(),700))}persistTutorial(e){try{localStorage.setItem(bh,JSON.stringify(e))}catch{}}tutorialSpotAction(e){if(e.id===`tactics-tab`){this.navigate(`tactics`);return}if(e.id===`home-tab`){this.navigate(`home`);return}if(e.id===`play-button`){if(this.formation.length<10){this.showToast(`스톤 10개를 먼저 배치해 주세요`),this.navigate(`tactics`),this.tutorialLayer?.jumpTo(`formation`);return}this.startMatch()}}syncTutorial(){let e=this.tutorialLayer;if(!e)return;let t=wh(this.tutorialState),n=this.phase===`coin`||this.phase===`battle`?`battle`:this.tab===`tactics`?`tactics`:this.tab===`home`?`home`:`other`;if(!t||t.view!==n){e.active&&e.close();return}if(!e.active){e.setState(this.tutorialState),e.start();return}e.refresh()}replayTutorial(){this.tutorialState=Eh(),this.persistTutorial(this.tutorialState),this.queueSync(),this.navigate(`home`),window.setTimeout(()=>{this.tutorialLayer?.setState(this.tutorialState),this.syncTutorial()},260),this.showToast(`튜토리얼을 처음부터 다시 시작합니다`)}loadWallet(){try{let e=localStorage.getItem(t_);if(e)return pf(JSON.parse(e))}catch{}return ff()}saveWallet(){if(!this.adminMode){try{localStorage.setItem(t_,JSON.stringify(this.wallet))}catch{}this.queueSync()}}loadProgress(){try{let e=localStorage.getItem(L_);if(!e)return{score:0,claimed:[]};let t=JSON.parse(e),n=Number.isFinite(Number(t?.score))?Math.max(0,Math.floor(Number(t.score))):0;return{score:n,claimed:Array.isArray(t?.claimed)?[...new Set(t.claimed.map(Number).filter(e=>Number.isFinite(e)&&e>0))]:lp(n)}}catch{return{score:0,claimed:[]}}}saveProgress(){try{localStorage.setItem(L_,JSON.stringify({score:this.progress.score,claimed:this.progress.claimed}))}catch{}this.queueSync()}loadTheme(){try{let e=localStorage.getItem(B_);if(e===`dark`||e===`light`)return e}catch{}return typeof window.matchMedia==`function`&&window.matchMedia(`(prefers-color-scheme: dark)`).matches?`dark`:`light`}applyTheme(e,t=!0){if(this.theme=e,document.documentElement.dataset.theme=e,document.body.dataset.theme=e,t){try{localStorage.setItem(B_,e)}catch{}this.queueSync()}this.applyArenaTheme(),this.syncThemeIcons()}toggleTheme(){this.applyTheme(this.theme===`dark`?`light`:`dark`),this.showToast(this.theme===`dark`?`다크 모드로 전환했습니다`:`라이트 모드로 전환했습니다`)}syncThemeIcons(){this.root.querySelectorAll(`[data-theme-toggle]`).forEach(e=>{e.innerHTML=this.theme===`dark`?E_:D_,e.setAttribute(`aria-label`,this.theme===`dark`?`라이트 모드로 전환`:`다크 모드로 전환`),e.dataset.theme=this.theme})}applyArenaTheme(){let e=this.theme===`dark`;this.floorMaterial.map?.dispose(),this.floorMaterial.map=this.floorTexture(!1),this.floorMaterial.color.setHex(16777215),this.floorMaterial.roughness=e?.56:.5,this.floorMaterial.clearcoat=e?.16:.22,this.floorMaterial.needsUpdate=!0,this.slabSideMaterial.color.setHex(e?15134459:15397371),this.slabEdgeMaterial.color.setHex(e?12570854:13228266),this.silverMaterial.color.setHex(e?15265785:15660027),this.silverMaterial.roughness=e?.34:.3,this.silverDarkMaterial.color.setHex(e?12438751:13096166),this.playerLedMaterial.emissiveIntensity=e?.38:.5,this.rivalLedMaterial.emissiveIntensity=e?.34:.45,this.playerGlowMaterial.opacity=e?.09:.12,this.rivalGlowMaterial.opacity=e?.08:.1,this.scene.environmentIntensity=e?.5:.42,this.ambientLight.intensity=e?.3:.36,this.hemiLight.intensity=e?.32:.38,this.hemiLight.groundColor.setHex(14410992),this.sunLight.intensity=e?1.3:1.4,this.rimLight.intensity=e?.9:.78,this.fillLight.intensity=e?.32:.3,this.renderer.toneMappingExposure=e?.96:.99}loadDailyBoard(){try{let e=localStorage.getItem(R_);return e?Cm(JSON.parse(e)):null}catch{return null}}saveDailyBoard(e=!1){try{localStorage.setItem(R_,JSON.stringify(hm(this.dailyBoard)))}catch{}e||this.queueSync()}ensureDailyBoard(){let e=nm();return this.dailyBoard.date!==e&&(this.dailyBoard=fm(e),this.saveDailyBoard(),this.updateUi(),!0)}dailyResetLabel(){let e=Math.floor(rm()/1e3),t=Math.floor(e/3600),n=Math.floor(e%3600/60);return t>0?`${t}시간 ${String(n).padStart(2,`0`)}분`:`${n}분`}bumpDailyQuest(e,t=1){if(t<=0)return;this.dailyBoard.date!==nm()&&(this.dailyBoard=fm(nm()));let n=ym(this.dailyBoard,e,t);n!==this.dailyBoard&&(this.dailyBoard=n,this.saveDailyBoard(),this.renderDailyQuests(),this.updateDailyBadge())}noteAbility(e=`player`){e===`player`&&this.turn===`player`&&this.phase===`battle`&&this.bumpDailyQuest(`ability`,1)}claimDailyQuest(e){this.dailyBoard.date!==nm()&&(this.dailyBoard=fm(nm()),this.saveDailyBoard());let t=bm(this.dailyBoard,e);if(!t.ok||!t.reward){this.showToast(t.reason??`아직 받을 수 없습니다`);return}this.dailyBoard=t.board,this.adminMode||(this.wallet={...this.wallet,gold:this.wallet.gold+t.reward.gold,tokens:this.wallet.tokens+t.reward.tokens},this.saveWallet()),this.saveDailyBoard(),this.blip(`win`);let n=[`골드 +${$(t.reward.gold)}`];t.reward.tokens>0&&n.push(`토큰 +${t.reward.tokens}`),this.showToast(`일일 퀘스트 보상 수령 · ${n.join(` · `)}`),this.updateUi()}updateDailyBadge(){this.dailyBoard.date!==nm()&&(this.dailyBoard=fm(nm()),this.saveDailyBoard());let e=xm(this.dailyBoard).length;Sm(this.dailyBoard),this.root.querySelectorAll(`[data-daily-badge]`).forEach(t=>t.classList.toggle(`is-hidden`,e===0)),this.root.querySelectorAll(`[data-action="claim-daily"], .daily-btn`).forEach(t=>t.classList.toggle(`is-ready`,e>0)),this.root.querySelectorAll(`[data-daily-timer]`).forEach(t=>{t.textContent=e>0?`받을 보상 ${e}개`:(this.dailyBoard.quests.length,`자정까지 ${this.dailyResetLabel()}`)}),this.root.querySelectorAll(`[data-quest-reset], [data-quest-reset-long]`).forEach(e=>{e.textContent=`자정 리셋까지 ${this.dailyResetLabel()}`})}renderDailyQuests(){let e=this.root.querySelector(`[data-quest-list]`);if(!e)return;this.dailyBoard.date!==nm()&&(this.dailyBoard=fm(nm()),this.saveDailyBoard());let t=this.dailyBoard,n={play:w_,win:__,knockout:O_,ability:u_,upgrade:C_,box:x_};e.innerHTML=t.quests.map(e=>{let r=gm(t,e),i=_m(t,e),a=vm(t,e),o=Math.min(1,r/e.target),s=a?` is-claimed`:i?` is-ready`:``,c=[e.reward.gold>0?`<span class="q-reward gold">${Ih}<b>+${$(e.reward.gold)}</b></span>`:``,e.reward.tokens>0?`<span class="q-reward token">${Lh}<b>+${e.reward.tokens}</b></span>`:``].join(``),l=a?`<button class="q-claim is-claimed" type="button" disabled>${k_}받음</button>`:i?`<button class="q-claim is-ready" type="button" data-quest-claim="${e.kind}">받기</button>`:`<button class="q-claim" type="button" disabled>${r}/${e.target}</button>`;return`<li class="quest-card${s}" data-quest="${e.kind}" style="--acc:${I_(e.kind)}">
        <span class="q-ico">${n[e.kind]}</span>
        <div class="q-main">
          <div class="q-head"><b>${e.title}</b><span class="q-count">${$(r)} / ${$(e.target)}</span></div>
          <p class="q-detail">${e.detail}</p>
          <div class="q-bar" role="progressbar" aria-label="${e.title} 진행도" aria-valuemin="0" aria-valuemax="${e.target}" aria-valuenow="${r}"><i style="transform:scaleX(${o.toFixed(3)})"></i></div>
          <div class="q-foot"><div class="q-rewards">${c}</div>${l}</div>
        </div>
      </li>`}).join(``);let r=t.quests.filter(e=>vm(t,e)).length,i=xm(t).length,a=this.root.querySelector(`[data-quest-done]`);a&&(a.textContent=`${r}/${t.quests.length}`);let o=this.root.querySelector(`[data-quest-summary-title]`);o&&(o.textContent=i>0?`받을 보상 ${i}개가 기다립니다`:r>=t.quests.length?`오늘의 퀘스트 완료!`:`오늘의 퀘스트 ${t.quests.length}개`);let s=this.root.querySelector(`[data-quest-summary-note]`);s&&(s.textContent=i>0?`받기 버튼을 눌러 골드와 토큰을 챙기세요`:r>=t.quests.length?`모든 보상을 받았습니다 · 자정에 새 퀘스트가 열립니다`:`경기를 뛰면 진행도가 실시간으로 쌓입니다`)}loadUpdateDrop(){try{return localStorage.getItem(H_)??``}catch{return``}}saveUpdateDrop(e){try{localStorage.setItem(H_,e)}catch{}this.queueSync()}claimUpdateBox(){if(!this.boxStage){if(!vp(this.updateDropClaimed)){this.showToast(`이번 업데이트 상자는 이미 받았습니다 · v${_p}`);return}this.openBoxStage({source:`update`,value:0,baseStars:1,returnView:`shop`})}}loadSfx(){try{return localStorage.getItem(z_)!==`off`}catch{return!0}}toggleSound(){this.sfxOn=!this.sfxOn;try{localStorage.setItem(z_,this.sfxOn?`on`:`off`)}catch{}this.queueSync(),this.updateUi(),this.sfxOn?(this.blip(`tap`),this.ensureMusic()):this.stopMusic(),this.showToast(this.sfxOn?`사운드 켜짐 · 배경 음악 포함`:`사운드 꺼짐 · 배경 음악 포함`)}blip(e){if(this.sfxOn)try{this.sfxContext??=new(window.AudioContext??window.webkitAudioContext);let t=this.sfxContext;t.state===`suspended`&&t.resume(),this.ensureMusic();let n=t.currentTime,r=e===`win`?[[523,0,.12],[659,.1,.12],[784,.2,.2]]:e===`lose`?[[392,0,.16],[294,.14,.24]]:e===`shot`?[[220,0,.08],[330,.05,.1]]:[[640,0,.06]];for(let[i,a,o]of r){let r=t.createOscillator(),s=t.createGain();r.type=e===`tap`?`triangle`:`square`,r.frequency.value=i,s.gain.setValueAtTime(1e-4,n+a),s.gain.exponentialRampToValueAtTime(e===`tap`?.035:.05,n+a+.01),s.gain.exponentialRampToValueAtTime(1e-4,n+a+o),r.connect(s),s.connect(t.destination),r.start(n+a),r.stop(n+a+o+.02)}}catch{}}ensureMusic(){if(this.sfxOn)try{this.sfxContext??=new(window.AudioContext??window.webkitAudioContext);let e=this.sfxContext;if(e.state===`suspended`&&e.resume(),this.musicGain||(this.musicGain=e.createGain(),this.musicGain.gain.value=0,this.musicGain.connect(e.destination)),this.musicGain.gain.setTargetAtTime(.18,e.currentTime,.4),this.musicTimer)return;this.musicTimer=window.setInterval(()=>this.playMusicStep(),168),this.playMusicStep()}catch{}}playMusicStep(){let e=this.sfxContext;if(!e||!this.musicGain||!this.sfxOn)return;let t=e.currentTime,n=this.musicChords[Math.floor(this.musicStep/8)%this.musicChords.length],r=this.musicPattern[this.musicStep%8],i=(n,r,i,a)=>{let o=e.createOscillator(),s=e.createGain();o.type=r,o.frequency.value=220*2**(n/12),s.gain.setValueAtTime(1e-4,t),s.gain.exponentialRampToValueAtTime(i,t+.02),s.gain.exponentialRampToValueAtTime(1e-4,t+a),o.connect(s),s.connect(this.musicGain),o.start(t),o.stop(t+a+.02)};i(n+r,`triangle`,.3,.22),this.musicStep%8==0&&i(n-12,`sine`,.22,.5),this.musicStep%8==4&&i(n+r+12,`sine`,.08,.18),this.musicStep+=1}stopMusic(){this.musicTimer&&=(window.clearInterval(this.musicTimer),0),this.musicGain&&this.sfxContext&&this.musicGain.gain.setTargetAtTime(1e-4,this.sfxContext.currentTime,.08)}exchange(e){let t=xf(this.wallet,e);if(!t.ok){this.showToast(t.reason??`환전할 수 없습니다`);return}this.wallet=t.wallet,this.saveWallet(),this.updateUi(),this.showToast(`토큰 ${e}개로 환전했습니다 · 골드 ${$(t.goldSpent)} 사용`)}buyProduct(e){let t=kf(this.wallet,e);if(!t.ok){this.showToast(t.reason??`구매할 수 없습니다`);return}if(this.wallet=t.wallet,this.saveWallet(),this.updateUi(),t.boxStars){let e=hp(t.boxStars);this.shopBoxQueue.push(e),this.saveShopBoxes(),this.openBoxStage({source:`shop`,value:0,baseStars:e,returnView:`shop`});return}let n=Df.find(t=>t.id===e),r=n?.name??`상품`;if(t.unlockedStone){this.openShopOpen({productName:r,baseStars:5,reward:{stars:5,gold:0,tokens:0,cards:0,cardIds:[],unlockedStone:t.unlockedStone}});return}let i=n?.special||n?.premium?4:3;this.openShopOpen({productName:r,baseStars:i,reward:{stars:i,gold:t.gold,tokens:0,cards:t.drawn.length,cardIds:t.drawn}})}purchaseUnlock(e){let t=Ef(this.wallet,e);if(!t.ok){this.showToast(t.reason??`잠금 해제할 수 없습니다`);return}if(this.wallet=t.wallet,this.saveWallet(),this.selectedKind=e,this.updateUi(),this.tab===`shop`){this.openShopOpen({productName:`${Au(e).name} 잠금 해제`,baseStars:5,reward:{stars:5,gold:0,tokens:0,cards:0,cardIds:[],unlockedStone:e}});return}this.showToast(`${Au(e).name} 스톤 잠금 해제 · 진형에 배치할 수 있습니다`),this.blip(`win`),this.renderFormation()}selectStone(e){this.selectedKind=Au(e).id,this.stoneModalKind=this.selectedKind,this.updateUi()}closeStoneModal(){if(!this.stoneModalKind)return;this.stoneModalKind=null,this.stoneDemo.stop(),this.detailSignature=``;let e=this.root.querySelector(`[data-stone-modal]`);e&&(e.hidden=!0),document.body.dataset.stonePopup=``}equipSelectedStone(){let e=Au(this.stoneModalKind??this.selectedKind);if(this.phase!==`idle`)return;if(!_f(this.wallet,e.id)){this.showToast(`${e.name}는 잠긴 스톤입니다`);return}if(this.editorBodies.filter(e=>e.alive).length>=10){this.showToast(`필드는 10개까지 배치할 수 있습니다`);return}if((this.placedCounts().get(e.id)??0)>=2){this.showToast(`${e.name}은(는) 최대 2개까지 배치합니다`);return}this.selectedKind=e.id,this.addEditorStone(e.id);let t=[...this.editorBodies].reverse().find(t=>t.alive&&t.kind.id===e.id);t&&(this.selectedBody=t,this.saveFormation(!1)),this.updateUi(),this.blip(`win`)}unequipSelectedStone(){let e=Au(this.stoneModalKind??this.selectedKind);if(this.phase!==`idle`)return;let t=[...this.editorBodies].reverse().find(t=>t.alive&&t.kind.id===e.id);if(!t){this.showToast(`${e.name}은(는) 필드에 배치되어 있지 않습니다`);return}this.removeEditorBody(t),this.selectedBody===t&&(this.selectedBody=this.editorBodies[0]??null),this.updateUi();let n=this.editorBodies.filter(e=>e.alive).length;this.showToast(`${e.name} 필드에서 제거 · ${n}/10`)}loadFormation(){try{let e=localStorage.getItem(r_);if(e){let t=JSON.parse(e);if(Array.isArray(t)){let e=[];for(let n of t){if(!n||typeof n.kind!=`string`)continue;let t=Nu(n.kind);_f(this.wallet,t)&&(e.filter(e=>e.kind===t).length>=2||e.push({kind:t,x:Number(n.x),z:Number(n.z)}))}let n=e.slice(0,10).map(e=>{let t=Au(e.kind);return{kind:t.id,x:Bf(Number(e.x)||0,Number(e.z)||10,t.size).x,z:Bf(Number(e.x)||0,Number(e.z)||10,t.size).z}});if(n.length||t.length===0)return n}}}catch{}return this.starterFormation()}starterFormation(){return kp(vf(this.wallet)).map(e=>({kind:e.kind,x:e.x,z:e.z}))}saveFormation(e=!1){this.formation=this.editorBodies.filter(e=>e.alive).map(e=>({kind:e.kind.id,x:e.mesh.position.x,z:e.mesh.position.z}));try{localStorage.setItem(r_,JSON.stringify(this.formation))}catch{}this.queueSync(),this.updateUi(),e&&this.showToast(`진형을 브라우저에 저장했습니다`)}clearFormation(){this.clearEditorBodies(),this.formation=[],this.saveFormation(!1),this.showToast(`진형을 비웠습니다`)}randomFill(){let e=Du.filter(e=>_f(this.wallet,e.id));if(!e.length)return;this.clearEditorBodies();let t=[];for(let e=0;e<2;e++)for(let n=0;n<5;n++)t.push([-5.8+n*2.9,9.1+e*2.4]);let n=[];for(let t of e)for(let e=0;e<2&&n.length<10;e++)n.push(t.id);this.formation=t.slice(0,n.length).map(([e,t],r)=>({kind:n[r],x:e+P_(-.25,.25),z:F_(t+P_(-.2,.2),q.zNear+1,q.zFar-1)})),this.renderFormation(),this.saveFormation(!1),this.showToast(`보유 스톤으로 진형을 채웠습니다`)}addEditorStone(e,t){if(!_f(this.wallet,e)){this.showToast(`${Au(e).name}는 잠긴 스톤입니다`);return}if(this.editorBodies.length>=10){this.showToast(`필드는 10개까지 배치할 수 있습니다`);return}if(!qf(this.editorBodies.filter(e=>e.alive).map(e=>e.kind.id),e)){this.showToast(`같은 스톤은 최대 2개까지 배치 가능합니다`);return}let n=Au(e),r=t?this.editorPoint(t,n.size):this.findOpenEditorPosition(n);if(!r){this.showToast(`아군 진영 안에서만 배치할 수 있습니다`);return}let i=this.createBody(n,`player`,r.x,r.z,!0);this.editorBodies.push(i),this.selectedBody=i,this.selectedKind=n.id,this.showToast(`${n.name} 스톤을 배치했습니다`)}findOpenEditorPosition(e){for(let t=0;t<30;t++){let n=-7.2+t%6*2.85,r=6.4+Math.floor(t/6)*1.7;if(this.editorBodies.every(t=>t.mesh.position.distanceTo(new B(n,0,r))>t.radius+e.size+.16))return new B(n,0,r)}return new B(0,0,11)}renderFormation(){this.clearEditorBodies();for(let e of this.formation)this.editorBodies.push(this.createBody(Au(e.kind),`player`,e.x,e.z,!0));this.selectedBody=this.editorBodies[0]??null,this.selectedBody&&(this.selectedKind=this.selectedBody.kind.id),this.renderPreview()}renderPreview(){this.clearPreview();let e=[[0,-11.4],[-3.7,-9.6],[3.7,-9.6],[-6.6,-13],[6.6,-13]],t=[`bouncer`,`sniper`,`magnet`,`heavy`,`speed`];e.forEach(([e,n],r)=>{let i=Au(t[r%t.length]);this.previewBodies.push(this.createBody(i,`ai`,e,n,!0))})}clearPreview(){for(let e of this.previewBodies)this.removeBodyMesh(e);this.previewBodies.length=0}clearEditorBodies(){for(let e of this.editorBodies)this.removeBodyMesh(e);this.editorBodies.length=0}resetToEditor(){this.phase=`idle`,this.shotActive=!1,this.clearBattleBodies(),this.clearEditorBodies(),this.formation=this.formation.filter(e=>_f(this.wallet,e.kind)),this.renderFormation(),this.hideAim(),this.hideOverlays(),this.updateUi()}leaveBattle(){this.resetToEditor(),this.setTab(`home`),this.syncTutorial()}hideOverlays(){this.root.querySelector(`[data-coin-overlay]`)?.classList.remove(`is-visible`),this.root.querySelector(`[data-result-overlay]`)?.classList.remove(`is-visible`)}startMatch(e=!1){if(!e&&(this.phase===`battle`||this.phase===`coin`))return;if(e&&(this.shotActive=!1,this.hideAim(),this.clearBattleBodies(),this.hideOverlays()),this.phase===`idle`&&this.editorBodies.length&&this.saveFormation(!1),this.formation.length<10){this.showToast(`스톤 10개를 모두 배치해 주세요 (현재 ${this.formation.length}/10)`),this.navigate(`tactics`),this.setSubtab(`place`);return}try{localStorage.setItem(r_,JSON.stringify(this.formation))}catch{}this.clearEditorBodies(),this.clearPreview(),this.clearBattleBodies(),this.root.querySelectorAll(`[data-screen]`).forEach(e=>e.classList.toggle(`is-active`,e.dataset.screen===`home`)),this.tab=`home`,this.syncTabs(),document.body.dataset.tab=`home`,this.phase=`coin`,this.coinTime=0,this.coinFace=Math.random()>.5?`YOU`:`AI`,this.spinCoin(),this.turnNumber=1,this.score=0,this.shotActive=!1,this.shotBody=null,this.novaChainAvailable=!1,this.novaChainSpent=!1,this.turn=this.coinFace===`YOU`?`player`:`ai`;for(let e of this.formation)this.bodies.push(this.createBody(Au(e.kind),`player`,e.x,e.z,!1));let t=Lp(this.progress.score),n=Ap(t.pool),r=Pp(n);n.forEach((e,n)=>this.bodies.push(this.createBody(Au(e),`ai`,r[n].x,r[n].z,!1,t.stoneLevel))),this.hideOverlays(),this.root.querySelector(`[data-coin-overlay]`)?.classList.add(`is-visible`),this.updateUi(),this.layoutCamera(),this.syncTutorial()}spinCoin(){let e=this.root.querySelector(`[data-coin-flip]`),t=this.root.querySelector(`[data-coin]`);if(!e||!t)return;let n=this.coinFace===`AI`?180:0,r=this.root.querySelector(`.coin-result`);r&&(r.textContent=``),e.style.transition=`none`,e.style.transform=`rotateY(0deg)`,t.classList.remove(`is-tossing`),e.offsetWidth,t.offsetWidth,t.classList.add(`is-tossing`),e.style.transition=`transform 1.5s cubic-bezier(.24,.62,.2,1)`,e.style.transform=`rotateY(${1080+n}deg)`}finishCoin(){this.phase=`battle`,this.aiDelay=this.turn===`ai`?.9:0;let e=this.root.querySelector(`.coin-result`);e&&(e.textContent=this.turn===`player`?`당신이 선공입니다`:`AI가 선공입니다`),window.setTimeout(()=>this.root.querySelector(`[data-coin-overlay]`)?.classList.remove(`is-visible`),800),this.updateUi(),this.syncTutorial()}finishBattle(e){if(this.phase===`ended`)return;let t=this.bodies.filter(e=>e.alive&&e.team===`player`).length,n=this.bodies.filter(e=>e.alive&&e.team===`ai`).length;this.phase=`ended`,this.shotActive=!1,this.hideAim();let r=$f(this.progress.score),i=Sf(e?`win`:`lose`,t,r),a=Tf(this.wallet,i);this.wallet={...a.wallet,wins:this.wallet.wins+ +!!e,losses:this.wallet.losses+ +!e},this.saveWallet();let o=this.progress.score,s=ap(o,rp(e?`win`:`lose`,t,n));this.progress.score=s.score,this.saveProgress();let c=Xf(o),l=Xf(s.score),u=cp(s.score,this.progress.claimed);this.blip(e?`win`:`lose`),l>c?this.showToast(`필드 ${l} 승급 · 5성 보상 상자 도착`):u.length&&this.showToast(`보상 상자 ${u.length}개 도착 · 보상 및 레벨에서 열기`);let d=this.root.querySelector(`[data-result-overlay]`);d&&d.classList.add(`is-visible`);let f=this.root.querySelector(`.result-title`),p=this.root.querySelector(`.result-copy`),m=this.root.querySelector(`.result-score strong`);f&&(f.textContent=e?`승리`:`아쉬운 패배`,f.dataset.result=e?`win`:`lose`),p&&(p.textContent=e?`남은 스톤 ${t}개 · 필드 스코어 +${s.applied}. 골드 +${$(i.gold)}을 받았습니다.`:s.floored?`필드 ${l}의 최저점 ${$(Zf(s.score))}에 닿아 더 떨어지지 않았습니다. 패배 시에는 보상이 없습니다.`:`상대 스톤 ${n}개가 남아 필드 스코어 ${s.applied}. 패배 시에는 보상 없이 필드 스코어만 반영됩니다.`),m&&(m.textContent=String(this.score).padStart(4,`0`));let h=this.root.querySelector(`[data-result-rewards]`);h&&(h.innerHTML=e?`<div class="reward">${Ih}<b>+${$(i.gold)}</b><span>골드</span></div>`:`<div class="reward reward-none"><b>보상 없음</b><span>패배 · 필드 스코어만 반영</span></div>`);let g=this.root.querySelector(`[data-result-fs]`);if(g){let e=s.applied>0?`+`:``;g.innerHTML=`
        <span class="fs-from">${$(o)}</span>
        <span class="fs-arrow">→</span>
        <b class="fs-now">${$(s.score)}</b>
        <em class="fs-delta${s.applied<0?` is-down`:``}">${e}${$(s.applied)}</em>
        ${s.floored?`<span class="fs-floor">필드 하한 보호</span>`:``}`}let _=this.root.querySelector(`[data-result-boxes]`);_&&(_.innerHTML=u.length?`<span class="result-box-icon">${x_}</span><b>보상 상자 ${u.length}개</b><span>보상 및 레벨에서 열기</span>`:``,_.classList.toggle(`is-visible`,u.length>0)),this.bumpDailyQuest(`play`,1),e&&this.bumpDailyQuest(`win`,1),e?this.spawnFireworks():this.root.querySelector(`[data-result-fireworks]`)?.replaceChildren(),this.updateUi(),this.layoutCamera(),this.syncTutorial()}buildStoneMesh(e,t,n){return Lu(e,{editor:t,team:n,lowPower:this.lowPower})}createBody(e,t,n,r,i,a){let o=a??(t===`player`?Math.max(1,hf(this.wallet,e.id)):1),s=t===`player`?3107839:13804106,c=this.buildStoneMesh(e,i,t),l=new U(new Ni(e.size*1.2,40),new Ur({color:s,transparent:!0,opacity:.24,depthWrite:!1,side:2}));l.rotation.x=-Math.PI/2,l.position.y=-e.size*.35,c.add(l);let u=new U(new W(e.size*1.06,.028,8,44),new Ur({color:s,transparent:!0,opacity:.62}));u.rotation.x=Math.PI/2,u.position.y=-e.size*.3,c.add(u),Iu(c,e,this.crestTexture(e.id),i);let d=new U(new pa(e.size*2.7,e.size*2.7),new Ur({map:this.contactMap??=this.contactTexture(),transparent:!0,depthWrite:!1}));d.rotation.x=-Math.PI/2,d.position.y=-e.size*.37,c.add(d),c.position.set(n,e.size*.4,r),this.scene.add(c);let f={id:this.bodyId++,team:t,kind:e,level:o,mesh:c,velocity:new B,radius:e.size,alive:!0,moving:!1,age:0,shockTriggered:!1,magnetPulse:!1,bob:Math.random()*10,jelly:0,jellyTime:0,ability:id(),clone:!1,flight:0,bounceChain:0,fuse:0,trail:0,curveSign:1,reverseHold:0,grazeHold:0,vortex:0,gravityField:0,blinkUsed:!1,chainTriggered:!1,phoenixUsed:!1,glueHold:0,gluePartner:0,glueStrand:0,quakeTriggered:!1};if(i&&(c.userData.editorBodyId=f.id),e.id===`aura`){let t=new U(new ma(2.7,2.955,64),new Ur({color:16774098,transparent:!0,opacity:.34,depthWrite:!1,side:2,toneMapped:!1}));t.rotation.x=-Math.PI/2,t.position.y=-e.size*.38,c.add(t);let n=new U(new ma(3*.62,1.92,56),new Ur({color:s,transparent:!0,opacity:.16,depthWrite:!1,side:2,toneMapped:!1}));n.rotation.x=-Math.PI/2,n.position.y=-e.size*.37,c.add(n),f.auraRing=t}if(e.id===`shield`){let t=new U(new ha(e.size*1.22,24,16,0,Math.PI*2,0,Math.PI*.62),new Ur({color:11196159,transparent:!0,opacity:.18,side:2,depthWrite:!1,blending:2}));t.position.y=e.size*.18,c.add(t);let n=new U(new W(e.size*1.2,e.size*.02,6,40),new Ur({color:s,transparent:!0,opacity:.7,depthWrite:!1}));n.rotation.x=Math.PI/2,n.position.y=e.size*.06,t.add(n),n.position.y=-e.size*.12,f.shieldDome=t}return f}disposeMesh(e){this.scene.remove(e),e.traverse(e=>{let t=e;t.geometry?.dispose(),Array.isArray(t.material)?t.material.forEach(e=>e.dispose()):t.material?.dispose()}),e.userData.removed=!0}removeBodyMesh(e){e.alive=!1,!e.mesh.userData.removed&&this.disposeMesh(e.mesh)}clearBattleBodies(){this.clearFallers(),this.clearFx();for(let e of this.bodies)this.removeBodyMesh(e);this.bodies.length=0}clearFx(){for(let e of this.fx)this.scene.remove(e.mesh),e.mesh.geometry.dispose(),e.mesh.material.dispose();this.fx=[],this.effects.clear()}dropStone(e){e.alive=!1,e.moving=!1;let t=e.mesh;if(t.userData.removed)return;let n=e.velocity.clone().setY(0);n.lengthSq()<.01&&n.set(P_(-1,1),0,P_(-1,1)),n.normalize().multiplyScalar(Math.max(2.6,e.velocity.length()*.45+2.2)),t.traverse(e=>{let t=e.material;Array.isArray(t)?t.forEach(e=>{e.transparent=!0}):t&&(t.transparent=!0)}),this.fallers.push({mesh:t,velocity:n,spin:new B(P_(-1.6,1.6),P_(-4.6,4.6),P_(-1.6,1.6)),age:0,life:P_(.42,.54)})}updateFalling(e){for(let t=this.fallers.length-1;t>=0;t--){let n=this.fallers[t];n.age+=e;let r=F_(n.age/n.life,0,1);n.velocity.y-=26*e,n.mesh.position.x+=n.velocity.x*e,n.mesh.position.z+=n.velocity.z*e,n.mesh.position.y+=n.velocity.y*e,n.mesh.rotation.x+=n.spin.x*e,n.mesh.rotation.y+=n.spin.y*e,n.mesh.rotation.z+=n.spin.z*e,n.mesh.scale.setScalar(1-.36*r);let i=1-r**1.5;n.mesh.traverse(e=>{let t=e.material;Array.isArray(t)?t.forEach(e=>{e.opacity=i}):t&&(t.opacity=i)}),r>=1&&(this.disposeMesh(n.mesh),this.fallers.splice(t,1))}}clearFallers(){for(let e of this.fallers)this.disposeMesh(e.mesh);this.fallers.length=0}onPointerDown(e){let t=this.boardPoint(e);if(t){if(this.phase===`idle`&&this.tab===`tactics`&&this.subtab===`place`){let n=this.nearestBody(t,this.editorBodies);n?(this.dragBody=n,this.dragPointerId=e.pointerId,this.selectedBody=n,this.selectedKind=n.kind.id,e.target.setPointerCapture?.(e.pointerId)):this.selectedKind&&this.addEditorStone(this.selectedKind,t),this.updateUi()}else if(this.phase===`battle`&&this.tab===`home`&&this.turn===`player`&&!this.shotActive&&this.allSettled()){let n=this.nearestBody(t,this.bodies.filter(e=>e.team===`player`&&e.alive));n&&(this.dragBody=n,this.dragPointerId=e.pointerId,this.dragStart.copy(n.mesh.position),this.currentPull.copy(t),this.selectedBody=n,e.target.setPointerCapture?.(e.pointerId),this.updateAim(t),this.updateUi())}}}onPointerMove(e){if(this.dragPointerId!==e.pointerId||!this.dragBody)return;let t=this.boardPoint(e);if(t){if(this.phase===`idle`){let e=this.dragBody,n=this.editorPoint(t,e.radius);n&&(e.mesh.position.x=n.x,e.mesh.position.z=n.z),this.preventEditorOverlap(e),this.updateUi()}else this.phase===`battle`&&(this.currentPull.copy(t),this.updateAim(t))}}onPointerUp(e){if(this.dragPointerId!==e.pointerId||!this.dragBody)return;let t=this.dragBody;if(this.dragBody=null,this.dragPointerId=-1,this.phase===`idle`)this.saveFormation(!1),this.showToast(`드래그한 위치에 진형을 배치했습니다`);else if(this.phase===`battle`){let e=F_(this.dragStart.distanceTo(this.currentPull),0,a_);this.hideAim(),e>.28?this.launch(t,this.dragStart,this.currentPull,e/a_):this.updateUi()}}onDoubleClick(e){if(this.tab!==`tactics`||this.subtab!==`place`||this.phase!==`idle`)return;let t=this.boardPoint(e);if(!t)return;let n=this.nearestBody(t,this.editorBodies);n&&(this.removeEditorBody(n),this.showToast(`${n.kind.name} 스톤을 제거했습니다`),this.updateUi())}onContextMenu(e){if(e.preventDefault(),this.tab!==`tactics`||this.subtab!==`place`||this.phase!==`idle`)return;let t=this.boardPoint(e);if(!t)return;let n=this.nearestBody(t,this.editorBodies);n&&(this.removeEditorBody(n),this.showToast(`${n.kind.name} 스톤을 제거했습니다`),this.updateUi())}removeEditorBody(e){let t=this.editorBodies.indexOf(e);t>=0&&this.editorBodies.splice(t,1),this.removeBodyMesh(e),this.saveFormation(!1)}removeFormationStone(e){if(this.phase!==`idle`)return;let t=this.editorBodies.find(t=>t.id===e);if(!t)return;let n=t.kind.name;this.removeEditorBody(t),this.selectedBody===t&&(this.selectedBody=this.editorBodies[0]??null),this.updateUi();let r=this.editorBodies.filter(e=>e.alive).length;this.showToast(`${n} 스톤을 제거했습니다 · ${r}/10`)}renderFormationList(){let e=this.root.querySelector(`[data-formation-list]`);if(!e)return;let t=this.editorBodies.filter(e=>e.alive);if(!t.length){e.innerHTML=`<p class="formation-empty">배치된 스톤이 없습니다 · 스톤을 골라 아군 진영을 누르세요</p>`;return}e.innerHTML=t.map(e=>{let t=e.kind;return`<span class="formation-chip" style="--stone:${t.accent}">
          <img src="${s_(t.id)}" alt="" onerror='${c_}' />
          <b>${t.name}</b>
          <button class="formation-remove" data-remove-body="${e.id}" aria-label="${t.name} 스톤 제거">×</button>
        </span>`}).join(``)}editorPoint(e,t){return zf(e.x,e.z,t)?new B(e.x,0,e.z):null}preventEditorOverlap(e){for(let t of this.editorBodies){if(t===e||!t.alive)continue;let n=e.mesh.position.x-t.mesh.position.x,r=e.mesh.position.z-t.mesh.position.z,i=e.radius+t.radius+.12,a=Math.hypot(n,r);if(a<i){let o=a>.001?n/a:1,s=a>.001?r/a:0;e.mesh.position.x=t.mesh.position.x+o*i,e.mesh.position.z=t.mesh.position.z+s*i}}let t=Bf(e.mesh.position.x,e.mesh.position.z,e.radius);e.mesh.position.x=t.x,e.mesh.position.z=t.z}boardPoint(e){let t=this.renderer.domElement.getBoundingClientRect();return this.pointer.set((e.clientX-t.left)/t.width*2-1,-((e.clientY-t.top)/t.height)*2+1),this.raycaster.setFromCamera(this.pointer,this.camera),this.raycaster.ray.intersectPlane(this.boardPlane,this.pointerWorld)?this.pointerWorld.clone():null}nearestBody(e,t){let n=null,r=1/0;for(let i of t){if(!i.alive)continue;let t=Math.hypot(e.x-i.mesh.position.x,e.z-i.mesh.position.z);t<i.radius*1.45&&t<r&&(r=t,n=i)}return n}updateAim(e){if(!this.dragBody)return;let t=this.dragBody.kind.id===`sniper`,n=this.dragBody.kind.id===`curve`,r=this.dragBody.mesh.position.clone().setY(.7),i=this.tmp.copy(this.dragBody.mesh.position).sub(e).setY(0),a=F_(i.length(),0,a_)/a_;if(i.lengthSq()<.001)return;i.normalize();let o=t?16735342:2450411,s=1.4+a*4.7*(t?1.7:1);this.aimArrow.position.copy(r),this.aimArrow.setDirection(i),this.aimArrow.setLength(s,Math.min(.9,.25+a*.42),Math.min(.45,.14+a*.18)),this.aimArrow.setColor(new H(o)),this.aimArrow.visible=!0;let c=t?Xu({x:this.dragBody.mesh.position.x,z:this.dragBody.mesh.position.z},{x:i.x,z:i.z},{x:i_.x,z:i_.z}):null;if(c?(this.aimBouncePoints[0].set(this.dragBody.mesh.position.x,.72,this.dragBody.mesh.position.z),this.aimBouncePoints[1].set(c.hit.x,.72,c.hit.z),this.aimBouncePoints[2].set(c.hit.x+c.direction.x*(2.4+a*4.2),.72,c.hit.z+c.direction.z*(2.4+a*4.2)),this.aimBounceLine.geometry.setFromPoints(this.aimBouncePoints),this.aimBounceLine.computeLineDistances(),this.aimBounceLine.visible=!0,this.aimBounceRing.position.set(c.hit.x,.06,c.hit.z),this.aimBounceRing.visible=!0):(this.aimBounceLine.visible=!1,this.aimBounceRing.visible=!1),n){let e=(7.5+a*25)*Af(this.dragBody.kind,this.dragBody.level),t=Math.min(1,19/Math.max(1,e)),n=wd({x:this.dragBody.mesh.position.x,z:this.dragBody.mesh.position.z},{x:i.x,z:i.z},this.curveFlip,e,t,24),r=0;for(let e=0;e<n.length&&!(Math.abs(n[e].x)>i_.x-.1||Math.abs(n[e].z)>i_.z-.1);e++)r=e;this.drawCurveLine(n.slice(0,Math.max(2,r+1)),.74),this.aimCurveLine.material.color.setHex(16744366)}else this.aimCurveLine.visible=!1;this.aimRing.position.set(this.dragBody.mesh.position.x,.05,this.dragBody.mesh.position.z),this.aimRing.scale.setScalar(1+a*.36),this.aimRing.material.color.setHex(o),this.aimRing.visible=!0;let l=this.root.querySelector(`.power-value`),u=this.root.querySelector(`.power-track i`);l&&(l.textContent=`${Math.round(a*100)}%`),u&&(u.style.transform=`scaleX(${a})`),this.root.querySelector(`[data-aim-hud]`)?.classList.add(`is-visible`),this.root.querySelector(`[data-battle-panel]`)?.classList.add(`is-aiming`)}hideAim(){this.aimArrow.visible=!1,this.aimRing.visible=!1,this.aimBounceLine&&(this.aimBounceLine.visible=!1),this.aimBounceRing&&(this.aimBounceRing.visible=!1),this.aimCurveLine&&(this.aimCurveLine.visible=!1),this.root.querySelector(`[data-aim-hud]`)?.classList.remove(`is-visible`),this.root.querySelector(`[data-battle-panel]`)?.classList.remove(`is-aiming`)}drawCurveLine(e,t){let n=Math.min(e.length,this.aimCurvePoints.length/3);if(n<2){this.aimCurveLine.visible=!1;return}for(let r=0;r<n;r++)this.aimCurvePoints[r*3]=e[r].x,this.aimCurvePoints[r*3+1]=t,this.aimCurvePoints[r*3+2]=e[r].z;let r=this.aimCurveLine.geometry,i=r.getAttribute(`position`);i.needsUpdate=!0,r.setDrawRange(0,n),this.aimCurveLine.computeLineDistances(),this.aimCurveLine.visible=!0}launch(e,t,n,r){if(!e.alive||this.shotActive)return;let i=this.tmp.copy(t).sub(n).setY(0);if(i.lengthSq()<.01)return;i.normalize();let a=ld(e.ability),o=e.ability.frozen,s=e.ability.pressed;o&&this.clearFrost(e),s&&this.clearPress(e);let c=(7.5+r*25)*Af(e.kind,e.level)*a;e.velocity.copy(i.multiplyScalar(c)),e.moving=!0,e.age=0,e.flight=0,e.shockTriggered=!1,e.magnetPulse=!1,e.bounceChain=0,e.fuse=0,e.trail=0,e.reverseHold=0,e.grazeHold=0,e.vortex=0,e.gravityField=0,e.blinkUsed=!1,e.chainTriggered=!1,e.glueHold=0,e.gluePartner=0,e.glueStrand=0,e.quakeTriggered=!1,this.shotBody=e,e.kind.id===`curve`&&(e.curveSign=e.team===`ai`?Math.random()<.5?1:-1:this.curveFlip),this.setGhostFade(e,e.kind.id===`ghost`),this.shotActive=!0,this.settleTime=0,this.blip(`shot`),e.team===`player`&&this.tutorialLayer?.notify({type:`shot`});let l=a<1?` · ${o&&s?`빙결+중력압박`:o?`빙결`:`중력 압박`}로 속도 -${Math.round((1-a)*100)}%`:``;this.showToast(`${e.level>1?`Lv.${e.level} `:``}${e.kind.name} 스톤 발사 · ${Math.round(r*100)}%${l}`),this.updateUi()}allSettled(){return Wp(this.bodies.filter(e=>e.alive).map(e=>e.velocity.length()))}parkAll(){for(let e of this.bodies)e.alive&&(e.velocity.set(0,0,0),e.moving=!1,e.mesh.rotation.x=0,e.mesh.rotation.z=0,e.mesh.scale.set(1,1,1),e.jelly=0,e.mesh.position.y=e.radius*.4,this.setGhostFade(e,!1))}updateBattle(e){if(this.updateBodies(e),this.phase===`battle`&&(this.turn===`ai`&&!this.shotActive&&(this.aiDelay-=e,this.aiDelay<=0&&this.aiTakeTurn()),this.shotActive)){this.settleTime+=e;let t=this.allSettled();!this.bodies.some(e=>e.alive&&e.fuse>0)&&(Kp(t,this.settleTime)||Gp(this.settleTime))&&(t||this.parkAll(),this.shotActive=!1,this.endTurn())}}updateBodies(e){for(let t of this.bodies){if(!t.alive)continue;if(t.age+=e,t.reverseHold>0&&(t.reverseHold=Math.max(0,t.reverseHold-e)),t.grazeHold>0&&(t.grazeHold=Math.max(0,t.grazeHold-e)),t.gravityField>0&&(t.gravityField=Math.max(0,t.gravityField-e)),t.vortex>0&&(t.vortex=Math.max(0,t.vortex-e)),t.glueHold>0&&(t.glueHold=Math.max(0,t.glueHold-e),this.applyGlue(t,e)),t.auraRing){let e=t.auraRing.material;e.opacity=.26+Math.sin(performance.now()*.0018+t.bob)*.08}if(t.fuse>0){let n=t.fuse;t.fuse=Math.max(0,t.fuse-e),Math.floor(n*14)!==Math.floor(t.fuse*14)&&this.trailMark(t.mesh.position,16742963,t.radius*1.9),t.fuse===0&&this.triggerBomber(t)}if(t.jelly>0){t.jellyTime+=e;let n=Zp(t.jelly,t.jellyTime);t.mesh.scale.set(n.x,n.y,n.z),Qp(t.jellyTime)&&(t.jelly=0,t.mesh.scale.set(1,1,1))}let n=t.velocity.length(),r=t.moving;if(t.moving){let i=Hp(n,t.kind.friction,e);if(t.velocity.multiplyScalar(n>1e-4?i/n:0),t.flight+=e,t.kind.id===`curve`&&t.flight<=1.15&&t.velocity.lengthSq()>.01){let n=t.curveSign*Cd*e,r=Math.cos(n),i=Math.sin(n),a=t.velocity.x,o=t.velocity.z;t.velocity.x=a*r+o*i,t.velocity.z=o*r-a*i}if(t.kind.id===`blink`&&!t.blinkUsed&&t.velocity.lengthSq()>.01){let e=t.velocity.clone().setY(0).normalize();Bd(t.kind.id,t.blinkUsed,t.moving,this.gapAhead(t,e))&&this.blinkHop(t,e)}if(sd(t.kind.id,t.ability,t.moving,t.flight,t.velocity.length())){let e=cd({x:t.velocity.x,z:t.velocity.z});t.velocity.set(e.x,0,e.z),t.ability.boosterUsed=!0,this.ringFlash(t.mesh.position,6222024,1.5),this.noteAbility(t.team),this.showToast(`부스터 · 가속 대시!`)}if(t.mesh.position.x+=t.velocity.x*e,t.mesh.position.z+=t.velocity.z*e,t.mesh.position.y=t.radius*.4+Math.sin(t.age*18+t.bob)*Math.min(.16,n*.005),t.mesh.rotation.y+=n*e*.18,(t.kind.id===`speed`||t.kind.id===`booster`||t.kind.id===`ghost`)&&n>3.2&&(t.trail-=e,t.trail<=0)){t.trail=t.kind.id===`speed`?.045:.06;let e=t.kind.id===`speed`?1623270:t.kind.id===`booster`?1027726:9338088;this.trailMark(t.mesh.position,e,t.radius*.86)}if(Math.abs(t.mesh.position.x)>i_.x+t.radius||Math.abs(t.mesh.position.z)>i_.z+t.radius){this.eliminate(t);continue}(i<=0||Up(t.velocity.length()))&&(t.velocity.set(0,0,0),t.moving=!1,t.mesh.position.y=t.radius*.4,t.kind.id===`magnet`&&(t.magnetPulse=!0,t.trail=0,this.ringFlash(t.mesh.position,16740294,Yu),this.noteAbility(t.team)),this.setGhostFade(t,!1),dd(t.kind.id,t.ability,r,t.moving)&&this.startBomberFuse(t),Pd(t.kind.id,r,t.moving)&&this.pressField(t),rf(t.kind.id,r,t.moving)&&!t.quakeTriggered&&this.triggerQuake(t),Ud(t.kind.id,r,t.moving)&&this.startVortex(t))}else t.mesh.position.y=t.radius*.4+Math.sin(performance.now()*.0014+t.bob)*.028,t.kind.id===`magnet`&&t.magnetPulse&&(t.trail-=e,t.trail<=0&&(t.trail=.16,this.trailMark(t.mesh.position,16740294,Yu*.55))),t.gravityField>0&&(t.trail-=e,t.trail<=0&&(t.trail=.14,this.trailMark(t.mesh.position,13213951,jd*.5))),t.vortex>0&&(t.trail-=e,t.trail<=0&&(t.trail=.1,this.swirlMark(t.mesh.position,1.68)))}this.updateFx(e);let t=this.bodies.filter(e=>e.alive);for(let e=0;e<t.length;e++)for(let n=e+1;n<t.length;n++)this.collide(t[e],t[n]);for(let n of t)n.kind.id===`magnet`&&n.magnetPulse&&this.applyMagnet(n,e);for(let n of t)n.vortex>0&&this.applyVortex(n,e);for(let e of t)this.applyGraze(e)}collide(e,t){if(!e.alive||!t.alive)return;let n=e.team===t.team;if(pd(e.kind.id,n,e.moving)||pd(t.kind.id,n,t.moving)){let r=pd(e.kind.id,n,e.moving)?e:t;--r.trail,r.trail<=0&&(r.trail=.12,this.trailMark(r.mesh.position,13220095,r.radius*.9));return}let r=t.mesh.position.x-e.mesh.position.x,i=t.mesh.position.z-e.mesh.position.z,a=e.radius+t.radius,o=Math.hypot(r,i);if(o<=.001||o>=a)return;let s=r/o,c=i/o,l=a-o,u=1/Tu(e.kind,e.level),d=1/Tu(t.kind,t.level),f=u+d;e.mesh.position.x-=s*l*(u/f),e.mesh.position.z-=c*l*(u/f),t.mesh.position.x+=s*l*(d/f),t.mesh.position.z+=c*l*(d/f);let p=t.velocity.x-e.velocity.x,m=t.velocity.z-e.velocity.z,h=p*s+m*c;if(h>0)return;let g=-(1+F_((Eu(e.kind,e.level)+Eu(t.kind,t.level))*.5,.35,1.3))*h/f,_=Math.hypot(e.velocity.x,e.velocity.z),v=Math.hypot(t.velocity.x,t.velocity.z),y=Vu(t.kind.id,e.kind.id)*Od(t.kind.id,e.kind.id,e.kind.mass),b=Vu(e.kind.id,t.kind.id)*Od(e.kind.id,t.kind.id,t.kind.mass),x=ad(e.kind.id,e.ability)*this.auraScaleFor(e),S=ad(t.kind.id,t.ability)*this.auraScaleFor(t),C=Math.abs(h);if(C>.7&&(e.jelly=Xp(C,e.kind.mass),e.jellyTime=0,t.jelly=Xp(C,t.kind.mass),t.jellyTime=0),e.velocity.x-=g*s*u*x*y,e.velocity.z-=g*c*u*x*y,t.velocity.x+=g*s*d*S*b,t.velocity.z+=g*c*d*S*b,e.moving=!0,t.moving=!0,e.age=0,t.age=0,C>5.5){let n=new B((e.mesh.position.x+t.mesh.position.x)/2,.35,(e.mesh.position.z+t.mesh.position.z)/2);this.effects.puff(n,Math.min(1.4,C/9))}for(let[n,r,i]of[[e,_,t],[t,v,e]]){if(n.kind.id!==`bouncer`)continue;let e=Math.hypot(n.velocity.x,n.velocity.z),t=Uu(`bouncer`,r,e,n.bounceChain);t>e+.05&&e>1e-4&&(n.velocity.multiplyScalar(t/e),n.bounceChain+=1,this.ringFlash(n.mesh.position,12029183,n.radius*2.1),this.noteAbility(n.team))}let w=Math.max(0,-h);if(!n){for(let[r,i,a]of[[e,t,-1],[t,e,1]]){let e=vd(r.kind.id,n,w);e<=0||r.reverseHold>0||(r.reverseHold=_d,i.velocity.x+=s*e*a,i.velocity.z+=c*e*a,i.moving=!0,i.age=0,this.reverseYank(r,i))}for(let[r,i,a]of[[e,t,1],[t,e,-1]]){let e=Ld(r.kind.id,n,w);e<=0||(i.velocity.x+=s*e*a,i.velocity.z+=c*e*a,i.moving=!0,i.age=0,this.mirrorFlash(r,i,e))}for(let[n,r]of[[e,t],[t,e]])n.kind.id!==`chain`||n.chainTriggered||(n.chainTriggered=!0,this.chainShock(n,r));for(let[r,i]of[[e,t],[t,e]])if(Yd(r.kind.id,n,w)&&!(r.glueHold>0&&r.gluePartner===i.id)){for(let[e,t]of[[r,i],[i,r]])e.glueHold=Kd,e.gluePartner=t.id,e.glueStrand=0;this.glueFlash(r,i)}}if(n)for(let[r,i]of[[e,t],[t,e]]){if(r.kind.id!==`relay`)continue;let e=Math.hypot(r.velocity.x,r.velocity.z);if(!$d(r.kind.id,n,e))continue;let t=ef({x:r.velocity.x,z:r.velocity.z});i.velocity.set(t.x,0,t.z),i.moving=!0,i.age=0,r.velocity.set(0,0,0),r.moving=!1,r.mesh.position.y=r.radius*.4,this.relayFlash(r,i,t)}for(let[n,r,i]of[[e,t,-1],[t,e,1]]){let t=Ku(n.kind.id,r===e?_:v);if(t<=0||!n.moving)continue;let a=Math.hypot(n.velocity.x,n.velocity.z);a<.001?(n.velocity.x+=s*t*i,n.velocity.z+=c*t*i):n.velocity.multiplyScalar((a+t)/a);let o=Math.hypot(r.velocity.x,r.velocity.z);o>t&&r.velocity.multiplyScalar((o-t)/o),this.trailMark(n.mesh.position,9302125,n.radius*1.5),this.noteAbility(n.team)}n||(x<1&&od(e.kind.id,e.ability)&&this.shieldFlash(e),S<1&&od(t.kind.id,t.ability)&&this.shieldFlash(t),ud(e.kind.id,n,t.ability.frozen)&&(this.applyFrost(t),this.noteAbility(e.team)),ud(t.kind.id,n,e.ability.frozen)&&(this.applyFrost(e),this.noteAbility(t.team))),e.kind.id===`shockwave`&&!e.shockTriggered&&this.triggerShockwave(e),t.kind.id===`shockwave`&&!t.shockTriggered&&this.triggerShockwave(t),hd(e.kind.id,e.ability,e.moving)&&this.spawnSplitClone(e),hd(t.kind.id,t.ability,t.moving)&&this.spawnSplitClone(t),this.score+=e.team===t.team?2:12}shieldFlash(e){this.noteAbility(e.team),this.ringFlash(e.mesh.position,11064565,e.radius*2.6),this.effects.burst(e.mesh.position.clone().setY(e.radius*.5),13625855,24,6.5);let t=e.shieldDome;t&&(e.mesh.remove(t),t.traverse(e=>{let t=e;t.geometry?.dispose(),Array.isArray(t.material)?t.material.forEach(e=>e.dispose()):t.material?.dispose()}),e.shieldDome=void 0),this.showToast(`실드 · 방어막이 깨지며 첫 피격을 절반으로 막았습니다`)}applyFrost(e){if(e.ability.frozen)return;e.ability.frozen=!0;let t=new U(new da(e.radius*1.1,1),new Ur({color:12577535,transparent:!0,opacity:.42,depthWrite:!1}));t.position.y=e.radius*.4,e.mesh.add(t),e.frost=t,this.ringFlash(e.mesh.position,12577535,e.radius*2.2),this.effects.burst(e.mesh.position.clone().setY(e.radius*.5),14086911,22,5.5),this.showToast(`프리즈 · ${e.team===`player`?`아군`:`적`} ${e.kind.name} 스톤이 얼었습니다`)}clearFrost(e){e.ability.frozen=!1,e.frost&&=(e.mesh.remove(e.frost),e.frost.traverse(e=>{let t=e;t.geometry?.dispose(),Array.isArray(t.material)?t.material.forEach(e=>e.dispose()):t.material?.dispose()}),void 0)}setGhostFade(e,t){e.kind.id===`ghost`&&e.mesh.traverse(e=>{let n=e,r=Array.isArray(n.material)?n.material:n.material?[n.material]:[];for(let e of r){let n=e;n.userData.baseOpacity===void 0&&(n.userData.baseOpacity=n.opacity??1),n.transparent=!0,n.opacity=t?Math.min(n.userData.baseOpacity,.52):n.userData.baseOpacity}})}startBomberFuse(e){e.ability.bomberTriggered=!0,e.fuse=qu,this.ringFlash(e.mesh.position,16742963,e.radius*2.2),this.showToast(`봄버 · 0.5초 뒤 폭발합니다!`)}triggerBomber(e){e.ability.bomberTriggered=!0,e.fuse=0,this.noteAbility(e.team);let t=e.mesh.position.clone();for(let n of this.bodies){if(!n.alive||n.team===e.team||n===e)continue;let r=n.mesh.position.x-t.x,i=n.mesh.position.z-t.z,a=Math.hypot(r,i);if(a<.01)continue;let o=fd(a);o<=0||(n.velocity.x+=r/a*o,n.velocity.z+=i/a*o,n.moving=!0,n.age=0,this.trailMark(n.mesh.position,16756838,n.radius*1.4))}this.ringFlash(t,16734751,$u),this.ringFlash(t,16766046,$u*.62),this.effects.burst(t.clone().setY(.6),16747066,40,9),this.effects.puff(t,1.6),this.showToast(`봄버 · 지연 폭발! 주변 스톤을 ${Math.round(ed)}의 힘으로 밀어냈습니다`)}spawnSplitClone(e){e.ability.splitterTriggered=!0,this.noteAbility(e.team);let t=md({x:e.velocity.x,z:e.velocity.z},Math.random()<.5?1:-1),n=Math.hypot(t.x,t.z)||1,r=e.radius*1.5,i=e.mesh.position.x-t.z/n*r,a=e.mesh.position.z+t.x/n*r,o=this.createBody(e.kind,e.team,i,a,!1,e.level);o.mesh.scale.setScalar(td),o.radius=e.kind.size*td,o.mesh.position.y=o.radius*.4,o.clone=!0,o.ability.splitterTriggered=!0,o.velocity.set(t.x,0,t.z),o.moving=!0,o.age=0,o.flight=0,this.bodies.push(o),this.ringFlash(o.mesh.position,16766826,o.radius*2.6),this.ringFlash(e.mesh.position,11991001,e.radius*1.8),this.effects.burst(o.mesh.position.clone().setY(.4),11991001,20,6),this.showToast(`스플리터 · 분신이 갈라져 나갔습니다`)}ringFlash(e,t,n){let r=new U(new W(n*.45,.06+n*.012,6,36),new Ur({color:t,transparent:!0,opacity:.9,depthWrite:!1,toneMapped:!1}));r.rotation.x=-Math.PI/2,r.position.set(e.x,.34,e.z),this.scene.add(r),this.fx.push({mesh:r,life:0,max:.62})}trailMark(e,t,n){let r=new U(new W(n,.07,6,26),new Ur({color:t,transparent:!0,opacity:.82,depthWrite:!1,toneMapped:!1}));r.rotation.x=-Math.PI/2,r.position.set(e.x,.09,e.z),this.scene.add(r),this.fx.push({mesh:r,life:0,max:.42,grow:-.62})}updateFx(e){for(let t of this.fx){t.life+=e;let n=Math.min(1,t.life/t.max);t.mesh.scale.setScalar(Math.max(.05,1+n*(t.grow??2.4)));let r=t.mesh.material;r.opacity=.9*(1-n)}for(let e of this.fx.filter(e=>e.life>=e.max))this.scene.remove(e.mesh),e.mesh.geometry.dispose(),e.mesh.material.dispose();this.fx=this.fx.filter(e=>e.life<e.max),this.effects.update(e)}triggerShockwave(e){e.shockTriggered=!0,this.noteAbility(e.team);let t=Ju*(1+(e.level-1)*.04);for(let n of this.bodies){if(!n.alive||n.team===e.team||n===e)continue;let r=n.mesh.position.x-e.mesh.position.x,i=n.mesh.position.z-e.mesh.position.z,a=Math.hypot(r,i);if(a>t||a<.01)continue;let o=(1-a/t)*9;n.velocity.x+=r/a*o,n.velocity.z+=i/a*o,n.moving=!0,this.trailMark(n.mesh.position,16766046,n.radius*1.3)}this.ringFlash(e.mesh.position,16756794,t),this.effects.burst(e.mesh.position.clone().setY(.5),16766046,28,7.5),this.showToast(`쇼크웨이브 · 충격파로 주변 스톤을 밀어냈습니다`)}applyMagnet(e,t){let n=!1,r=Yu*(1+(e.level-1)*.04);for(let i of this.bodies){if(!i.alive||i.team===e.team||i===e)continue;let a=e.mesh.position.x-i.mesh.position.x,o=e.mesh.position.z-i.mesh.position.z,s=Math.hypot(a,o);if(s>r||s<.05)continue;let c=(1-s/r)*4.2;i.velocity.x+=a/s*c*t*12,i.velocity.z+=o/s*c*t*12,i.moving=!0,i.trail-=t,i.trail<=0&&(i.trail=.14,this.trailMark(i.mesh.position,16740294,i.radius*.9)),n=!0}n||(e.magnetPulse=!1)}gapAhead(e,t){let n=1/0,r=e.mesh.position.x,i=e.mesh.position.z;if(Math.abs(t.x)>.001){let i=(t.x>0?i_.x:-i_.x)-r;n=Math.min(n,Math.abs(i)/Math.abs(t.x)-e.radius)}if(Math.abs(t.z)>.001){let r=(t.z>0?i_.z:-i_.z)-i;n=Math.min(n,Math.abs(r)/Math.abs(t.z)-e.radius)}for(let a of this.bodies){if(a===e||!a.alive)continue;let o=a.mesh.position.x-r,s=a.mesh.position.z-i,c=o*t.x+s*t.z;c<=0||Math.abs(o*t.z-s*t.x)>e.radius+a.radius+.45||(n=Math.min(n,c-e.radius-a.radius))}return n}blinkHop(e,t){e.blinkUsed=!0,this.noteAbility(e.team);let n=e.mesh.position.clone(),r=F_(n.x+t.x*Rd,-i_.x+e.radius+.05,i_.x-e.radius-.05),i=F_(n.z+t.z*Rd,-i_.z+e.radius+.05,i_.z-e.radius-.05);e.mesh.position.set(r,e.radius*.4,i);let a=e.mesh.position.clone();this.ringFlash(n,16747208,e.radius*2.4),this.ringFlash(a,16766700,e.radius*2.9),this.effects.burst(n.clone().setY(.4),16747208,16,5.2),this.effects.burst(a.clone().setY(.4),16769264,18,5.6),this.arcFlash([n.clone().setY(.62),a.clone().setY(.62)],16727717,.85,.12),this.showToast(`블링크 · 장애물을 뛰어넘어 뒤쪽에 착지했습니다`)}pressField(e){this.noteAbility(e.team),e.gravityField=Nd;let t=jd*(1+(e.level-1)*.04),n=0;for(let r of this.bodies)r.alive&&r!==e&&r.team!==e.team&&Fd(Math.hypot(r.mesh.position.x-e.mesh.position.x,r.mesh.position.z-e.mesh.position.z),t)&&(this.applyPress(r),n+=1);this.fieldRing(e.mesh.position,13213951,t),this.effects.burst(e.mesh.position.clone().setY(.5),13213951,26,6.4),this.showToast(n?`그래비티 · ${n}개 스톤을 눌러 다음 발사 거리를 ${Math.round((1-Md)*100)}% 줄였습니다`:`그래비티 · 중력장을 펼쳤지만 닿은 스톤이 없습니다`)}applyPress(e){if(e.ability.pressed||(e.ability.pressed=!0,e.pressShell))return;let t=new U(new ha(e.radius*1.14,20,12,0,Math.PI*2,0,Math.PI*.55),new Ur({color:3808348,transparent:!0,opacity:.34,depthWrite:!1,side:2}));t.position.y=e.radius*.05,t.scale.set(1,.72,1),e.mesh.add(t),e.pressShell=t,this.ringFlash(e.mesh.position,13213951,e.radius*2.2)}clearPress(e){e.ability.pressed=!1,e.pressShell&&=(e.mesh.remove(e.pressShell),e.pressShell.traverse(e=>{let t=e;t.geometry?.dispose(),Array.isArray(t.material)?t.material.forEach(e=>e.dispose()):t.material?.dispose()}),void 0)}startVortex(e){this.noteAbility(e.team),e.vortex=Vd;let t=4*(1+(e.level-1)*.04);this.ringFlash(e.mesh.position,2795720,t),this.ringFlash(e.mesh.position,741228,t*.6);for(let n=0;n<3;n++)this.swirlMark(e.mesh.position,t*(.7+n*.14),n*.12);this.effects.burst(e.mesh.position.clone().setY(.45),8384767,26,5.6),this.showToast(`보텍스 · 소용돌이가 모두를 한가운데로 끌어모읍니다`)}applyVortex(e,t){let n=4*(1+(e.level-1)*.04);for(let r of this.bodies){if(!r.alive||r===e)continue;let i=e.mesh.position.x-r.mesh.position.x,a=e.mesh.position.z-r.mesh.position.z,o=Math.hypot(i,a),s=Wd(o,n);s<=0||(r.velocity.x+=i/o*s*t*1.6,r.velocity.z+=a/o*s*t*1.6,r.moving=!0,r.trail-=t,r.trail<=0&&(r.trail=.12,this.trailMark(r.mesh.position,r.team===e.team?2795720:741228,r.radius*.9)))}}applyGraze(e){if(e.kind.id!==`spike`||!e.moving||e.grazeHold>0)return;let t=e.velocity.length();if(!(t<1.4))for(let n of this.bodies){if(!n.alive||n===e||n.team===e.team)continue;let r=n.mesh.position.x-e.mesh.position.x,i=n.mesh.position.z-e.mesh.position.z,a=Math.hypot(r,i);if(a<.001)continue;let o=e.radius+n.radius;if(a>o+.42||a<o-.02)continue;let s=Sd(e.kind.id,!1,t);if(s<=0)continue;let c=e.velocity.x/t,l=e.velocity.z/t;n.velocity.x+=c*s,n.velocity.z+=l*s,n.moving=!0,n.age=0,e.grazeHold=.12,this.noteAbility(e.team),this.effects.burst(n.mesh.position.clone().setY(.4),14483302,10,4.4),this.trailMark(n.mesh.position,14483302,n.radius*1.1);return}}reverseYank(e,t){this.noteAbility(e.team);let n=t.mesh.position.clone().setY(.5),r=e.mesh.position.clone().setY(.5),i=n.clone().lerp(r,.5),a=-(r.z-n.z),o=r.x-n.x,s=Math.hypot(a,o)||1;i.x+=a/s*.9,i.z+=o/s*.9,this.arcFlash([n,i,r],9121704,1,.14),this.ringFlash(r,14060543,e.radius*2.6),this.effects.burst(t.mesh.position.clone().setY(.42),14060543,12,4.6),this.showToast(`리버스 · 적을 내 쪽으로 끌어당겼습니다`)}mirrorFlash(e,t,n){this.noteAbility(e.team);let r=e.mesh.position.clone().setY(.55),i=t.mesh.position.clone().setY(.55);this.arcFlash([i,r],7176857,.8,.12),this.ringFlash(e.mesh.position,15397887,e.radius*2.8),this.effects.burst(r,14674422,16,5.4),this.showToast(`미러 · 받은 충격의 70%를 되돌려 반격했습니다 (${n.toFixed(1)})`)}chainShock(e,t){this.noteAbility(e.team);let n=t.mesh.position.clone().setY(.5),r=this.bodies.filter(n=>n.alive&&n.team!==e.team&&n!==t).map(e=>({id:e.id,x:e.mesh.position.x,z:e.mesh.position.z})),i=Ad({x:n.x,z:n.z},r,6);if(!i){this.ringFlash(n,11066623,t.radius*1.8);return}let a=this.bodies.find(e=>e.id===i.id);if(!a)return;let o=a.mesh.position.clone().setY(.5),s=[n];for(let e=1;e<=3;e++){let t=e/4,r=n.clone().lerp(o,t),i=-(o.z-n.z),a=o.x-n.x,c=Math.hypot(i,a)||1,l=(e%2==0?1:-1)*.42*(1-t);r.x+=i/c*l,r.z+=a/c*l,s.push(r)}s.push(o),this.arcFlash(s,2063072,1,.13);let c=a.mesh.position.x-t.mesh.position.x,l=a.mesh.position.z-t.mesh.position.z,u=Math.hypot(c,l)||1;a.velocity.x+=c/u*kd,a.velocity.z+=l/u*kd,a.moving=!0,a.age=0,this.ringFlash(a.mesh.position,2789360,a.radius*2.4),this.effects.burst(o,11066623,18,5.6),this.showToast(`체인 · 연쇄 충격이 ${a.kind.name} 스톤까지 닿았습니다`)}revivePhoenix(e){e.phoenixUsed=!0,this.noteAbility(e.team);let t=e.team===`player`,n={x:0,z:t?q.zNear+2.4:-(q.zNear+2.4)};for(let r=0;r<40;r++){let r=t?{x:P_(-q.x+1.2,q.x-1.2),z:P_(q.zNear+1.2,q.zFar-1.2)}:{x:P_(-q.x+1.2,q.x-1.2),z:P_(-q.zFar+1.2,-q.zNear-1.2)},i=t?Bf(r.x,r.z,e.radius):Uf(r.x,r.z,e.radius*Hf);if(this.bodies.every(t=>!t.alive||t===e||Math.hypot(t.mesh.position.x-i.x,t.mesh.position.z-i.z)>e.radius+t.radius+.2)){n=i;break}}return e.alive=!0,e.moving=!1,e.velocity.set(0,0,0),e.mesh.position.set(n.x,e.radius*.4,n.z),e.mesh.rotation.set(0,0,0),e.mesh.scale.set(1,1,1),e.age=0,e.flight=0,this.flameBurst(e.mesh.position.clone()),this.showToast(`피닉스 · 불꽃으로 부활했습니다 (1회)`),this.updateUi(),!0}flameBurst(e){this.ringFlash(e,16742938,2.6),this.ringFlash(e,16765286,1.5),this.ringFlash(e,14694959,3.4);for(let t=0;t<3;t++){let n=e.clone().setY(.35+t*.4);this.effects.burst(n,t===1?16765286:16742938,14,5.4+t)}this.trailMark(e,16756838,1.5)}applyGlue(e,t){let n=this.bodies.find(t=>t.id===e.gluePartner&&t.alive);if(!n||n===e){e.glueHold=0,e.gluePartner=0;return}let r=Xd({x:e.velocity.x,z:e.velocity.z,mass:Tu(e.kind,e.level)},{x:n.velocity.x,z:n.velocity.z,mass:Tu(n.kind,n.level)},Zd(t));if(e.velocity.set(r.x,0,r.z),n.velocity.set(r.x,0,r.z),Math.hypot(r.x,r.z)>.06&&(e.moving=!0,n.moving=!0),e.glueStrand-=t,e.glueStrand<=0){e.glueStrand=Jd;let t=e.mesh.position.clone().lerp(n.mesh.position,.5).setY(.3);this.effects.burst(t,12179818,3,2.4)}e.glueHold<=0&&(e.gluePartner=0,n.glueHold=0,n.gluePartner=0)}glueFlash(e,t){this.noteAbility(e.team);let n=e.mesh.position.clone().lerp(t.mesh.position,.5).setY(.36);this.effects.burst(n,12179818,14,4.6),this.ringFlash(e.mesh.position,12179818,e.radius*2.2),this.ringFlash(t.mesh.position,14938010,t.radius*2),this.trailMark(t.mesh.position,9087026,t.radius*1.1),this.showToast(`글루 · ${t.kind.name} 스톤에 붙어 ${Kd.toFixed(1)}초 함께 미끄러집니다`)}relayFlash(e,t,n){this.noteAbility(e.team);let r=e.mesh.position.clone().setY(.5),i=t.mesh.position.clone().setY(.5),a=new B(n.x,0,n.z);a.lengthSq()>.001&&i.addScaledVector(a.normalize(),1.2),this.arcFlash([r,i],16756838,.42,.1),this.ringFlash(e.mesh.position,16762762,e.radius*1.9),this.ringFlash(t.mesh.position,16742936,t.radius*2.4),this.effects.burst(t.mesh.position.clone().setY(.5),16762762,16,5.4),this.showToast(`릴레이 · ${t.kind.name} 스톤에 바톤을 넘겼습니다 (1.3배)`)}triggerQuake(e){e.quakeTriggered=!0,this.noteAbility(e.team);let t=tf*(1+(e.level-1)*.04),n=0;for(let r of this.bodies){if(!r.alive||r===e||r.team===e.team)continue;let i=r.mesh.position.x-e.mesh.position.x,a=r.mesh.position.z-e.mesh.position.z,o=Math.hypot(i,a);if(o<.01)continue;let s=af(o,t);s<=0||(r.velocity.x+=i/o*s,r.velocity.z+=a/o*s,r.moving=!0,r.age=0,n+=1,this.trailMark(r.mesh.position,13346691,r.radius*1.3))}this.ringFlash(e.mesh.position,13346691,t),this.ringFlash(e.mesh.position,11043932,t*.72),this.ringFlash(e.mesh.position,15984340,t*.44);let r=new U(new Ni(t*.9,48),new Ur({color:11901560,transparent:!0,opacity:.16,depthWrite:!1,side:2}));r.rotation.x=-Math.PI/2,r.position.set(e.mesh.position.x,.062,e.mesh.position.z),this.scene.add(r),this.fx.push({mesh:r,life:0,max:.9,grow:.18});for(let n=0;n<4;n+=1){let r=n/4*Math.PI*2+.4,i=new U(new Mi(.07,.008,t*.86),new Ur({color:9071178,transparent:!0,opacity:.42,depthWrite:!1}));i.rotation.y=r,i.position.set(e.mesh.position.x+Math.sin(r)*t*.42,.066,e.mesh.position.z+Math.cos(r)*t*.42),this.scene.add(i),this.fx.push({mesh:i,life:0,max:.9,grow:-.1})}this.effects.puff(e.mesh.position.clone(),1.3),this.effects.burst(e.mesh.position.clone().setY(.4),13346691,24,6.2),this.showToast(n?`퀘이크 · 지진으로 ${n}개 스톤을 ${Math.round(nf)}의 힘으로 밀어냈습니다`:`퀘이크 · 지진을 일으켰지만 닿은 스톤이 없습니다`)}auraScaleFor(e){let t=0;for(let n of this.bodies){if(!n.alive||n===e||n.team!==e.team||n.kind.id!==`aura`)continue;let r=3*(1+(n.level-1)*.04);of(Math.hypot(n.mesh.position.x-e.mesh.position.x,n.mesh.position.z-e.mesh.position.z),r)&&(t+=1)}return sf(t)}arcFlash(e,t,n=.4,r=.085){if(e.length<2)return;let i=new U(new _a(new qi(e),Math.max(8,e.length*8),r,6,!1),new Ur({color:t,transparent:!0,opacity:1,depthWrite:!1,toneMapped:!1}));i.frustumCulled=!1,this.scene.add(i),this.fx.push({mesh:i,life:0,max:n,grow:-.15})}fieldRing(e,t,n){this.ringFlash(e,t,n),this.ringFlash(e,3808348,n*.62);let r=new U(new Ni(n*.94,44),new Ur({color:2756933,transparent:!0,opacity:.3,depthWrite:!1}));r.rotation.x=-Math.PI/2,r.position.set(e.x,.055,e.z),this.scene.add(r),this.fx.push({mesh:r,life:0,max:1.05,grow:.2});let i=new U(new ma(n*.9,n*.98,48),new Ur({color:t,transparent:!0,opacity:.55,depthWrite:!1,side:2}));i.rotation.x=-Math.PI/2,i.position.set(e.x,.06,e.z),this.scene.add(i),this.fx.push({mesh:i,life:0,max:1.05,grow:.12})}swirlMark(e,t,n=0){let r=new U(new W(t,.075,6,40,Math.PI*1.4),new Ur({color:748940,transparent:!0,opacity:.9,depthWrite:!1,toneMapped:!1}));r.rotation.x=-Math.PI/2,r.rotation.z=n*Math.PI*3,r.position.set(e.x,.1+n,e.z),this.scene.add(r),this.fx.push({mesh:r,life:0,max:.5,grow:-.5})}eliminate(e){if(!e.alive)return;if(Gd(e.kind.id,e.phoenixUsed)){this.revivePhoenix(e);return}let t=e.team!==`player`;if(e.frost=void 0,this.dropStone(e),e.clone){this.updateUi();return}if(t){this.score+=100,this.phase===`battle`&&this.turn===`player`&&this.bumpDailyQuest(`knockout`,1),this.showToast(`${e.kind.name} OUT · +100`);let t=this.shotBody;t&&t.alive&&t.kind.id===`nova`&&e.team!==t.team&&cf(t.kind.id,this.novaChainSpent,1)&&(this.novaChainAvailable=!0)}else this.score=Math.max(0,this.score-20),this.showToast(`아군 스톤이 아레나 밖으로 떨어졌습니다`);this.updateUi();let n=this.bodies.some(e=>e.alive&&e.team===`player`),r=this.bodies.some(e=>e.alive&&e.team===`ai`);(!r||!n)&&this.finishBattle(n&&!r)}endTurn(){if(this.phase===`battle`){for(let e=this.bodies.length-1;e>=0;--e){let t=this.bodies[e];if(!t.alive){this.bodies.splice(e,1);continue}t.clone&&(this.removeBodyMesh(t),this.bodies.splice(e,1))}if(this.novaChainAvailable&&!this.novaChainSpent&&this.shotBody&&this.shotBody.alive&&this.shotBody.kind.id===`nova`){this.novaChainSpent=!0,this.novaChainAvailable=!1,this.shotActive=!1,this.settleTime=0,this.selectedBody=this.shotBody,this.selectedKind=this.shotBody.kind.id,this.showToast(`노바 · 장외 성공! 턴이 이어집니다 — 한 번 더 발사하세요`),this.updateUi();return}this.novaChainAvailable=!1,this.novaChainSpent=!1,this.turn=this.turn===`player`?`ai`:`player`,this.turnNumber+=+(this.turn===`player`),this.aiDelay=this.turn===`ai`?.78:0,this.selectedBody=null,this.updateUi()}}aiTakeTurn(){let e=this.bodies.filter(e=>e.alive&&e.team===`ai`),t=this.bodies.filter(e=>e.alive&&e.team===`player`);if(!e.length||!t.length)return;let n=Lp(this.progress.score),r=[...e].sort((e,t)=>e.mesh.position.z-t.mesh.position.z)[0],i=t[Math.floor(Math.random()*t.length)];if(Math.random()<n.smart){let e=e=>Math.min(i_.x-Math.abs(e.mesh.position.x),i_.z-Math.abs(e.mesh.position.z));i=[...t].sort((t,n)=>e(t)-e(n))[0]}let a=r.mesh.position.clone(),o=i.mesh.position.clone();o.x+=P_(-n.aimError,n.aimError),o.z+=P_(-n.aimError*.38,n.aimError*.38);let s=a.clone().sub(o.sub(a).normalize().multiplyScalar(P_(1.9,3.6)));this.selectedBody=r,this.launch(r,a,s,P_(n.powerMin,n.powerMax))}updateUi(){let e=this.phase===`battle`||this.phase===`coin`||this.phase===`ended`;this.root.querySelector(`.app-shell`)?.classList.toggle(`is-battling`,e&&this.phase!==`ended`),document.body.dataset.phase=this.phase,this.root.querySelectorAll(`[data-wallet="gold"]`).forEach(e=>{e.textContent=vh(this.wallet.gold,this.adminMode,$)}),this.root.querySelectorAll(`[data-wallet="tokens"]`).forEach(e=>{e.textContent=vh(this.wallet.tokens,this.adminMode,$)}),this.root.querySelectorAll(`[data-wallet="cards"]`).forEach(e=>{e.textContent=vh(mf(this.wallet),this.adminMode,$)});let t=this.editorBodies.filter(e=>e.alive).length;this.root.querySelectorAll(`.formation-count`).forEach(e=>{e.textContent=`${t} / 10`});let n=this.root.querySelector(`.meter-track i`);n&&(n.style.transform=`scaleX(${t/10})`);let r=this.root.querySelector(`[data-record]`);r&&(r.textContent=`${this.wallet.wins}승 ${this.wallet.losses}패`);let i=Xf(this.progress.score),a=F_(this.progress.score-Qf(i)[0],0,500),o=$f(this.progress.score),s=cp(this.progress.score,this.progress.claimed);this.root.querySelectorAll(`[data-level-gauge]`).forEach(e=>{e.style.transform=`scaleX(${a/500})`}),this.root.querySelectorAll(`[data-pass-meter]`).forEach(e=>{e.style.transform=`scaleX(${a/500})`}),this.root.querySelectorAll(`[data-pass-count]`).forEach(e=>{e.textContent=`${$(this.progress.score-Qf(i)[0])}/500`}),this.root.querySelectorAll(`[data-reward-level]`).forEach(e=>{e.textContent=`Lv.${o}`}),this.root.querySelectorAll(`[data-box-badge]`).forEach(e=>{e.textContent=s.length?`상자 ${s.length}`:``,e.classList.toggle(`is-ready`,s.length>0)});let c=Math.max(0,10-t),l=this.root.querySelector(`[data-deck-count]`);l&&(l.textContent=`${t}/10`);let u=this.root.querySelector(`[data-deck-note]`);u&&(u.textContent=c>0?`스톤 10개를 모두 배치해 주세요 (현재 ${t}/10)`:`10/10 · 전투 준비 완료`,u.classList.toggle(`is-ready`,c===0)),this.renderFormationList(),this.root.querySelectorAll(`[data-action="start-match"]`).forEach(e=>e.classList.toggle(`is-short`,t<10)),this.updateDailyBadge(),this.renderDailyQuests();let d=this.root.querySelectorAll(`[data-sound-toggle]`);for(let e of d)e.innerHTML=this.sfxOn?y_:b_,e.classList.toggle(`is-off`,!this.sfxOn);this.renderRoad();let f=e?this.bodies.filter(e=>e.alive&&e.team===`player`).length:t,p=this.bodies.filter(e=>e.alive&&e.team===`ai`).length;this.root.querySelectorAll(`.player-count`).forEach(e=>this.paintHudCount(e,`player`,f)),this.root.querySelectorAll(`.ai-count`).forEach(e=>this.paintHudCount(e,`ai`,p)),this.root.querySelector(`[data-battle-hud]`)?.classList.toggle(`is-visible`,this.phase===`battle`||this.phase===`coin`);let m=this.root.querySelector(`.turn-label`),h=this.root.querySelector(`.turn-number`);m&&(m.textContent=this.phase===`coin`?`COIN TOSS`:this.turn===`player`?`YOUR TURN`:`AI THINKING`),h&&(h.textContent=`TURN ${String(this.turnNumber).padStart(2,`0`)} · ${String(this.score).padStart(4,`0`)}`);let g=this.selectedBody?.kind??Au(this.selectedKind),_=this.root.querySelector(`[data-selected-card]`);if(_){_.style.setProperty(`--stone`,g.accent);let e=_.querySelector(`[data-selected-portrait]`);e&&(e.src=s_(g.id));let t=_.querySelector(`.selected-name`),n=_.querySelector(`.selected-tag`),r=_.querySelector(`.selected-ability`);t&&(t.textContent=g.name),n&&(n.textContent=`${g.tag} · Lv.${Math.max(1,hf(this.wallet,g.id))}`),r&&(r.textContent=g.ability);let i=_.querySelector(`[data-action="curve-flip"]`);i&&(i.hidden=g.id!==`curve`,i.textContent=this.curveFlip>0?`커브 ← 좌`:`커브 → 우`),_.classList.toggle(`is-visible`,(this.phase===`battle`||this.phase===`ended`)&&!!this.selectedBody)}this.renderDeck(),this.renderCollection(),this.renderDetail(),this.renderShop()}renderRoad(){let e=this.progress.score,t=Xf(e),[n,r]=Qf(t),i=F_(e-n,0,500),a=$f(e),o=cp(e,this.progress.claimed);this.root.querySelectorAll(`[data-field]`).forEach(e=>{e.textContent=String(t)}),this.root.querySelectorAll(`[data-field-score]`).forEach(t=>{t.textContent=$(e)}),this.root.querySelectorAll(`[data-road-fs]`).forEach(t=>{t.textContent=$(e)}),this.root.querySelectorAll(`[data-road-score]`).forEach(t=>{t.textContent=$(e)}),this.root.querySelectorAll(`[data-road-field]`).forEach(e=>{e.textContent=String(t)}),this.root.querySelectorAll(`[data-road-range]`).forEach(e=>{e.textContent=`${$(n)} – ${$(r)}`}),this.root.querySelectorAll(`[data-road-left]`).forEach(n=>{n.textContent=$(Math.max(0,t*500-e))}),this.root.querySelectorAll(`[data-road-floor]`).forEach(t=>{t.textContent=$(Zf(e))}),this.root.querySelectorAll(`[data-road-level]`).forEach(e=>{e.textContent=`리워드 Lv.${a}`}),this.root.querySelectorAll(`[data-level-current]`).forEach(e=>{e.textContent=`Lv.${a}`});let s=this.root.querySelector(`[data-road-meter]`);s&&(s.style.transform=`scaleX(${i/500})`),this.root.querySelectorAll(`[data-box-count]`).forEach(e=>{e.textContent=o.length?`받을 상자 ${o.length}개`:`받을 상자 없음`,e.classList.toggle(`is-ready`,o.length>0)});let c=this.root.querySelector(`[data-claim-next]`),l=this.root.querySelector(`[data-claim-all]`);c&&(c.disabled=!o.length),l&&(l.disabled=!o.length);let u=`${e}:${t}:${this.progress.claimed.length}:${o.length}`;if(this.roadSignature===u)return;this.roadSignature=u,this.renderTrophyRoad(e,t);let d=this.root.querySelector(`[data-level-list]`);if(d){let e=Math.max(4,Math.min(10,a+1));d.innerHTML=Array.from({length:e},(e,t)=>{let n=t+1,[r,i]=ep(n);return`<li class="level-row${n===a?` is-current`:``}">
          <b>Lv.${n}</b><span>${$(r)} – ${$(i)}</span><em>${np(n)}</em>
        </li>`}).join(``)}}renderTrophyRoad(e,t){let n=this.root.querySelector(`[data-road-nodes]`);if(!n)return;let r=new Set(this.progress.claimed),i=t<=5?1:t-3,a=t+2,o=[],s=!1,c=()=>`<li class="tr-here" data-road-pin>
        <span class="tr-avatar">FS</span>
        <span class="tr-here-copy"><b>${$(e)}</b><small>현재 필드 스코어</small></span>
      </li>`,l=t=>{s||t>e||(o.push(c()),s=!0)};for(let t=a;t>=i;t--){let[n]=Qf(t),i=n+500-50;for(let t=i;t>n;t-=50)l(t),o.push(this.trophyNode(t,e,r));t>1&&o.push(this.fieldBanner(t)),n>0&&(l(n),o.push(this.trophyNode(n,e,r)))}s||o.push(c()),n.innerHTML=o.join(``),requestAnimationFrame(()=>{let e=this.root.querySelector(`[data-road-track]`),t=this.root.querySelector(`[data-road-pin]`);e&&t&&(e.scrollTop=Math.max(0,t.offsetTop-e.clientHeight*.62))})}trophyNode(e,t,n){let r=n.has(e),i=op(e),a=!r&&e<=t,o=r?`is-claimed`:a?`is-ready`:`is-locked`,s=r?k_:a?`<em>열기</em>`:T_,c=a?`data-claim="${e}"`:r?`disabled`:`data-locked="${e}"`,l=r||a?``:`<p class="tr-lock-note">${$(e)}점 도달 시 잠금 해제 · ${$(Math.max(0,e-t))}점 남음</p>`;return`<li class="tr-node ${o}${i?` is-field`:``}" data-node="${e}">
        <span class="tr-dot"></span>
        <button class="tr-card" ${c}>
          <span class="tr-badge">${i?O_:x_}</span>
          <span class="tr-copy">
            <b>${$(e)}점</b>
            <small>${i?`5성 확정 상자`:`보상 상자 · 1~5성`}</small>
          </span>
          <span class="tr-state">${s}</span>
        </button>
        ${l}
      </li>`}fieldBanner(e){let t=(e-1)*500;return`<li class="tr-field" data-field-banner="${e}">
        <span class="tr-field-tag">FIELD ${e}</span>
        <b>필드 ${e} 진입</b>
        <small>${$(t)}점 · 리워드 Lv.${$f(t)} · 5성 확정</small>
      </li>`}renderDeck(){let e=new Map;for(let t of this.editorBodies)t.alive&&e.set(t.kind.id,(e.get(t.kind.id)??0)+1);let t=new Set(this.editorBodies.filter(e=>e.alive).map(e=>Math.max(1,hf(this.wallet,e.kind.id)))),n=t.size?[...t].reduce((e,t)=>e+t,0)/t.size:1,r=this.root.querySelector(`[data-deck-name]`);r&&(r.textContent=`진형 A · 평균 Lv.${Number.isInteger(n)?n:n.toFixed(1)}`);let i=this.root.querySelector(`[data-deck-stones]`);if(i){let t=[...e.entries()].slice(0,6);i.innerHTML=t.length?t.map(([e,t])=>{let n=Au(e),r=Math.max(1,hf(this.wallet,e));return`<span class="deck-chip" style="--stone:${n.accent}"><img src="${s_(n.id)}" alt="" onerror='${c_}' />${n.name}${t>1?`<b>×${t}</b>`:``}<small>Lv.${r}</small></span>`}).join(``):`<span class="deck-empty">전술 탭에서 스톤을 배치하세요</span>`}let a=Au(this.selectedKind),o=this.root.querySelector(`[data-picked-name]`);o&&(o.textContent=a.name);let s=this.root.querySelector(`[data-picked-portrait]`);s&&(s.src=s_(a.id));let c=this.root.querySelector(`[data-picked-state]`);if(c){let e=this.placedCounts().get(a.id)??0,t=e>=2;c.textContent=t?`최대 ${e}/2 배치됨`:`배치 가능`,c.classList.toggle(`is-full`,t)}}placedCounts(){let e=new Map,t=this.phase===`idle`&&this.editorBodies.length?this.editorBodies.filter(e=>e.alive).map(e=>e.kind.id):this.formation.map(e=>e.kind);for(let n of t)e.set(n,(e.get(n)??0)+1);return e}renderCollection(){let e=this.root.querySelector(`[data-collection]`);if(!e)return;let t=this.root.querySelector(`[data-collection-count]`),n=vf(this.wallet);t&&(t.textContent=`보유 ${vh(mf(this.wallet),this.adminMode,$)}장 · ${n.length}/${Du.length}종`);let r=this.placedCounts(),i=this.upgradeField(),a=(e,t)=>{let n=Math.max(1,hf(this.wallet,e.id)),a=this.selectedKind===e.id,o=r.get(e.id)??0,s=o>=2,c=If(this.wallet,e.id,i),l=``,u=``;if(t){let t=c.maxed?`MAX`:this.adminMode?`∞`:`${$(c.cards)}/${$(c.cardsNeeded??0)}`,n=c.maxed||this.adminMode?1:c.progress,r=c.canUpgrade?`<span class="stone-up" aria-label="업그레이드 가능">${C_}</span>`:``;c.canUpgrade&&(u=` is-upgradable`),l=`
            <span class="stone-progress" role="progressbar" aria-label="${e.name} 카드 ${t}" aria-valuemin="0" aria-valuemax="${c.cardsNeeded??1}" aria-valuenow="${c.maxed?c.cardsNeeded??1:Math.min(c.cards,c.cardsNeeded??1)}">
              <span class="stone-track"><i style="transform:scaleX(${n.toFixed(3)})"></i></span>
              <b class="stone-need">${t}${r}</b>
            </span>`}return`
        <button class="stone-tile${a?` is-selected`:``}${t?``:` is-locked`}${u}" data-stone="${e.id}"${t?` data-card-state="${c.gauge}"`:``} style="--stone:${e.accent}">
          <img class="stone-portrait" src="${s_(e.id)}" alt="" onerror='${c_}' />
          <span class="stone-main">
            <b>${e.name}</b>
            <small>${t?`${e.tag} · Lv.${n}`:`${e.tag} · 잠김`}</small>${l}
          </span>
          <span class="stone-tags">
            ${t?`<span class="stone-deploy${s?` is-full`:``}">${s?`최대 ${o}/2 배치됨`:`배치 가능`}</span>`:`<span class="stone-lock">${T_}${bf(e.id)}</span>`}
            <span class="stone-rarity ${e.rarity}">${Fu[e.rarity]}</span>
          </span>
        </button>`},o=Du.filter(e=>n.includes(e.id)),s=Du.filter(e=>!n.includes(e.id)),c=s.length?`
      <button class="collection-locked-toggle" type="button" data-action="toggle-locked" aria-expanded="${this.lockedOpen}">
        <span class="clt-label">${T_}<b>잠긴 스톤</b><small>${s.length}종</small></span>
        <span class="clt-chevron">${S_}</span>
      </button>${this.lockedOpen?`
      <div class="collection-locked-list">${s.map(e=>a(e,!1)).join(``)}
      </div>`:``}`:``;e.innerHTML=o.map(e=>a(e,!0)).join(``)+c}renderDetail(){let e=this.root.querySelector(`[data-stone-modal]`),t=this.root.querySelector(`[data-stone-modal] [data-stone-detail]`);if(!e||!t)return;if(!this.stoneModalKind){this.stoneDemo.active&&this.stoneDemo.stop(),this.detailSignature=``,e.hidden=!0,document.body.dataset.stonePopup=``;return}let n=Au(this.stoneModalKind),r=_f(this.wallet,n.id),i=Math.max(1,hf(this.wallet,n.id)),a=gf(this.wallet,n.id),o=this.upgradeField(),s=jf(o),c=bf(n.id),l=this.placedCounts().get(n.id)??0,u=this.editorBodies.filter(e=>e.alive).length,d=i>=11,f=Pf(i,n.rarity),p=r&&!d&&i>=s,m=f?a>=f.cards:!1,h=f?this.wallet.gold>=f.gold:!1,g=!!(r&&!d&&!p&&f&&m&&h),_=r&&this.phase===`idle`&&u<10&&l<2,v=`스톤 카드`,y=vh(a,this.adminMode,$),b=1;r?!d&&f?(v=`Lv.${i+1} 카드`,y=`${vh(a,this.adminMode,$)} / ${f.cards}`,b=this.adminMode?1:Math.min(1,a/f.cards)):d&&(v=`스톤 카드`,y=`${vh(a,this.adminMode,$)} · 최고 레벨`):(v=`잠금 해제 토큰`,y=`${vh(this.wallet.tokens,this.adminMode,$)} / ${c}`,b=this.adminMode?1:Math.min(1,this.wallet.tokens/c));let x=Lf(n,i),S=d?`최고 레벨`:p?`필드 ${Math.min(7,Math.floor(o)+1)} 도달 시 Lv.${i+1}`:`Lv.${i} → Lv.${i+1}`,C=``;r?d?C=`Lv.11 최고 레벨입니다`:p?C=`필드 ${Math.min(7,Math.floor(o)+1)} 도달 시 Lv.${i+1} 해금`:this.adminMode?C=`관리자 모드 · 재화와 카드가 무제한입니다`:f&&!m&&!h?C=`카드 ${f.cards-a}장 · 골드 ${$(f.gold-this.wallet.gold)}이 더 필요합니다`:f&&!m?C=`카드 ${f.cards-a}장이 더 필요합니다`:f&&!h?C=`골드 ${$(f.gold-this.wallet.gold)}이 더 필요합니다`:f&&(C=`Lv.${i+1}로 올릴 수 있습니다`):C=`토큰 ${c}개로 잠금 해제할 수 있습니다`;let w=``;w=r?l>0?`<button class="sm-btn sm-equip is-on" type="button" data-action="unequip-stone"><b>필드에서 제거</b><small>${l}/2 배치됨</small></button>`:`<button class="sm-btn sm-equip" type="button" data-action="equip-stone" ${_?``:`disabled`}><b>필드에 배치</b><small>${u>=10?`필드 가득 참 (10/10)`:`필드에 바로 배치`}</small></button>`:`<button class="sm-btn sm-equip" type="button" disabled><b>필드에 배치</b><small>잠금 해제 후 가능</small></button>`;let T=``;if(r)T=d||!f?`<button class="sm-btn sm-upgrade" type="button" disabled><b>최고 레벨</b><small>Lv.11 달성</small></button>`:`<button class="sm-btn sm-upgrade" type="button" data-upgrade="${n.id}" ${g?``:`disabled`}><b>업그레이드</b><small>${Ih} ${$(f.gold)} 골드 · 카드 ${this.adminMode?`∞`:$(a)}/${f.cards}</small></button>`;else{let e=this.wallet.tokens<c&&!this.adminMode;T=`<button class="sm-btn sm-upgrade sm-unlock" type="button" data-unlock="${n.id}" ${e?`disabled`:``}><b>잠금 해제</b><small>${Lh} ${c} 토큰</small></button>`}let E=$g[n.id]??n.tag,D=`
      <button class="sm-close" type="button" data-action="stone-modal-close" aria-label="닫기">${N_}</button>
      <header class="sm-top">
        <div class="sm-art">
          <span class="sm-thumb" style="--stone:${n.accent}">
            <img src="${s_(n.id)}" alt="" onerror='${c_}' />
          </span>
          <div class="sm-gauge">
            <span class="sm-gauge-head"><small>${v}</small><b>${y}</b></span>
            <span class="sm-gauge-track"><i style="transform:scaleX(${b.toFixed(3)})"></i></span>
          </div>
        </div>
        <div class="sm-id">
          <h3 class="sm-name" id="sm-title">${n.name}</h3>
          <p class="sm-lv">${r?`Lv. ${i}`:`잠김`}</p>
          <div class="sm-chips">
            <span class="sm-chip"><small>등급</small><b class="sm-rarity ${n.rarity}">${Fu[n.rarity]}</b></span>
            <span class="sm-chip"><small>역할</small><b>${n.tag}</b></span>
          </div>
        </div>
      </header>
      <section class="sm-demo" style="--stone:${n.accent}" aria-label="${n.name} 능력 시연">
        <header class="sm-demo-head">
          <span class="sm-demo-live"><i></i>LIVE DEMO</span>
          <b>능력 시연</b>
          <small>${E}</small>
        </header>
        <canvas class="sm-demo-canvas" data-stone-demo width="360" height="132" role="img" aria-label="${n.name} 능력 모션 시연"></canvas>
      </section>
      <section class="sm-panel">
        <div class="sm-panel-head"><span>능력</span><em>${r?`필드 ${l}/2`:`미보유`}</em></div>
        <p class="sm-ability">${n.ability}</p>
      </section>
      <section class="sm-panel">
        <div class="sm-panel-head"><span>스탯</span><em>${S}</em></div>
        <div class="sm-stats">
          ${x.map(e=>`<div class="sm-stat"><small>${e.label}</small><b>${e.value}</b>${e.next?`<i>${e.next}</i>`:`<i class="is-flat">—</i>`}</div>`).join(``)}
        </div>
      </section>
      ${C?`<p class="sm-note">${C}</p>`:``}
      <footer class="sm-actions">${w}${T}</footer>
    `;if(!e.hidden&&this.detailSignature===D)return;this.detailSignature=D,t.innerHTML=D,e.hidden=!1,document.body.dataset.stonePopup=`on`;let ee=t.querySelector(`[data-stone-demo]`);ee&&this.stoneDemo.startDemo(ee,n.id)}upgradeSelected(e){let t=this.upgradeField(),n=Ff(this.wallet,e,t);if(!n.ok){this.showToast(n.reason??`업그레이드할 수 없습니다`),this.updateUi();return}this.wallet=n.wallet,this.saveWallet(),this.bumpDailyQuest(`upgrade`,1),this.updateUi(),this.renderDetail(),this.blip(`win`),this.showToast(`${Au(e).name} Lv.${n.level} 업그레이드 완료 · 무게 +5% · 속도 +4% · 탄성 +1.5%`)}productCard(e){let t=this.wallet.tokens<e.price,n=e.icon===`chest`?Fh((e.boxStars??0)>=4?`box-chest-premium.png`:`box-chest.png`):e.icon===`pack`?Fh(`stone-cards.png`):e.icon===`stone`?Fh(e.special?`stone-card-gold.png`:`stone-card.png`):``,r=n||o_(e.icon);return`
      <article class="product plate${t?` is-short`:``}">
        <img class="product-icon${n?` is-art`:``}" src="${r}" alt="" onerror='${c_}' />
        <div class="product-info">
          <b>${e.name}</b>
          <p>${e.description}</p>
        </div>
        <button class="price-btn" data-buy="${e.id}" ${t?`disabled`:``}>
          ${Lh}
          <b>${e.price}</b>
        </button>
      </article>`}renderShop(){let e=this.root.querySelector(`[data-update-drop]`),t=this.root.querySelector(`[data-update-box]`);if(t){let e=vp(this.updateDropClaimed);t.disabled=!e,t.innerHTML=e?`<b>무료 (1회)</b><small>5번 눌러 등급 UP</small>`:`<b>수령 완료</b><small>다음 업데이트에 다시</small>`}e&&e.classList.toggle(`is-claimed`,!vp(this.updateDropClaimed));let n=this.root.querySelector(`[data-shop-grid]`);n&&(n.innerHTML=Df.filter(e=>!e.boxStars&&!e.unlockRandom).map(e=>this.productCard(e)).join(``));let r=this.root.querySelector(`[data-box-grid]`);r&&(r.innerHTML=Df.filter(e=>e.boxStars).map(e=>this.productCard(e)).join(``));let i=this.root.querySelector(`[data-shop-box]`);if(i){i.hidden=this.shopBoxQueue.length===0;let e=i.querySelector(`[data-shop-box-count]`);e&&(e.textContent=String(this.shopBoxQueue.length))}let a=this.root.querySelector(`[data-unlock-grid]`);if(a){let e=yf(this.wallet),t=Df.find(e=>e.unlockRandom),n=e.map(e=>{let t=Au(e),n=bf(e),r=this.wallet.tokens<n;return`<article class="unlock-card${r?` is-short`:``}" style="--stone:${t.accent}">
          <img class="unlock-icon" src="${s_(t.id)}" alt="" onerror='${c_}' />
          <div class="unlock-info"><b>${t.name}</b><p>${t.tag} · ${Fu[t.rarity]}</p></div>
          <button class="price-btn" data-unlock="${t.id}" ${r?`disabled`:``}>${Lh}<b>${n}</b></button>
        </article>`});t&&e.length>1&&n.push(this.productCard(t)),a.innerHTML=n.length?n.join(``):`<p class="empty-note">모든 스톤을 보유하고 있습니다</p>`}}pendingBoxes(){return cp(this.progress.score,this.progress.claimed)}loadShopBoxes(){try{let e=localStorage.getItem(V_),t=e?JSON.parse(e):[];return Array.isArray(t)?t.map(Number).filter(e=>Number.isFinite(e)).map(dp):[]}catch{return[]}}saveShopBoxes(){try{localStorage.setItem(V_,JSON.stringify(this.shopBoxQueue))}catch{}this.queueSync()}openShopBox(){let e=this.shopBoxQueue[0];if(e===void 0){this.showToast(`미개봉 상자가 없습니다`);return}this.openBoxStage({source:`shop`,value:0,baseStars:e,returnView:`shop`})}claimNext(){if(this.boxStage)return;let e=this.pendingBoxes();if(!e.length){this.showToast(`받을 보상 상자가 없습니다`);return}this.openBoxStage({source:`milestone`,value:e[0],baseStars:mp(e[0]),returnView:`road`})}claimMilestone(e){if(!this.boxStage){if(!this.pendingBoxes().includes(e)){this.showToast(`아직 받을 수 없는 보상입니다`);return}this.openBoxStage({source:`milestone`,value:e,baseStars:mp(e),returnView:`road`})}}claimAll(){if(this.boxStage)return;let e=this.pendingBoxes();if(!e.length)return;let t=$f(this.progress.score),n=[];for(let r of e){let e=Ep(pp(mp(r)),t,this.wallet);this.wallet=Dp(this.wallet,e),n.push(e),this.progress.claimed.includes(r)||(this.progress.claimed=[...this.progress.claimed,r])}this.saveProgress(),this.saveWallet(),this.bumpDailyQuest(`box`,e.length),this.blip(`win`),this.openBoxSummary(n)}openBoxStage(e){this.clearBoxTimers(),this.boxSummary=null,this.boxStage={source:e.source,value:e.value,baseStars:dp(e.baseStars),stars:dp(e.baseStars),tapsLeft:5,tapped:0,finished:!1,returnView:e.returnView},this.navigate(`box`),this.renderBoxStage()}openShopOpen(e){this.clearBoxTimers(),this.boxSummary=null;let t=dp(e.baseStars),n={source:`shop-open`,value:0,baseStars:t,stars:t,tapsLeft:0,tapped:0,finished:!1,returnView:`shop`,reward:e.reward,productName:e.productName};this.boxStage=n,this.navigate(`box`),this.renderBoxStage();let r=this.root.querySelector(`[data-box-stage] .bs-scene`);r&&(r.classList.remove(`is-shaking`),r.offsetWidth,r.classList.add(`is-shaking`,`is-charging`)),this.spawnSparks(t),this.boxTimers.push(window.setTimeout(()=>this.finishShopOpen(n),520))}finishShopOpen(e){if(this.boxStage!==e||e.finished||!e.reward)return;e.finished=!0;let t=e.reward,n=this.boxArtFor(e.stars,!0);this.boxArtReady(n).then(()=>{this.boxStage===e&&this.revealOpenBox(e,n,t)})}openBoxSummary(e){this.clearBoxTimers(),this.boxSummary=e;let t=e.reduce((e,t)=>Math.max(e,t.stars),1);this.boxStage={source:`milestone`,value:0,baseStars:t,stars:t,tapsLeft:0,tapped:0,finished:!0,returnView:`road`},this.navigate(`box`),this.renderBoxStage()}renderBoxStage(){let e=this.root.querySelector(`[data-box-stage]`),t=this.boxStage;if(!e||!t)return;this.preloadBoxArt();let n=this.boxSummary,r=this.root.querySelector(`[data-box-stage] .bs-scene`),i=this.root.querySelector(`[data-box-tapbar]`),a=this.root.querySelector(`[data-box-lift]`),o=this.root.querySelector(`[data-box-batch]`),s=this.root.querySelector(`[data-box-done]`),c=this.root.querySelector(`[data-box-title]`),l=this.root.querySelector(`[data-box-grade]`);e.dataset.stars=String(t.stars);let u=t.source===`shop-open`&&!t.finished;e.dataset.mode=n?`batch`:t.finished?`done`:u?`opening`:`tap`,e.dataset.taps=String(t.tapsLeft),e.dataset.heat=String(t.tapped),l&&(l.textContent=t.source===`shop-open`?`OPEN`:gp[t.stars]);let d=this.root.querySelector(`[data-box-art]`);d&&(d.src=Fh(this.boxArtFor(t.stars,t.finished))),i&&(i.hidden=!!n||t.finished||t.source===`shop-open`),r&&(r.hidden=!1,t.finished?r.classList.add(`is-open`):r.classList.remove(`is-open`,`is-tapped`,`is-up`,`is-charging`,`is-shaking`)),a&&!t.finished&&(a.innerHTML=``),o&&(o.hidden=!n,o.innerHTML=n?this.boxSummaryHtml(n):``),n&&this.armRewardPop(Array.from(this.root.querySelectorAll(`[data-box-batch] .bs-pop`)),!1),c&&(c.textContent=n?`모두 열기`:t.finished?t.source===`shop-open`?`${t.productName??`상품`} 개봉`:`${gp[t.stars]} 보상 상자`:t.source===`update`?`업데이트 기념 무료 상자`:t.source===`shop-open`?`${t.productName??`상품`} 여는 중…`:`${gp[t.baseStars]} ${t.source===`shop`?`상점`:`보상`} 상자`),s&&(s.hidden=!t.finished),this.renderBoxTaps(),this.renderBoxStars()}boxArtFor(e,t){let n=e>=4;return t?n?`box-chest-premium-open.png`:`box-chest-open.png`:n?`box-chest-premium.png`:`box-chest.png`}renderBoxStars(e=0){let t=this.boxStage,n=this.root.querySelector(`[data-box-stars]`);n&&t&&(n.dataset.stars=String(t.stars),e>0?(n.classList.remove(`is-popping`),n.offsetWidth,n.classList.add(`is-popping`)):n.classList.remove(`is-popping`),n.innerHTML=Array.from({length:5},(n,r)=>{let i=r<t.stars,a=i&&r===t.stars-1&&e>0?` is-pop`:``;return`<span class="bs-star${i?` is-on`:``}${a}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.2 3 6.2 6.8.9-5 4.7 1.3 6.8L12 17.5 5.9 20.8 7.2 14 2.2 9.3l6.8-.9z"/></svg></span>`}).join(``),e>0&&(n.dataset.pop=String(e)))}renderBoxTaps(){let e=this.boxStage;if(!e)return;let t=this.root.querySelector(`[data-box-taps]`);t&&(t.textContent=String(e.tapsLeft));let n=this.root.querySelector(`[data-box-pips]`);n&&(n.innerHTML=Array.from({length:5},(t,n)=>`<i class="${n<e.tapped?`is-used`:n===e.tapped?`is-next`:``}"></i>`).join(``));let r=this.root.querySelector(`[data-box-stage]`);r&&(r.dataset.taps=String(e.tapsLeft),r.dataset.heat=String(e.tapped));let i=this.root.querySelector(`[data-box-hint]`);i&&!i.hidden&&(i.textContent=e.source===`shop-open`?`여는 중…`:e.baseStars>=5?`5성 확정 상자 · 누를수록 골드 광채가 강해집니다 · 남은 ${e.tapsLeft}번`:e.tapsLeft>0?`상자를 눌러 등급을 올리세요 · 남은 ${e.tapsLeft}번`:`상자가 열립니다…`)}tapBox(){let e=this.boxStage;if(!e||this.boxSummary||e.finished||e.tapsLeft<=0||e.source===`shop-open`)return;let t=fp(e.stars);--e.tapsLeft,e.tapped+=1,e.stars=t.stars;let n=this.root.querySelector(`[data-box-stage]`);n&&(n.dataset.stars=String(e.stars),n.dataset.heat=String(e.tapped));let r=this.root.querySelector(`[data-box-grade]`);r&&(r.textContent=gp[e.stars]);let i=this.root.querySelector(`[data-box-art]`);i&&(i.src=Fh(this.boxArtFor(e.stars,!1))),this.renderBoxTaps(),this.renderBoxStars(t.upgraded?e.stars:0),this.bounceBox(t.upgraded),this.spawnSparks(e.stars),this.blip(t.upgraded?`win`:`tap`),e.tapsLeft<=0&&(this.root.querySelector(`[data-box-stage] .bs-scene`)?.classList.add(`is-charging`),this.boxTimers.push(window.setTimeout(()=>this.finishBoxOpen(),440)))}bounceBox(e){let t=this.root.querySelector(`[data-box-stage] .bs-scene`);t&&(t.classList.remove(`is-tapped`,`is-up`),t.offsetWidth,t.classList.add(`is-tapped`),e&&t.classList.add(`is-up`),this.boxTimers.push(window.setTimeout(()=>t.classList.remove(`is-tapped`,`is-up`),640)))}preloadBoxArt(){for(let e of[`box-chest.png`,`box-chest-open.png`,`box-chest-premium.png`,`box-chest-premium-open.png`]){if(this.boxArtCache.has(e))continue;let t=new Image;t.decoding=`async`,t.src=Fh(e),this.boxArtCache.set(e,t)}}boxArtReady(e){this.preloadBoxArt();let t=this.boxArtCache.get(e);return!t||t.complete&&t.naturalWidth>0?Promise.resolve():new Promise(e=>{let n=!1,r=()=>{n||(n=!0,window.clearTimeout(i),e())},i=window.setTimeout(r,1600);t.addEventListener(`load`,r,{once:!0}),t.addEventListener(`error`,r,{once:!0})})}finishBoxOpen(){let e=this.boxStage;if(!e||e.finished||e.source===`shop-open`)return;e.finished=!0;let t=$f(this.progress.score),n=Ep(e.stars,t,this.wallet);this.wallet=Dp(this.wallet,n),e.reward=n,e.source===`milestone`&&e.value>0&&!this.progress.claimed.includes(e.value)&&(this.progress.claimed=[...this.progress.claimed,e.value],this.saveProgress()),e.source===`shop`&&(this.shopBoxQueue.shift(),this.saveShopBoxes()),e.source===`update`&&(this.updateDropClaimed=_p,this.saveUpdateDrop(this.updateDropClaimed)),this.saveWallet(),this.bumpDailyQuest(`box`,1);let r=this.boxArtFor(e.stars,!0);this.boxArtReady(r).then(()=>{this.boxStage===e&&this.revealOpenBox(e,r,n)})}revealOpenBox(e,t,n){let r=this.root.querySelector(`[data-box-stage]`);r&&(r.dataset.mode=`done`,r.dataset.stars=String(e.stars));let i=this.root.querySelector(`[data-box-art]`);i&&(i.src=Fh(t));let a=this.root.querySelector(`[data-box-stage] .bs-scene`);a&&(a.classList.remove(`is-tapped`,`is-up`,`is-charging`,`is-shaking`),a.offsetWidth,a.classList.add(`is-open`)),this.spawnSparks(e.stars);let o=this.root.querySelector(`[data-box-tapbar]`);o&&(o.hidden=!0);let s=this.root.querySelector(`[data-box-hint]`);s&&(s.hidden=!0);let c=this.root.querySelector(`[data-box-title]`);c&&(c.textContent=e.source===`shop-open`?`${e.productName??`상품`} 개봉`:`${gp[e.stars]} 보상 상자`);let l=this.root.querySelector(`[data-box-done]`);l&&(l.hidden=!1),this.renderBoxLift(n,!0,e.source===`shop-open`?`${e.productName??`상품`}에서`:void 0),this.blip(`win`),this.updateUi()}renderBoxLift(e,t=!0,n){let r=this.root.querySelector(`[data-box-lift]`);if(!r)return;let i=ng(e).map(t=>this.rewardCardHtml(t,e)).join(``);r.innerHTML=`<p class="bs-lift-label">${n??`${gp[e.stars]} 상자에서`}</p>${i}`,this.armRewardPop(Array.from(r.querySelectorAll(`.bs-pop`)),t)}rewardCardHtml(e,t){let n={gold:`골드`,tokens:`토큰`,cards:`스톤 카드`,unlock:`NEW STONE`}[e],r=``;if(e===`gold`)r=`${Ih}<b>+${$(t.gold)}</b><i>골드</i>`;else if(e===`tokens`)r=`${Lh}<b>+${$(t.tokens)}</b><i>토큰</i>`;else if(e===`cards`){let e=new Map;for(let n of t.cardIds)e.set(n,(e.get(n)??0)+1);let n=[...e.entries()].map(([e,t])=>`<span class="bs-jackpot-stone"><img src="${s_(e)}" alt="" onerror='${c_}' /><i>${Au(e).name} ×${t}</i></span>`).join(``);r=`${Rh}<b>카드 ${$(t.cards)}장</b><div class="bs-jackpot-stones">${n}</div>`}else r=`<img class="bs-jackpot-portrait" src="${s_(t.unlockedStone)}" alt="" onerror='${c_}' /><b>${Au(t.unlockedStone).name}</b><i>새 스톤 잠금 해제!</i>`;return`<div class="bs-jackpot bs-pop is-${e}"><em>${n}</em>${r}</div>`}boxExit(e){if(e)return this.mouthOrigin();let t=this.root.querySelector(`[data-box-art]`);if(!t)return null;let n=t.getBoundingClientRect();return n.width?{x:n.left+n.width/2,y:n.bottom+U_}:null}mouthOrigin(){let e=this.root.querySelector(`[data-box-stage] .bs-scene`),t=this.root.querySelector(`[data-box-mouth]`);if(!e||!t)return null;let n=t.getBoundingClientRect(),r=e.getBoundingClientRect();if(!r.width||!r.height)return null;let i={x:n.left+n.width/2,y:n.top+n.height/2},a=getComputedStyle(e),o={scale:1,shiftY:0};if(a.transform&&a.transform!==`none`){let e=new DOMMatrixReadOnly(a.transform);o={scale:e.a||1,shiftY:e.f||0}}let s={scale:Number.parseFloat(a.getPropertyValue(`--bs-done-scale`))||1,shiftY:Number.parseFloat(a.getPropertyValue(`--bs-done-shift`))||0};return zh(i,{x:r.left+r.width/2,y:r.top+r.height/2},o,s)}armRewardPop(e,t){if(!e.length)return;t||this.releaseBatchList(tg(e.length-1)+1e3);let n=this.boxExit(t);this.placeMouthLight(n),e.forEach((e,t)=>{let r=tg(t);if(e.style.setProperty(`--pop-delay`,`${r}ms`),n){let t=e.getBoundingClientRect(),i=$h(n,{x:t.left+t.width/2,y:t.top+t.height/2},{width:t.width,height:t.height});e.style.setProperty(`--pop-x`,`${i.dx.toFixed(1)}px`),e.style.setProperty(`--pop-y`,`${i.dy.toFixed(1)}px`),e.style.setProperty(`--pop-peak-x`,`${i.peakDx.toFixed(1)}px`),e.style.setProperty(`--pop-peak-y`,`${i.peakDy.toFixed(1)}px`),e.style.setProperty(`--pop-from`,i.from.toFixed(3)),e.style.setProperty(`--pop-peak`,i.peak.toFixed(3)),e.style.setProperty(`--pop-dur`,`${eg(i.dy)}ms`),this.boxTimers.push(window.setTimeout(()=>this.burstMouthLight(),r))}e.classList.add(`is-popping`)})}releaseBatchList(e){let t=this.root.querySelector(`[data-box-batch]`);!t||t.scrollHeight>t.clientHeight+2||(t.classList.add(`is-revealing`),this.boxTimers.push(window.setTimeout(()=>t.classList.remove(`is-revealing`),e)))}placeMouthLight(e){let t=this.root.querySelector(`[data-box-mouth-light]`),n=this.root.querySelector(`[data-box-stage] .bs-body`);if(!t||(t.classList.remove(`is-bursting`),!e||!n))return;let r=n.getBoundingClientRect();t.style.left=`${(e.x-r.left).toFixed(1)}px`,t.style.top=`${(e.y-r.top).toFixed(1)}px`}burstMouthLight(){let e=this.root.querySelector(`[data-box-mouth-light]`);e&&e.style.top&&(e.classList.remove(`is-bursting`),e.offsetWidth,e.classList.add(`is-bursting`))}spawnSparks(e){let t=this.root.querySelector(`[data-box-sparks]`);if(!t)return;let n=[0,6,9,13,17,24][Math.min(5,Math.max(1,e))]??10;t.innerHTML=Array.from({length:n},()=>{let e=P_(0,Math.PI*2),t=P_(48,104),n=Math.cos(e)*t,r=Math.sin(e)*t*.82-16;return`<i style="--dx:${n.toFixed(1)}px;--dy:${r.toFixed(1)}px;left:${P_(38,62).toFixed(1)}%;top:${P_(38,56).toFixed(1)}%;animation-delay:${Math.round(P_(0,120))}ms;animation-duration:${Math.round(P_(620,980))}ms"></i>`}).join(``)}spawnFireworks(){let e=this.root.querySelector(`[data-result-fireworks]`);if(!e)return;let t=[`#FBBF24`,`#60A5FA`,`#34D399`,`#A78BFA`,`#FB7185`,`#F472B6`],n=[{x:16,y:20},{x:50,y:12},{x:84,y:22}],r=[];n.forEach((e,n)=>{r.push(`<b class="fw-flash" style="--x:${e.x}%;--y:${e.y}%;--d:${(n*.32).toFixed(2)}s"></b>`);for(let i=0;i<15;i++){let a=Math.PI*2*i/15+P_(-.24,.24),o=P_(52,132),s=Math.cos(a)*o,c=Math.sin(a)*o*.78+P_(24,84),l=t[Math.floor(P_(0,t.length))],u=P_(4,8).toFixed(1),d=(n*.32+P_(0,.08)).toFixed(2);r.push(`<i style="--x:${e.x}%;--y:${e.y}%;--dx:${s.toFixed(1)}px;--dy:${c.toFixed(1)}px;--c:${l};--s:${u}px;--d:${d}s"></i>`)}}),e.innerHTML=r.join(``)}boxSummaryHtml(e){let t=e.reduce((e,t)=>e+t.gold,0),n=e.reduce((e,t)=>e+t.tokens,0),r=e.reduce((e,t)=>e+t.cards,0),i=[...new Set(e.map(e=>e.unlockedStone).filter(e=>!!e))],a=e=>{if(e.unlockedStone)return`새 스톤 · ${Au(e.unlockedStone).name}`;if(e.gold)return`골드 +${$(e.gold)}`;if(e.tokens)return`토큰 +${$(e.tokens)}`;let t=[...new Set(e.cardIds.map(e=>Au(e).name))];return`카드 ${$(e.cards)}장 · ${t.join(`, `)}`},o=e.map(e=>`<li class="bs-row bs-pop" data-stars="${e.stars}">
        <span class="bs-row-grade">${gp[e.stars]}</span>
        <span class="bs-row-copy">${a(e)}</span>
      </li>`).join(``),s=[`${Ih}<b>골드 +${$(t)}</b>`,n?`${Lh}<b>토큰 +${n}</b>`:``,r?`${Rh}<b>카드 ${r}장</b>`:``].filter(Boolean).join(``);return`<p class="bs-batch-head">상자 ${e.length}개 · 5번 탭 기회를 한꺼번에 적용했습니다</p>
      <ol class="bs-rows">${o}</ol>
      <div class="bs-total"><span>합계</span>${s}</div>${i.length?`<p class="bs-batch-note">새 스톤 해금 · ${i.map(e=>Au(e).name).join(`, `)}</p>`:``}`}closeBoxStage(){let e=this.boxStage;if(!e){this.setTab(`road`);return}let t=!e.finished,n=e.returnView;this.tab===`box`&&window.history.replaceState({},``,Y_(n)),this.setTab(n),t&&this.showToast(e.source===`shop`?`상자는 상점에 보관됩니다 · 미개봉 상자에서 다시 열 수 있습니다`:e.source===`shop-open`?`상품은 이미 지갑에 들어왔습니다`:e.source===`update`?`업데이트 기념 상자는 상점에서 다시 열 수 있습니다`:`상자들은 보상 및 레벨에 그대로 남아 있습니다`)}abandonBoxStage(){this.clearBoxTimers(),this.boxStage=null,this.boxSummary=null;let e=this.root.querySelector(`[data-box-stage]`);e&&(e.dataset.mode=`tap`,e.dataset.heat=`0`),this.root.querySelector(`[data-box-stage] .bs-scene`)?.classList.remove(`is-open`,`is-tapped`,`is-up`,`is-charging`,`is-shaking`);let t=this.root.querySelector(`[data-box-art]`);t&&(t.src=Fh(`box-chest.png`));let n=this.root.querySelector(`[data-box-lift]`);n&&(n.innerHTML=``)}clearBoxTimers(){for(let e of this.boxTimers)window.clearTimeout(e);this.boxTimers.length=0}showToast(e,t=!1){if(!t&&(this.phase===`battle`||this.phase===`coin`))return;let n=this.root.querySelector(`[data-toast]`);n&&(n.textContent=e,n.classList.remove(`is-visible`),n.offsetWidth,n.classList.add(`is-visible`),this.toastTimer=2.6)}paintHudCount(e,t,n){let r=this.hudCount[t];if(this.hudCount[t]=n,e.textContent!==String(n)&&(e.textContent=String(n)),this.phase!==`battle`&&this.phase!==`coin`||r<0)return;let i=ip(r,n);i!==`same`&&(e.classList.remove(`is-drop`,`is-rise`),e.offsetWidth,e.classList.add(i===`drop`?`is-drop`:`is-rise`),window.setTimeout(()=>e.classList.remove(`is-drop`,`is-rise`),520))}resize(){let e=this.stage.getBoundingClientRect(),t=Math.max(240,Math.round(e.width||window.innerWidth)),n=Math.max(320,Math.round(e.height||window.innerHeight));this.camera.aspect=t/n,this.camera.fov=t/n<.62?52:45,this.camera.updateProjectionMatrix(),this.renderer.setSize(t,n,!1),this.layoutCamera()}framingSpec(){let e=this.stage.getBoundingClientRect(),t=Math.max(320,Math.round(e.width||window.innerWidth)),n=Math.max(320,Math.round(e.height||window.innerHeight)),r=e=>e/t*2-1,i=e=>1-e/n*2,a=new B(0,1.5,1),o=new B(0,1.7,.95),s=new B(0,2.45,.95),c=new B(0,1.18,1),l=window.matchMedia(`(min-width: 860px)`).matches,u=this.phase===`battle`||this.phase===`coin`||this.phase===`ended`;if(u&&!l)return{dir:a,top:.8,bottom:-.6,left:-.97,right:.97,focus:`board`};if(!l){if(this.tab===`tactics`){let e=this.root.querySelector(`.tactics-panel`)?.getBoundingClientRect(),a=this.root.querySelector(`.tactics-top`)?.getBoundingClientRect(),o=Math.round(Math.max(64,(a?.bottom??64)+12)),c=e&&e.height>0?e.top:n*.5,l=Math.round(Math.max(o+120,c-10));return{dir:s,top:i(o),bottom:i(l),left:r(4),right:r(t-4),focus:`player`}}return{dir:c,top:.7,bottom:-.55,left:-.9,right:.9,focus:`board`}}if(u)return{dir:a,top:i(104),bottom:i(n-88),left:r(56),right:r(t-56),focus:`board`};let d=Math.round(Math.min(64,Math.max(28,t*.025))),f=this.root.querySelector(`.pc-header`)?.offsetHeight||68,p=this.root.querySelector(this.tab===`tactics`?`.tactics-panel`:`.home-rail`)?.getBoundingClientRect(),m=d,h=p&&p.width>0?Math.max(d+t*.34,p.left-d):t-d,g=f+Math.round(d*.6),_=n-Math.round(d*.75),v=(m+h)/2,y=(g+_)/2,b=.94;return{dir:this.tab===`tactics`?o:c,top:i(y+(g-y)*b),bottom:i(y+(_-y)*b),left:r(v+(m-v)*b),right:r(v+(h-v)*b),focus:`board`}}layoutCamera(){let e=this.framingSpec(),t=this.camera,n=[];if(e.focus===`player`)for(let e of[-q.x,q.x])for(let t of[q.zNear,q.zFar])for(let r of[.25,-.5])n.push(new B(e,r,t));else for(let e of[-11.75,11.75])for(let t of[-17.15,17.15])for(let r of[.2,-1.1])n.push(new B(e,r,t));let r=e.focus===`player`?new B(0,0,(q.zNear+q.zFar)/2):new B(0,0,0),i=e.dir.clone().normalize(),a=e.right-e.left,o=e.top-e.bottom;t.position.copy(r).addScaledVector(i,40),t.lookAt(r),t.updateMatrixWorld();let s=new B(0,1,0).applyQuaternion(t.quaternion),c=new B(1,0,0).applyQuaternion(t.quaternion),l=new B,u=(e,n,a)=>{l.copy(r).addScaledVector(s,a).addScaledVector(c,n),t.position.copy(l).addScaledVector(i,e),t.lookAt(l),t.updateMatrixWorld()},d=()=>{let e=1/0,r=-1/0,i=1/0,a=-1/0;for(let o of n){let n=o.clone().project(t);e=Math.min(e,n.x),r=Math.max(r,n.x),i=Math.min(i,n.y),a=Math.max(a,n.y)}return{width:r-e,height:a-i,centerX:(e+r)/2,centerY:(i+a)/2}},f=12,p=260;for(let e=0;e<24;e++){let e=(f+p)/2;u(e,0,0);let t=d();t.width<=a&&t.height<=o?p=e:f=e}let m=p;u(m,0,0);let h=d(),g=e.focus===`player`?28/Math.max(320,this.stage.getBoundingClientRect().height):0,_=e.focus===`player`?e.bottom+g+h.height/2:(e.top+e.bottom)/2,v=(e.left+e.right)/2,y=Math.tan(At.degToRad(t.fov/2))*m,b=(h.centerY-_)*y,x=0;if(Math.abs(v)>.001)for(let e=0;e<10;e++){let e=d(),n=e.centerX-v,r=e.centerY-_;if(Math.abs(n)<.001&&Math.abs(r)<.001)break;x+=n*y*t.aspect*.7,b+=r*y*.7,u(m,x,b)}this.camGoal.copy(r).addScaledVector(i,m).addScaledVector(s,b).addScaledVector(c,x),this.camLook.copy(r).addScaledVector(s,b).addScaledVector(c,x),this.cameraFramed||(this.cameraFramed=!0,this.camera.position.copy(this.camGoal),this.lookNow.copy(this.camLook))}frame=e=>{let t=Math.max(.001,(e-this.lastTime)/1e3),n=Math.min(.033,t),r=1-.92**(Math.min(.2,t)*60);this.lastTime=e,this.phase===`coin`?(this.coinTime+=n,this.coinTime>1.72&&this.finishCoin()):this.phase===`battle`&&this.updateBattle(n),this.updateFalling(n);let i=Math.floor(e/1e3);i!==this.dailyTick&&(this.dailyTick=i,this.ensureDailyBoard(),this.updateDailyBadge()),this.toastTimer>0&&(this.toastTimer-=n,this.toastTimer<=0&&this.root.querySelector(`[data-toast]`)?.classList.remove(`is-visible`)),this.orbit+=n,this.camera.position.lerp(this.camGoal,r),this.lookNow.lerp(this.camLook,r),this.camera.lookAt(this.lookNow);for(let e of this.editorBodies)e.alive&&(e.mesh.rotation.y+=n*.2);for(let e of this.previewBodies)e.alive&&(e.mesh.rotation.y+=n*.14);this.renderer.render(this.scene,this.camera),requestAnimationFrame(this.frame)}},Z_=document.querySelector(`#game`),Q_=document.querySelector(`#ui`);if(!Z_||!Q_)throw Error(`Stone Arena mount nodes are missing`);try{let e=new X_(Z_,Q_);window.__stoneArena=e,window.__stoneClash=e}catch(e){console.error(e),Q_.innerHTML=`<div class="fatal"><strong>게임을 불러오지 못했습니다.</strong><span>${String(e.message??e).replace(/[<>&]/g,``)}</span></div>`}