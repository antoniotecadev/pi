/**
 * Polyfills mínimos para Safari/iPadOS 15.4–17.3 (iPads antigos), injectados
 * como script inline no <head> para correrem ANTES de qualquer código da app
 * (incluindo o runtime do Next). Cada um só é instalado se faltar.
 *
 * Cobre as APIs encontradas no bundle do browser e ausentes nessas versões:
 *  - Promise.withResolvers (Safari 17.4)
 *  - Object.groupBy / Map.groupBy (Safari 17.4)
 *  - métodos de Set: union, intersection, difference, … (Safari 17)
 *
 * Mantido em ES5 para correr em qualquer navegador.
 */
export const LEGACY_POLYFILLS = `(function(){
try{
if(typeof Promise.withResolvers!=='function'){Promise.withResolvers=function(){var a,b;var p=new this(function(r,j){a=r;b=j});return{promise:p,resolve:a,reject:b}}}
if(typeof Object.groupBy!=='function'){Object.groupBy=function(items,fn){var out=Object.create(null),i=0;items=Array.from(items);for(;i<items.length;i++){var k=fn(items[i],i);(out[k]||(out[k]=[])).push(items[i])}return out}}
if(typeof Map.groupBy!=='function'){Map.groupBy=function(items,fn){var out=new Map(),i=0;items=Array.from(items);for(;i<items.length;i++){var k=fn(items[i],i);if(!out.has(k))out.set(k,[]);out.get(k).push(items[i])}return out}}
var S=Set.prototype;function keys(o){return o instanceof Set||o instanceof Map?Array.from(o.keys()):Array.from(o.keys?o.keys():o)}
function def(n,f){if(typeof S[n]!=='function'){Object.defineProperty(S,n,{value:f,configurable:true,writable:true})}}
def('union',function(o){var r=new Set(this);keys(o).forEach(function(v){r.add(v)});return r});
def('intersection',function(o){var r=new Set(),k=new Set(keys(o));this.forEach(function(v){if(k.has(v))r.add(v)});return r});
def('difference',function(o){var r=new Set(this);keys(o).forEach(function(v){r.delete(v)});return r});
def('symmetricDifference',function(o){var r=new Set(this),t=this;keys(o).forEach(function(v){if(t.has(v))r.delete(v);else r.add(v)});return r});
def('isSubsetOf',function(o){var k=new Set(keys(o)),ok=true;this.forEach(function(v){if(!k.has(v))ok=false});return ok});
def('isSupersetOf',function(o){var t=this;return keys(o).every(function(v){return t.has(v)})});
def('isDisjointFrom',function(o){var t=this;return !keys(o).some(function(v){return t.has(v)})});
}catch(e){}
// iOS Safari só aplica o estado :active (retorno visual ao tocar) se a página
// tiver um ouvinte de toque.
try{document.addEventListener('touchstart',function(){},{passive:true})}catch(e){}
})();`;
