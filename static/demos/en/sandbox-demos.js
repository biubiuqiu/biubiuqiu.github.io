(function(){'use strict';
function text(root,selector,value){root.querySelector(selector).textContent=value;}
function tabs(root,selector,items,change){var el=root.querySelector(selector);el.hidden=false;items.forEach(function(item,i){var b=document.createElement('button');b.type='button';b.textContent=item;b.addEventListener('click',function(){change(i);});el.append(b);});}
function pressed(root,selector,index){root.querySelectorAll(selector+' button').forEach(function(b,i){b.setAttribute('aria-pressed',String(i===index));});}
document.querySelectorAll('[data-sandbox-demo]').forEach(function(root){
 if(root.dataset.sandboxDemo==='task'){
 var phase=0,timer=null;var steps=[
 ["Goal: total the amounts and produce a summary. Check the input columns and units first.","Input: orders.csv\namount\n120\n80\n300","Not started","No execution result yet.","The model proposes the next step. The files and actual computation live in the workspace."],
 ["Prepare tool calls: write analyze.py, then run python analyze.py.","Input: orders.csv\nScript: analyze.py","Started · task-demo-1","status: running\nStill running; the outcome is unknown.","The runtime sends the request to the correct workspace. The model writes the code and the CPU executes it."],
 ["Wait for the result, then check it against the task.","Input: orders.csv\nScript: analyze.py\nArtifact: summary.csv","Finished · exit_code: 0",'order_count: 3\ntotal_amount: 500\nartifact: summary.csv',"Files can hold the full input and intermediate outputs. The model receives only the results it needs, keeping individual rows out of its context."],
 ["Read summary.csv, check the source data and aggregation rules, and deliver a downloadable file.",'summary.csv\norder_count,total_amount\n3,500',"Finished · artifact verified","Verified: 3 orders, total 500\nReady for delivery via the artifact interface.","The expected numbers check out. The exit code describes program execution; completing the task also requires checking the aggregation rules and delivering the file."]];
 function stop(){if(timer)clearInterval(timer);timer=null;}
 function paint(){var s=steps[phase];text(root,'.sandbox-thought',s[0]);text(root,'.sandbox-file-list',s[1]);text(root,'.sandbox-process',s[2]);text(root,'.sandbox-observation pre',s[3]);text(root,'.demo-explanation',s[4]);text(root,'.demo-count',(phase+1)+' / 4');root.querySelectorAll('.sandbox-stage-list span').forEach(function(e,i){e.classList.toggle('is-current',i===phase);});root.querySelector('[data-sandbox-action=prev]').disabled=phase===0;root.querySelector('[data-sandbox-action=next]').disabled=phase===3;var b=root.querySelector('[data-sandbox-action=play]');b.textContent=timer?"Pause":phase===3?"Replay":"Play";b.setAttribute('aria-pressed',String(!!timer));}
 root.querySelector('.demo-controls').hidden=false;root.querySelectorAll('[data-sandbox-action]').forEach(function(b){b.addEventListener('click',function(){var a=b.dataset.sandboxAction;if(a==='play'){if(timer)stop();else{if(phase===3)phase=0;timer=setInterval(function(){phase++;if(phase===3)stop();paint();},3200);}}else{stop();phase=a==='reset'?0:Math.max(0,Math.min(3,phase+(a==='next'?1:-1)));}paint();});});document.addEventListener('visibilitychange',function(){if(document.hidden){stop();paint();}});window.addEventListener('pagehide',stop);if('IntersectionObserver'in window)new IntersectionObserver(function(entries){if(!entries[0].isIntersecting){stop();paint();}}).observe(root);paint();
 }else if(root.dataset.sandboxDemo==='parts'){
 var parts=[["Filesystem","Inputs, scripts, logs, and outputs have paths so subsequent steps can read them.",'/workspace/orders.csv\n/workspace/analyze.py\n/workspace/summary.csv',"A directory alone provides no access isolation; a file’s existence does not guarantee persistence.","Files carry state across operations and let programs exchange data."],["Process execution","The CPU runs programs, and the runtime records output, exit codes, and task status.","task-demo-1 → python analyze.py\nState: running → completed\nResult: exit_code / stdout / stderr","A task ID cannot tell you whether the process is alive. A timeout cannot establish whether a side effect occurred.","Execution takes time, so the agent needs to distinguish a running process from one that has exited."],["Dependencies","Interpreters, libraries, and CLI tools provide a reusable execution environment.","Python + csv standard library\nAs needed: browser / plotting library / codecs","Installation depends on package versions and network availability. Capabilities can be distributed across instances.","A pinned base environment saves repeated setup. Task-specific dependencies still need version control."],["Resource budget","Bound memory, CPU, process count, and execution time per task.","Example: memory limit, CPU quota\nDisk space, concurrency, deadline","Resource limits and data-access policies address separate concerns. A CPU quota cannot enforce a network policy.","Limits keep a runaway task from consuming all the capacity that other tasks need."],["Access boundaries","The execution system enforces file permissions, outbound destinations, and available privileges.","Allow: working directory, authorized services\nDeny: other users’ directories, unauthorized egress","Isolation depends on implementation and configuration. A prohibition in a prompt cannot enforce it.","The broader the execution capability, the more important it is to define what it may affect. Authorization and isolation work together."]];
 function paint(i){var p=parts[i];pressed(root,'.sandbox-part-tabs',i);text(root,'.sandbox-part-card h4',p[0]);text(root,'.sandbox-part-card p',p[1]);text(root,'.sandbox-part-example',p[2]);text(root,'.sandbox-part-card small',p[3]);text(root,'.demo-explanation',p[4]);}tabs(root,'.sandbox-part-tabs',parts.map(function(p){return p[0];}),paint);paint(0);
 }else if(root.dataset.sandboxDemo==='state'){
 var modes=[["Rebuild with temporary files","Saved separately","Unsaved workspace files are lost","Processes stop and memory is lost","Destroying the instance also discards its temporary files. Chat history cannot recreate files that were never saved elsewhere."],["Rebuild with persistent files","Saved separately","Retained on the persistent volume","Processes must restart","Mount the retained files after rebuilding. Files survive, but mounting them does not restore in-memory variables, background processes, or existing connections."],["Restore a supported snapshot","Saved separately","Requires matching filesystem state","Supported execution state can be restored","Snapshots can capture execution state. Resuming requires compatible runtimes, CPUs, filesystems, and network conditions."]];function paint(i){var s=modes[i];pressed(root,'.sandbox-state-tabs',i);text(root,'[data-state-chat]',s[1]);text(root,'[data-state-files]',s[2]);text(root,'[data-state-process]',s[3]);text(root,'.demo-explanation',s[4]);}tabs(root,'.sandbox-state-tabs',modes.map(function(s){return s[0];}),paint);paint(0);
 }
});})();

// Compare the arithmetic series with a row-by-row sum in the browser.
document.querySelectorAll('[data-sum-lab]').forEach((lab) => {
  const range = lab.querySelector('input[type=range]');
  const edit = lab.querySelector('input[type=checkbox]');
  const [formula, observed] = lab.querySelectorAll('output b');
  const numbers = new Intl.NumberFormat(document.documentElement.lang);
  function renderSum() {
    const count = 10 ** Number(range.value);
    const changed = edit.checked;
    let sum = 0;
    for (let row = 1; row <= count; row++) {
      sum += changed && row === 42 ? 24 : row;
    }
    range.setAttribute('aria-valuetext', numbers.format(count));
    lab.querySelector('[data-size]').textContent = numbers.format(count);
    formula.textContent = numbers.format(count * (count + 1) / 2);
    observed.textContent = numbers.format(sum);
  }
  lab.addEventListener('input', renderSum);
  renderSum();
  lab.hidden = false;
});
