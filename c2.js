function endPeriodOn(t){const s=findPeriodOn(t);return!s||t<s.start?!1:(s.end=t,!0)}function removePeriodDay(t){const s=findPeriodOn(t);if(!s)return!1;const n=s.end===null?todayStr():s.end;if(s.start===n)state.periods=state.periods.filter(e=>e!==s);else if(t===s.start)s.start=addDays(t,1);else if(t===n)s.end=addDays(t,-1);else{const e=s.end;s.end=addDays(t,-1),state.periods.push({id:"p"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),start:addDays(t,1),end:e})}return!0}function getDay(t){const s=state.days[t];return s?{flow:s.flow||null,symptoms:Array.isArray(s.symptoms)?s.symptoms:[],mood:s.mood||null,note:s.note||""}:{flow:null,symptoms:[],mood:null,note:""}}function setDay(t,s){!s.flow&&!s.mood&&(!s.symptoms||!s.symptoms.length)&&!(s.note&&s.note.trim())?delete state.days[t]:state.days[t]={flow:s.flow||null,symptoms:s.symptoms||[],mood:s.mood||null,note:(s.note||"").trim().slice(0,200)},save()}function basisText(t){const s=state.settings;if(!t.periods.length)return`按默认 ${s.cycle} 天周期 · ${s.len} 天经期估算，记录满 2 个完整周期后自动校准`;const n=[];return t.cycleCal?n.push(`平均周期 ${t.avgCycle} 天（近 ${Math.min(t.cycles.length,6)} 个周期${t.irregular?"，波动较大":""}）`):n.push(`周期按默认 ${s.cycle} 天（已记录 ${t.cycles.length} 个完整周期，满 2 个自动校准）`),t.lenCal?n.push(`平均经期 ${t.avgLen} 天（近 ${t.finishedCount} 次）`):n.push(`经期按 ${s.len} 天估算`),"预测依据："+n.join(" · ")}function shiftHTML(){const t=state.shift;return!t||diffDays(t.at,todayStr())>30?"":`<div class="shift-tip"><span>📌</span><span>下次经期比上次预测${t.days>0?"推迟":"提前"} ${Math.abs(t.days)} 天（${fmtMD(t.from)} → ${fmtMD(t.to)}）</span></div>`}function monthCells(t,s){const e=new Date(t,s,1,12).getDay(),d=new Date(t,s+1,0,12).getDate(),a=[];for(let c=0;c<42;c++){const r=c-e+1;a.push(r<1||r>d?null:`${t}-${pad2(s+1)}-${pad2(r)}`)}for(;a.length>35&&a.slice(-7).every(c=>c===null);)a.length-=7;return a}function legendHTML(){return`<div class="legend">
    <span><i class="lg lg-period"></i>经期</span>
    <span><i class="lg lg-pred"></i>预测</span>
    <span><i class="lg lg-fert"></i>易孕期</span>
    <span><i class="lg lg-ovu"></i>排卵日</span>
  </div>`}function calendarHTML(t,s,n){n=n||{};const e=!!n.mini,d=computeMetrics(),a=monthCells(t,s),c=e?null:ui.selected,r=todayStr();let i="";e||(i+=`<div class="cal-head"><button class="cal-nav" data-cal="-1" aria-label="上个月">‹</button><div class="cal-title">${t}年${s+1}月</div><button class="cal-nav" data-cal="1" aria-label="下个月">›</button></div>`),i+=`<div class="cal-week">${
["日","一","二","三","四","五","六"].map(o=>`<span>${o}</span>`).join("")}</div>`,i+='<div class="cal-grid">';for(const o of a){if(!o){i+='<span class="cell empty"></span>';continue}const l=dayInfo(o,d),u=["cell"];l.inPeriod&&u.push("in-period"),l.pred&&u.push("pred"),l.fert&&!l.inPeriod&&u.push("fert"),l.ovu&&!l.inPeriod&&u.push("ovu"),o===r&&u.push("today"),o===c&&u.push("selected"),o>r&&!l.inPeriod&&!l.pred&&!l.fert&&!l.ovu&&u.push("future"),i+=`<button class="${u.join(" ")}" data-day="${o}" aria-label="${o}"><span class="num">${parseInt(o.slice(8),10)}</span></button>`}return i+="</div>",i}function editorHTML(t,s){const n=todayStr(),e=computeMetrics(),d=dayInfo(t,e),a=findPeriodOn(t),c=getDay(t);let r='<span class="status-chip none">未标记</span>';a?r=`<span class="status-chip period">经期第 ${diffDays(a.start,t)+1} 天</span>`:d.pred?r='<span class="status-chip pred">预测经期</span>':d.ovu?r='<span class="status-chip ovu">排卵日 · 估算</span>':d.fert&&(r='<span class="status-chip fert">易孕期 · 估算</span>');let i="";if(a){const l=a.end===null?n:a.end;a.end===null&&t===n?i+=`<button class="mini-btn main" data-pact="end" data-date="${t}">经期结束</button>`:t<l&&(i+=`<button class="mini-btn main" data-pact="end" data-date="${t}">经期结束日设为这天</button>`),i+=`<button class="mini-btn danger" data-pact="remove" data-date="${t}">移除这天经期标记</button>`}else t<=n&&(i+=`<button class="mini-btn main" data-pact="start" data-date="${t}">${t===n?"经期从今天开始":"从这天开始经期"}</button>`);let o="";if(t>n)o='<div class="future-tip">还没到这一天，暂时只能查看预测。</div>';else{const l=FLOWS.map(([p,f])=>`<button class="opt ${c.flow===p?"on":""}" data-flow="${p}" data-date="${t}">${f}</button>`).join(""),u=SYMPTOMS.map(([p,f])=>`<button class="opt ${c.symptoms.includes(p)?"on":""}" data-sym="${p}" data-date="${t}">${f}</button>`).join(""),v=MOODS.map(([p,f])=>`<button class="opt ${c.mood===p?"on":""}" data-mood="${p}" data-date="${t}">${f}</button>`).join("");o=`
      <div class="fld"><div class="fld-label">流量</div><div class="opts">${l}</div></div>
      <div class="fld"><div class="fld-label">症状</div><div class="opts">${u}</div></div>
      <div class="fld"><div class="fld-label">心情</div><div class="opts">${v}</div></div>
      <div class="fld"><input class="note-input" data-date="${t}" maxlength="120" placeholder="备注（只保存在本机，不会被分享）" value="${escapeHtml(c.note)}"></div>
      <div class="saved-tip">改动会立即保存在这台手机上</div>
      <button class="btn btn-primary btn-block" data-act="${s?"save-sheet":"save-inline"}">保存记录</button>`}return`
    <div class="ed-head">
      <div class="ed-date">${fmtMD(t)} · ${weekdayOf(t)}${t===n?" · 今天":""}</div>
      ${r}
    </div>
    ${i?`<div class="pact-row">${i}</div>`:""}
    ${o}`}function heroHTML(t){const s=todayStr();if(!t.periods.length)return`<section class="hero">
      <div class="hero-kicker">开始记录</div>
      <div class="hero-title">记录第一次经期</div>
      <div class="hero-sub">默认按 ${state.settings.cycle} 天周期、${state.settings.len} 天经期估算，记录满 2 个周期后自动校准。</div>
      <div class="hero-actions">
        <button class="btn btn-white" data-act="period-start" data-date="${s}">经期来了</button>
        <button class="btn btn-ghost-w" data-tab="cal">补记过去的经期</button>
      </div>
    </section>`;if(t.ongoing)return`<section class="hero">
      <div class="hero-kicker">经期中</div>
      <div class="hero-big">第 ${t.ongoingDay} 天</div>
      <div class="hero-sub">开始于 ${fmtMD(t.ongoing.start)} · 记得多喝热水，好好休息</div>
      <div class="hero-actions">
        <button class="btn btn-white" data-act="open-sheet" data-date="${s}">记录今天</button>
        <button class="btn btn-ghost-w" data-act="period-end" data-date="${s}">经期结束</button>
      </div>
    </section>`;const n=diffDays(s,t.nextStart);let e="距离下次经期",d="",a="";return n>0?(d=`<span class="hero-num">${n}</span><span class="hero-unit">天</span>`,a=`预计 ${fmtMD(t.nextStart)}${t.spread?` ± ${t.spread} 天`:""} 开始 · 持续 ${t.avgLen} 天`):n===0?(e="预计下次经期",d='<span class="hero-num">今天</span>',a=`预计今天开始 · 持续 ${t.avgLen} 天，记得提前准备`):(e="预计经期已过",d=`<span class="hero-num">推迟 ${-n}</span><span class="hero-unit">天</span>`,a=`原预计 ${fmtMD(t.nextStart)} 开始，可能就在这几天`),`<section class="hero">
    <div class="hero-kicker">${e}</div>
    <div class="hero-big">${d}</div>
    <div class="hero-sub">${a}</div>
    <div class="hero-actions">
      <button class="btn btn-white" data-act="open-sheet" data-date="${s}">记录今天</button>
      <button class="btn btn-ghost-w" data-act="period-start" data-date="${s}">经期来了</button>
    </div>
  </section>`}