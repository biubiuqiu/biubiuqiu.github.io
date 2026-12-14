(function(){'use strict';
function text(root,selector,value){root.querySelector(selector).textContent=value;}
function tabs(root,selector,items,change){var el=root.querySelector(selector);el.hidden=false;items.forEach(function(item,i){var b=document.createElement('button');b.type='button';b.textContent=item;b.addEventListener('click',function(){change(i);});el.append(b);});}
function pressed(root,selector,index){root.querySelectorAll(selector+' button').forEach(function(b,i){b.setAttribute('aria-pressed',String(i===index));});}
document.querySelectorAll('[data-sandbox-demo]').forEach(function(root){
 if(root.dataset.sandboxDemo==='task'){
 var phase=0,timer=null;var steps=[
 ['用户目标：统计金额，生成汇总。先检查输入字段与单位。','输入：orders.csv\namount\n120\n80\n300','尚未启动','还没有执行结果。','模型提出下一步；实际文件与计算仍在工作空间中。'],
 ['准备工具调用：写入 analyze.py，运行 python analyze.py。','输入：orders.csv\n脚本：analyze.py','已启动 · task-demo-1','status: running\n执行中，暂时不能判断成功。','运行时把请求送到正确工作区。模型写出了代码，CPU 执行的才是代码本身。'],
 ['等待执行结果，准备检查是否符合任务。','输入：orders.csv\n脚本：analyze.py\n产物：summary.csv','已结束 · exit_code: 0','order_count: 3\ntotal_amount: 500\nartifact: summary.csv','文件可以存放完整输入和中间产物。模型接收必要结果，不必把每行数据都塞进上下文。'],
 ['读取 summary.csv，对照输入与统计口径，提交可下载产物。','summary.csv\norder_count,total_amount\n3,500','已结束 · 产物已核对','核对：3 笔订单，总额 500\n待通过产物接口交付用户。','本例的预期数值已核对。退出码只表明程序执行状态；任务完成还要核对口径并把文件交付出去。']];
 function stop(){if(timer)clearInterval(timer);timer=null;}
 function paint(){var s=steps[phase];text(root,'.sandbox-thought',s[0]);text(root,'.sandbox-file-list',s[1]);text(root,'.sandbox-process',s[2]);text(root,'.sandbox-observation pre',s[3]);text(root,'.demo-explanation',s[4]);text(root,'.demo-count',(phase+1)+' / 4');root.querySelectorAll('.sandbox-stage-list span').forEach(function(e,i){e.classList.toggle('is-current',i===phase);});root.querySelector('[data-sandbox-action=prev]').disabled=phase===0;root.querySelector('[data-sandbox-action=next]').disabled=phase===3;var b=root.querySelector('[data-sandbox-action=play]');b.textContent=timer?'暂停':phase===3?'重播动画':'播放动画';b.setAttribute('aria-pressed',String(!!timer));}
 root.querySelector('.demo-controls').hidden=false;root.querySelectorAll('[data-sandbox-action]').forEach(function(b){b.addEventListener('click',function(){var a=b.dataset.sandboxAction;if(a==='play'){if(timer)stop();else{if(phase===3)phase=0;timer=setInterval(function(){phase++;if(phase===3)stop();paint();},3200);}}else{stop();phase=a==='reset'?0:Math.max(0,Math.min(3,phase+(a==='next'?1:-1)));}paint();});});document.addEventListener('visibilitychange',function(){if(document.hidden){stop();paint();}});window.addEventListener('pagehide',stop);if('IntersectionObserver'in window)new IntersectionObserver(function(entries){if(!entries[0].isIntersecting){stop();paint();}}).observe(root);paint();
 }else if(root.dataset.sandboxDemo==='parts'){
 var parts=[['文件系统','输入、脚本、日志和产物有路径，可以被下一步继续读取。','/workspace/orders.csv\n/workspace/analyze.py\n/workspace/summary.csv','有目录，不代表具备访问隔离；有文件，不代表已经持久化。','文件承载跨操作状态，让不同程序之间能够交换数据。'],['进程与执行','CPU 运行真实程序，运行时记录输出、退出码与任务状态。','task-demo-1 → python analyze.py\n状态：running → completed\n结果：exit_code / stdout / stderr','任务 ID 不等于进程存活；超时也不证明副作用没有发生。','计算有时间跨度，所以 Agent 需要知道“还在运行”与“已经结束”的区别。'],['依赖环境','解释器、库、命令行程序组成可以复用的执行基础。','Python + csv 标准库\n需要时：浏览器 / 图表库 / 编解码工具','安装依赖受版本与网络影响；不必把所有能力放到同一个实例。','固定基础环境可减少每次从零准备，任务依赖仍需要版本管理。'],['资源预算','限制一次任务使用的内存、CPU、进程数与时间等资源。','示意配置：内存上限、CPU 配额\n磁盘容量、并发数、任务期限','限制资源不是限制数据访问；CPU 配额也不是网络策略。','资源约束让一个失控任务不至于无限占用其他任务需要的容量。'],['访问边界','由执行系统约束文件读写、外连目标和可用权限。','允许：工作目录、授权服务\n拒绝：其他用户目录、未授权出口','隔离取决于真实配置与实现，提示词中的禁止不能替代底层约束。','计算能力越开放，越要明确它能影响到哪里；授权与隔离需要协同。']];
 function paint(i){var p=parts[i];pressed(root,'.sandbox-part-tabs',i);text(root,'.sandbox-part-card h4',p[0]);text(root,'.sandbox-part-card p',p[1]);text(root,'.sandbox-part-example',p[2]);text(root,'.sandbox-part-card small',p[3]);text(root,'.demo-explanation',p[4]);}tabs(root,'.sandbox-part-tabs',parts.map(function(p){return p[0];}),paint);paint(0);
 }else if(root.dataset.sandboxDemo==='state'){
 var modes=[['临时文件 + 重建','独立保存','未另存的工作文件丢失','进程终止，内存丢失','执行实例与临时文件一同销毁。聊天历史不能把没有另存的文件凭空恢复出来。'],['持久文件 + 重建','独立保存','持久卷中保留','需要重新启动进程','重建执行实例后挂载保留的文件。文件仍在，但内存变量、后台进程与原连接不会随挂载恢复。'],['受支持的快照恢复','独立保存','需匹配的文件状态','可恢复受支持的执行状态','快照可保存执行状态，但有运行时、CPU、文件系统和网络等兼容条件，不是任意机器上的无条件续跑。']];function paint(i){var s=modes[i];pressed(root,'.sandbox-state-tabs',i);text(root,'[data-state-chat]',s[1]);text(root,'[data-state-files]',s[2]);text(root,'[data-state-process]',s[3]);text(root,'.demo-explanation',s[4]);}tabs(root,'.sandbox-state-tabs',modes.map(function(s){return s[0];}),paint);paint(0);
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
