(function(){'use strict';
function text(root,selector,value){root.querySelector(selector).textContent=value;}
function tabs(root,selector,items,change){var el=root.querySelector(selector);el.hidden=false;items.forEach(function(item,i){var b=document.createElement('button');b.type='button';b.textContent=item;b.addEventListener('click',function(){change(i);});el.append(b);});}
function pressed(root,selector,index){root.querySelectorAll(selector+' button').forEach(function(b,i){b.setAttribute('aria-pressed',String(i===index));});}
document.querySelectorAll('[data-sandbox-demo]').forEach(function(root){
 if(root.dataset.sandboxDemo==='task'){
 var phase=0,timer=null;var steps=[
 ["目標：金額を集計し、サマリーを作成する。まず入力の列と単位を確認する。","入力：orders.csv\namount\n120\n80\n300","未起動","実行結果はまだありません。","モデルは次の一手を提案します。実際のファイルと計算はワークスペースにあります。"],
 ["ツール呼び出しを準備：analyze.py を書き込み、python analyze.py を実行。","入力：orders.csv\nスクリプト：analyze.py","起動済み · task-demo-1","status: running\n実行中のため、結果はまだ判定できません。","ランタイムが正しいワークスペースにリクエストを送ります。コードを書くのはモデルで、命令を実行するのは CPU です。"],
 ["実行結果を待ち、依頼されている内容と照合する。","入力：orders.csv\nスクリプト：analyze.py\n成果物：summary.csv","終了 · exit_code: 0",'order_count: 3\ntotal_amount: 500\nartifact: summary.csv',"ファイルには入力全体と中間成果物を保存できます。モデルには必要な結果だけを渡し、すべてのデータ行をコンテキストに入れずに済みます。"],
 ["summary.csv を読み、入力と集計条件を確認し、ダウンロード可能な成果物を届ける。",'summary.csv\norder_count,total_amount\n3,500',"終了 · 成果物を検証済み","照合済み：注文3件、合計500\n成果物用インターフェースでユーザーに提供します。","期待値との一致を確認しました。終了コードで分かるのはプログラムの実行状態です。タスクを完了するには、集計条件を確かめてファイルを届ける必要があります。"]];
 function stop(){if(timer)clearInterval(timer);timer=null;}
 function paint(){var s=steps[phase];text(root,'.sandbox-thought',s[0]);text(root,'.sandbox-file-list',s[1]);text(root,'.sandbox-process',s[2]);text(root,'.sandbox-observation pre',s[3]);text(root,'.demo-explanation',s[4]);text(root,'.demo-count',(phase+1)+' / 4');root.querySelectorAll('.sandbox-stage-list span').forEach(function(e,i){e.classList.toggle('is-current',i===phase);});root.querySelector('[data-sandbox-action=prev]').disabled=phase===0;root.querySelector('[data-sandbox-action=next]').disabled=phase===3;var b=root.querySelector('[data-sandbox-action=play]');b.textContent=timer?"一時停止":phase===3?"もう一度再生":"再生";b.setAttribute('aria-pressed',String(!!timer));}
 root.querySelector('.demo-controls').hidden=false;root.querySelectorAll('[data-sandbox-action]').forEach(function(b){b.addEventListener('click',function(){var a=b.dataset.sandboxAction;if(a==='play'){if(timer)stop();else{if(phase===3)phase=0;timer=setInterval(function(){phase++;if(phase===3)stop();paint();},3200);}}else{stop();phase=a==='reset'?0:Math.max(0,Math.min(3,phase+(a==='next'?1:-1)));}paint();});});document.addEventListener('visibilitychange',function(){if(document.hidden){stop();paint();}});window.addEventListener('pagehide',stop);if('IntersectionObserver'in window)new IntersectionObserver(function(entries){if(!entries[0].isIntersecting){stop();paint();}}).observe(root);paint();
 }else if(root.dataset.sandboxDemo==='parts'){
 var parts=[["ファイルシステム","入力、スクリプト、ログ、成果物はパスを持ち、後続の処理で読み取れます。",'/workspace/orders.csv\n/workspace/analyze.py\n/workspace/summary.csv',"ディレクトリを作るだけではアクセスを分離できません。ファイルが存在していても、永続化されているとは限りません。","ファイルは操作をまたいで状態を保持し、プログラム間でデータを受け渡せるようにします。"],["プロセスと実行","CPU がプログラムを実行し、ランタイムが出力・終了コード・タスクの状態を記録します。","task-demo-1 → python analyze.py\n状態：running → completed\n結果：exit_code / stdout / stderr","タスク ID だけではプロセスの生存を確認できません。タイムアウトしても、副作用が発生しなかったとは断言できません。","処理には時間がかかるため、エージェントは実行中と終了済みを区別する必要があります。"],["依存環境","インタープリター、ライブラリ、CLI ツールを組み合わせて再利用可能な実行環境を作ります。","Python と標準の csv モジュール\n必要に応じて：ブラウザー・グラフライブラリ・コーデック","インストールはパッケージのバージョンとネットワークに依存します。すべての機能を同じインスタンスに置く必要はありません。","ベース環境を固定すれば毎回の準備を減らせます。タスク固有の依存関係には引き続きバージョン管理が必要です。"],["リソース予算","タスクごとにメモリ、CPU、プロセス数、実行時間を制限します。","設定例：メモリ上限、CPU 割り当て\nディスク容量、同時実行数、タスクの期限","リソースの制限とデータアクセスの制御は別の仕組みです。CPU の割り当て量でネットワークポリシーを適用することはできません。","制限を設けると、暴走したタスクが他のタスクに必要な容量まで占有する事態を防げます。"],["アクセス境界","実行基盤がファイルの読み書き、外部接続の宛先、利用可能な権限を制御します。","許可：作業ディレクトリ、認可済みサービス\n拒否：他ユーザーのディレクトリ、未許可の外部接続","分離の強さは実装と設定で決まります。プロンプトで禁止しても基盤側の制御の代わりにはなりません。","実行能力が広いほど、影響を及ぼせる範囲を明確にします。認可と分離は組み合わせて機能します。"]];
 function paint(i){var p=parts[i];pressed(root,'.sandbox-part-tabs',i);text(root,'.sandbox-part-card h4',p[0]);text(root,'.sandbox-part-card p',p[1]);text(root,'.sandbox-part-example',p[2]);text(root,'.sandbox-part-card small',p[3]);text(root,'.demo-explanation',p[4]);}tabs(root,'.sandbox-part-tabs',parts.map(function(p){return p[0];}),paint);paint(0);
 }else if(root.dataset.sandboxDemo==='state'){
 var modes=[["一時ファイルで再構築","独立して保存","別途保存していない作業ファイルは消失","プロセスは終了し、メモリ状態は消失","インスタンスを破棄すると一時ファイルも失われます。別途保存していないファイルは会話履歴から復元できません。"],["永続ファイルで再構築","独立して保存","永続ボリュームに保持","プロセスの再起動が必要","インスタンスの再構築後に保存済みファイルをマウントします。ファイルは残りますが、メモリ内の変数やバックグラウンドプロセス、元の接続までは復元されません。"],["対応するスナップショットから復元","独立して保存","対応するファイル状態が必要","対応する実行状態は復元可能","スナップショットは実行状態を保存できます。再開にはランタイム、CPU、ファイルシステム、ネットワークなどの互換性が必要です。"]];function paint(i){var s=modes[i];pressed(root,'.sandbox-state-tabs',i);text(root,'[data-state-chat]',s[1]);text(root,'[data-state-files]',s[2]);text(root,'[data-state-process]',s[3]);text(root,'.demo-explanation',s[4]);}tabs(root,'.sandbox-state-tabs',modes.map(function(s){return s[0];}),paint);paint(0);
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
