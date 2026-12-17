(function(){
// ROI calculator
function inr(n){return 'Rs. '+Math.round(n).toLocaleString('en-IN');}
var calc=document.getElementById('roiCalc');
if(calc){function run(){var g=function(id){var f=document.getElementById(id),n=parseFloat(f.value),max=parseFloat(f.max);return Math.min(Number.isFinite(max)?max:Infinity,Math.max(0,Number.isFinite(n)?n:0))};
var emp=g('roiEmp'),hrs=g('roiHrs'),days=g('roiDays'),cost=g('roiCost'),pct=Math.min(100,g('roiPct'))/100,op=g('roiOp'),setup=g('roiSetup');
var saved=emp*hrs*days*pct,gross=saved*cost,net=gross-op,pay=net>0&&setup>0?(setup/net):0;
document.getElementById('roiOut').innerHTML='<p>Estimated time saved</p><p class="big">'+Math.round(saved)+' hours / month</p><p>'+Math.round(saved*12)+' hours / year. Gross time value '+inr(gross)+'/month. Net potential value '+inr(net)+'/month ('+inr(net*12)+'/year).</p>'+(pay?'<p>Estimated payback: '+pay.toFixed(1)+' months.</p>':'<p>Payback cannot be estimated from these inputs.</p>')+'<p><small>Estimate only. Time saved is not guaranteed cash savings.</small></p>';}
calc.addEventListener('input',run);run();}
// Assessment
var assess=document.getElementById('assessForm');
if(assess){assess.addEventListener('submit',function(e){e.preventDefault();var area=document.getElementById('assessArea').value,rep=document.getElementById('assessRepeat').value;
var map={'Leads and follow-up':'Lead Generation Automation + WhatsApp CRM','Customer support':'AI Agent Development with human approval','Marketing and reporting':'n8n Automation + SEO, AEO and GEO','Operations and documents':'Business workflow automation with n8n','Agency delivery':'White Label AI Automation'};
document.getElementById('assessOut').innerHTML='<h3>Recommended starting point</h3><p><strong>'+map[area]+'</strong></p><p>Repetitive work level: '+rep+'. Start with one measurable workflow, keep human approval for customer-facing actions, then expand.</p><p><a href="https://wa.me/918056620827?text='+encodeURIComponent('Hi, I used the automation assessment. Area: '+area)+'" target="_blank" rel="noopener">Discuss on WhatsApp</a></p>';});}
// Smart enquiry conditional hint
document.querySelectorAll('select[name="service"],select[name="interest"],select#service').forEach(function(sel){
 sel.addEventListener('change',function(){var ta=document.querySelector('textarea[name="message"],textarea[name="requirement"]');if(!ta)return;
 var hints={'AI Automation':'Current manual process, existing applications, desired automation, expected outcome','Training':'Experience level, preferred course, preferred batch','CRM':'Team size, current enquiry process, channels used'};
 Object.keys(hints).forEach(function(k){if(sel.value.toLowerCase().indexOf(k.toLowerCase().split(' ')[0])>-1)ta.placeholder=hints[k];});});});
})();
