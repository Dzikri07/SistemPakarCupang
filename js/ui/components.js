window.SPC=window.SPC||{};(function(S){'use strict';
function esc(s){return String(s??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}
function toast(message,type=''){let r=document.getElementById('toast-region');const el=document.createElement('div');el.className='toast '+type;el.textContent=message;r.appendChild(el);setTimeout(()=>el.remove(),3500)}
function statusBadge(status){const map={disetujui:['teal','Disetujui'],perlu_validasi:['gold','Perlu validasi'],draft:['neutral','Draft'],nonaktif:['neutral','Nonaktif'],prototipe:['gold','Mode Prototipe']};const x=map[status]||['neutral',status];return '<span class="tag '+x[0]+'">'+esc(x[1])+'</span>'}
function modal(html,onClose){const d=document.getElementById('app-modal'),b=document.getElementById('app-modal-body');b.innerHTML=html;d.showModal();const handler=e=>{if(e.key==='Escape'){d.close();onClose&&onClose()}};d.addEventListener('keydown',handler,{once:true})}
function closeModal(){const d=document.getElementById('app-modal');if(d.open)d.close()}
function download(name,text,type='application/json'){const blob=new Blob([text],{type});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500);a.remove()}
function copyText(text){navigator.clipboard?navigator.clipboard.writeText(text).then(()=>toast('Ringkasan disalin.')).catch(()=>fallbackCopy(text)):fallbackCopy(text)}
function fallbackCopy(text){const x=document.createElement('textarea');x.value=text;document.body.appendChild(x);x.select();document.execCommand('copy');x.remove();toast('Ringkasan disalin.')}
S.ui={esc,toast,statusBadge,modal,closeModal,download,copyText};
})(window.SPC);