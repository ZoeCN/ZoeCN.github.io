function todayChipsHTML(){const t=todayStr(),s=getDay(t),a=[];s.flow&&a.push(`<span class="v-tag flow">流量 ${FLOW_LABEL[s.flow]}</span>`),s.mood&&a.push(`<span class="v-tag mood">心情 ${MOOD_LABEL[s.mood]}</span>`);for(const e of s.symptoms)SYM_LABEL[e]&&a.push(`<span class="v-tag">${SYM_LABEL[e]}</span>`);return s.note&&a.push('<span class="v-tag">已写备注</span>'),a.length?`<div class="v-day-tags">${a.join("")}</div>`:'<span class="muted">今天还没有记录，点「去记录」补上流量和感受。</span>'}function renderHome(){const t=computeMetrics(),s=new Date,a=s.getHours(),e=a<5?"夜深了":a<11?"早上好":a<14?"中午好":a<18?"下午好":"晚上好",i=!!(getDay(todayStr()).flow||getDay(todayStr()).mood||getDay(todayStr()).symptoms.length||getDay(todayStr()).note);return`
  <div class="home-top">
    <div>
      <div class="greet">${e}</div>
      <h1 class="home-title">我的周期</h1>
    </div>
    <button class="round-btn" data-tab="cal" aria-label="打开日历">${ICONS.cal}</button>
  </div>
  ${heroHTML(t)}
  ${t.periods.length?`<div class="basis">${basisText(t)}</div>`:'<div style="height:10px"></div>'}
  ${shiftHTML()}
  <section class="card">
    <div class="card-head"><div class="card-title">今天的记录</div><button class="link-btn" data-act="open-sheet" data-date="${todayStr()}">${i?"编辑":"去记录"} ›</button></div>
    <div class="today-chips">${todayChipsHTML()}</div>
  </section>
  <section class="card">
    <div class="card-head"><div class="card-title">${s.getFullYear()}年${s.getMonth()+1}月</div><button class="link-btn" data-tab="cal">完整日历 ›</button></div>
    ${calendarHTML(s.getFullYear(),s.getMonth(),{mini:!0})}
    ${legendHTML()}
  </section>`}function renderCal(){return`
  <div class="page-head"><h1>日历</h1><button class="pill-btn" data-act="cal-today">回到今天</button></div>
  <section class="card">${calendarHTML(ui.calY,ui.calM)}</section>
  <section class="card editor-card">${editorHTML(ui.selected,!1)}</section>`}function renderRecord(){const t=computeMetrics(),s=todayStr(),a=t.periods.slice().sort((i,n)=>i.start<n.start?1:-1);let e="";return a.length?e=a.map(i=>{const n=i.end===null,d=i.end||s,l=diffDays(i.start,d)+1,o=t.periods.indexOf(i);let r="";if(o>0){const c=diffDays(t.periods[o-1].start,i.start);c>=15&&c<=90&&(r=` · 周期 ${c} 天`)}return`<div class="hist-item">
        <div class="hist-dot ${n?"on":""}"></div>
        <div class="hist-main">
          <div class="hist-date">${fmtMD(i.start)} – ${n?"进行中":fmtMD(i.end)}</div>
          <div class="hist-meta">${n?`经期第 ${l} 天`:`经期 ${l} 天`}${r}</div>
        </div>
        ${n?`<button class="mini-btn" data-act="period-end" data-date="${s}">结束</button>`:""}
        <button class="icon-del" data-del-period="${i.id}" aria-label="删除这条经期">×</button>
      </div>`}).join(""):e='<div class="empty">还没有经期记录。点上方的「经期从今天开始」，或到日历里补记过去的经期。</div>',`
  <div class="page-head"><h1>记录</h1></div>
  <section class="card editor-card">${editorHTML(s,!1)}</section>
  <section class="card">
    <div class="card-title" style="margin-bottom:4px">历史经期</div>
    <div class="hist-list">${e}</div>
  </section>
  <div class="hint">在日历里点任意一天，可以补记或修改那一天的经期与感受。</div>`}function renderMine(){const t=computeMetrics(),s=state.settings,a=t.cycleCal?`已根据近 ${Math.min(t.cycles.length,6)} 个周期自动校准：平均周期 ${t.avgCycle} 天 · 平均经期 ${t.avgLen} 天${t.irregular?"（周期波动较大，预测仅供参考）":""}`:`记录满 2 个完整周期后，会自动校准并替换默认值。当前已记录 ${t.cycles.length} 个完整周期。`;return`
  <div class="page-head"><h1>我的</h1></div>
  <section class="share-entry card" data-act="goto-share" role="button" tabindex="0">
    <div class="share-entry-icon">✉</div>
    <div>
      <div class="card-title">分享给 TA</div>
      <div class="set-sub">一次性邀请码 · 加密链接</div>
    </div>
    <button class="btn btn-primary btn-sm" data-act="goto-share">去分享</button>
  </section>
  <section class="card">
    <div class="card-title" style="margin-bottom:4px">周期设置</div>
    <div class="set-row">
      <div><div class="set-name">默认周期</div><div class="set-sub">未校准前的初始值</div></div>
      <div class="stepper"><button data-setting="cycle" data-d="-1">−</button><span>${s.cycle} 天</span><button data-setting="cycle" data-d="1">+</button></div>
    </div>
    <div class="set-row">
      <div><div class="set-name">默认经期</div><div class="set-sub">未校准前的初始值</div></div>
      <div class="stepper"><button data-setting="len" data-d="-1">−</button><span>${s.len} 天</span><button data-setting="len" data-d="1">+</button></div>
    </div>
    <div class="calib-note">${a}</div>
  </section>
  <section class="card">
    <div class="card-title">数据备份</div>
    <div class="data-btns">
      <button class="btn btn-soft" data-act="export">导出备份</button>
      <button class="btn btn-soft" data-act="import">导入备份</button>
      <input type="file" id="import-file" accept="application/json,.json" hidden>
    </div>
    <div class="set-sub" style="margin-top:10px">记录只保存在这台手机的浏览器里，清除浏览器数据或换手机前，记得先导出备份。</div>
  </section>
  <section class="card">
    <div class="card-title">隐私与说明</div>
    <ul class="about-list">
      <li>不需要注册，数据只存在本机，不上传服务器。</li>
      <li>分享内容会在本机加密后写入链接，必须同时拿到链接和邀请码才能查看；对方查看一次后在该设备失效。</li>
      <li>周期、易孕期与排卵日为根据记录推算，仅供参考，不构成医疗建议。</li>
    </ul>
  </section>
  <div class="ver">经期记录 · 本地版 v1</div>`}function renderShare(){const t=ui.shareResult,a=[["overview","经期概览","当前状态、下次经期预测、平均周期与经期"],["dates","经期日期","概览 + 历史经期日期 + 未来 3 次预测"],["daily","每日症状","以上全部 + 每天的流量、症状、心情（不含备注）"]].map(([i,n,d])=>`
    <button class="scope-item ${ui.shareScope===i?"on":""}" data-scope="${i}">
      <span class="scope-radio"></span>
      <span><span class="scope-name">${n}</span><br><span class="scope-desc">${d}</span></span>
    </button>`).join("");let e="";if(t){const i=t.url.length>64?t.url.slice(0,40)+"…"+t.url.slice(-16):t.url;e=`
    <section class="card invite-card">
      <div class="invite-label">一次性邀请码</div>
      <div class="invite-code">${t.code}</div>
      <div class="invite-tags"><span>24 小时内有效</span><span>查看一次后失效</span><span>${t.meta||""}</span></div>
      <div class="invite-btns">
        <button class="btn btn-primary btn-sm" data-copy="code">复制邀请码</button>
        <button class="btn btn-soft btn-sm" data-copy="link">复制链接</button>
        <button class="btn btn-soft btn-sm" data-copy="share">系统分享</button>
      </div>
      <div class="invite-link">${escapeHtml(i)}</div>
      ${t.len>1900?'<div class="warn">链接较长，个别聊天软件可能截断。建议选「经期概览」或「经期日期」，或把链接粘贴到系统浏览器打开。</div>':""}
      <div class="steps-line">
        <div class="step-mini"><b>第 1 步</b>把链接发给对方</div>
        <div class="step-mini"><b>第 2 步</b>邀请码单独发给他</div>
        <div class="step-mini"><b>第 3 步</b>对方打开后输入查看</div>
      </div>
    </section>
    <button class="btn btn-sage btn-block" data-act="gen-share" ${ui.busy?"disabled":""}>${ui.busy?"生成中…":"重新生成新的邀请码"}</button>
    <div class="hint" style="text-align:center">重新生成后，请以新的链接和邀请码为准。</div>`}else e=`<button class="btn btn-primary btn-block" data-act="gen-share" ${ui.busy?"disabled":""}>${ui.busy?"正在加密生成…":"生成邀请码"}</button>
    <div class="hint">生成后会出现邀请码和一条加密链接，请分开发给对方。</div>`;return`
  <div class="page-head">
    <div class="ph-left"><button class="back-btn" data-act="back-mine" aria-label="返回">‹</button><h1>分享给 TA</h1></div>
  </div>
  <p class="sub">对方要同时拿到「链接」和「邀请码」才能查看。查看一次后，邀请码会在对方设备上失效；24 小时内无人查看也会自动过期。</p>
  <section class="card">
    <div class="card-title">分享内容</div>
    <div class="scope-list">${a}</div>
  </section>
  ${e}
  <section class="card">
    <div class="card-title">说明</div>
    <ul class="about-list">
      <li>链接里的内容是加密的，没有邀请码打不开；请把链接和邀请码分开发送。</li>
      <li>对方查看后，邀请码会在对方那台设备上失效；关闭页面或刷新后不能再看。</li>
      <li>纯前端方案无法远程撤回已发出的链接，也不能知道对方是否查看；需要绝对一次性请让对方看完后不要再转发。</li>
      <li>备注永远不会被分享。</li>
    </ul>
  </section>`}