'use strict';
const labels = {running:'Đang chạy',waiting:'Đang chờ',blocked:'Bị chặn',completed:'Hoàn tất',idle:'Sẵn sàng',not_started:'Chưa được gọi',unknown:'Chưa xác nhận'};
const roles = {coordinator:'Tiếp nhận · điều phối · giao kết quả',builder:'Thực hiện thay đổi',reviewer:'Kiểm tra độc lập'};
const host = document.getElementById('agents');
const connection = document.getElementById('connection');
const stamp = value => new Date(value).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Asia/Ho_Chi_Minh'});
function node(tag, text, className) { const n=document.createElement(tag);if(text!=null)n.textContent=text;if(className)n.className=className;return n; }
let lastState;
function render(state, offline=false) {
  const timestamp=Date.parse(state.updatedAt);
  const stale=!Number.isFinite(timestamp)||Date.now()-timestamp>180000||timestamp>Date.now()+60000;
  document.getElementById('session-title').textContent=state.title;
  document.getElementById('summary').textContent=state.summary;
  document.getElementById('version').textContent=state.version;
  connection.className=offline?'error':'';
  connection.textContent=offline?'Mất kết nối · đang hiển thị bản ghi gần nhất':stale?'Bản ghi cũ · trạng thái đang chạy cần được xác nhận lại':'Đã đọc bản ghi local · tự kiểm tra mỗi 3 giây';
  host.replaceChildren();
  for (const agent of state.agents) {
    const status=(offline||stale)&&agent.status==='running'?'unknown':agent.status;
    const card=node('article',null,'agent '+status);card.dataset.agent=agent.id;card.dataset.status=status;
    const top=node('div',null,'agent-top');top.append(node('span',agent.name.slice(0,1),'avatar'));
    const badge=node('span',null,'status');badge.append(node('span',null,'dot'),node('span',labels[status]));top.append(badge);
    card.append(top,node('h2',agent.name),node('p',roles[agent.id],'role'),node('p',agent.task,'task'));host.append(card);
  }
  const events=document.getElementById('events');events.replaceChildren();
  for(const event of state.events.slice(-6).reverse()){const row=node('li');const time=node('time',stamp(event.at));time.dateTime=event.at;row.append(time,node('span',event.text));events.append(row);}
  document.getElementById('updated').textContent='Cập nhật lần cuối: '+(Number.isFinite(timestamp)?new Date(timestamp).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})+' · giờ Việt Nam':'không xác định');
}
async function refresh(){
  try {
    const response=await fetch('state.json',{cache:'no-store'});if(!response.ok)throw new Error('State unavailable');
    const state=await response.json();
    if(typeof state.title!=='string'||typeof state.summary!=='string'||typeof state.version!=='string'||!Array.isArray(state.agents)||!Array.isArray(state.events))throw new Error('Invalid state');
    if(!state.agents.every(a=>typeof a.name==='string'&&Object.hasOwn(labels,a.status)&&Object.hasOwn(roles,a.id)))throw new Error('Invalid agents');
    lastState=state;render(state);
  }catch{
    if(lastState)render(lastState,true);
    else{connection.textContent='Chưa đọc được trạng thái. Bảng sẽ thử lại sau 3 giây.';connection.className='error';}
  }
  setTimeout(refresh,3000);
}
refresh();
