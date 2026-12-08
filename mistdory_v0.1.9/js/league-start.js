/* Owner plan from captions.sbv; hypotheses remain distinct from tested results. */
(() => {
  'use strict';
  const pair = (en, vi) => ({ en, vi });
  const stages = [
    { title: pair('Start with Shadow / Trap', 'Khởi đầu với Shadow / Trap'), time: 42, badge: pair('01 · Direction', '01 · Chọn hướng'), points: [
      pair('Trap is the preferred direction if launch balance leaves it viable.', 'Ưu tiên Trap nếu balance lúc ra mắt vẫn phù hợp.'),
      pair('The appeal: choose where traps land and when to detonate for a deliberate boss burst.', 'Điểm hấp dẫn: chủ động vị trí ném và thời điểm kích nổ để dồn sát thương boss.')
    ] },
    { title: pair('Level through the campaign', 'Leveling qua campaign'), time: 150, badge: pair('02 · Leveling', '02 · Leveling'), points: [
      pair('Early idea: a freeze-and-shatter Trap combination, before the later skills become available.', 'Ý tưởng đầu game: combo Trap đóng băng rồi phá băng, trước khi có đủ bộ skill về sau.'),
      pair('Then choose the fastest comfortable clear: Null Trap or the melee route discussed in the video.', 'Sau đó chọn cách clear nhanh và thuận tay: Null Trap hoặc hướng đánh cận chiến được bàn trong video.'),
      pair('Movement and burst ideas come from playtest footage; this is not a fixed act-by-act route.', 'Ý tưởng di chuyển và burst dựa trên footage playtest; chưa phải lộ trình cố định cho từng Act.')
    ] },
    { title: pair('Upgrade enough gear', 'Nâng cấp đủ trang bị'), time: 135, badge: pair('03 · Transition', '03 · Chuyển giai đoạn'), points: [
      pair('Run enough maps to upgrade the build before moving into the intended farm.', 'Chạy một lượng map để nâng cấp build trước khi chuyển sang hướng farm đã chọn.'),
      pair('Full Atlas completion is not part of Mist’s planned prerequisite for this farm.', 'Trong kế hoạch của Mist, không cần hoàn thiện toàn bộ Atlas rồi mới bắt đầu farm.'),
      pair('The video does not set a budget, item checklist or numerical damage threshold.', 'Video chưa đặt ngân sách, danh sách đồ bắt buộc hay ngưỡng sát thương cụ thể.')
    ] },
    { title: pair('Sekhema Trial carry', 'Carry Sekhema Trial'), time: 115, badge: pair('04 · First income', '04 · Kiếm tiền đầu mùa'), points: [
      pair('Focus the early-league farm on paid Sekhema carry services.', 'Tập trung farm đầu mùa bằng dịch vụ kéo Sekhema có thu phí.'),
      pair('Mist expects service fees to be a steadier income route, provided abuse or exploits do not disrupt it.', 'Mist kỳ vọng phí dịch vụ là nguồn thu ổn định hơn, với điều kiện không bị ảnh hưởng bởi bug hoặc abuse.'),
      pair('Bursting the final boss is the intended goal; a one-shot is an aspiration, not a verified result.', 'Mục tiêu là dồn sát thương boss cuối; one-shot là kỳ vọng, chưa phải kết quả đã kiểm chứng.')
    ] }
  ];
  const combo = [
    [pair('Build Impale', 'Tích Impale'), pair('Set up Cluster Trap to stack Impale. Projectile overlap and area scaling are part of the hypothesis.', 'Setup Cluster Trap để tích Impale. Khả năng chồng projectile và scale diện rộng vẫn thuộc giả thuyết.'), 247],
    [pair('Poison + armour break', 'Poison + phá giáp'), pair('Add the poison Trap setup and the armour-breaking support discussed in the video.', 'Thêm setup Trap gây poison và support phá giáp được nói trong video.'), 271],
    [pair('Control the boss', 'Khống chế boss'), pair('Add the electrical Trap for damage and the intended crowd-control window.', 'Thêm Trap điện để gây sát thương và tạo khoảng khống chế như dự kiến.'), 285],
    [pair('Cold burst', 'Dồn sát thương lạnh'), pair('Follow with the cold Trap: the proposed interaction applies Cold Exposure and releases stacked Impale into ice fragments.', 'Tiếp theo là Trap lạnh: tương tác dự kiến gây Cold Exposure và giải phóng Impale đã tích thành mảnh băng.'), 295]
  ];
  const text = value => typeof value === 'string' ? value : value[window.MistI18n.getLanguage()];
  const el = (tag, content, className) => { const node = document.createElement(tag); if (content) node.textContent = text(content); if (className) node.className = className; return node; };
  function source(seconds, label) {
    const a = el('a', label || pair('Video source', 'Xem đoạn video'), 'source-link');
    a.href = 'https://www.youtube.com/watch?v=DNyUfbd2R0o&t=' + seconds + 's'; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a;
  }
  function render() {
    const root = document.querySelector('#roadmap'); root.replaceChildren();
    document.title = text(pair('MistDory · PoE 2 League Start Plan', 'MistDory · Kế hoạch League Start PoE 2'));
    document.querySelector('#planHome').href = 'index.html?game=poe2&lang=' + window.MistI18n.getLanguage();
    const hero = el('section', null, 'plan-hero');
    hero.append(el('p', 'MISTDORY / POE 2 · 1.0', 'eyebrow'), el('h1', pair('My league start roadmap', 'Lộ trình league start của Mist')),
      el('p', pair('Shadow / Trap → Sekhema Trial carry', 'Shadow / Trap → carry Sekhema Trial'), 'subtitle'),
      el('p', pair('Pre-launch plan · If Trap avoids nerfs · Updated 08/12/2026', 'Kế hoạch trước ra mắt · Nếu Trap không bị nerf · Cập nhật 08/12/2026'), 'plan-status'));
    root.append(hero);
    const flow = el('ol', null, 'roadmap-flow');
    stages.forEach((stage, index) => {
      const node = el('li', null, 'roadmap-node'); node.id = 'stage-' + (index + 1);
      node.append(el('p', stage.badge, 'eyebrow'), el('h2', stage.title));
      const list = el('ul'); stage.points.forEach(point => list.append(el('li', point))); node.append(list, source(stage.time)); flow.append(node);
    }); root.append(flow);
    const branch = el('aside', null, 'roadmap-branch');
    branch.append(el('h2', pair('Balance changes the route?', 'Balance thay đổi hướng đi?')),
      el('p', pair('Keep the class choice open. Mist considers another class starting near the right side of the passive tree if it supports Trap better than Shadow. No final Ascendancy is selected in this plan.', 'Giữ mở lựa chọn class. Mist cân nhắc class khác ở phía bên phải cây passive nếu chơi Trap tốt hơn Shadow. Kế hoạch này chưa chốt Ascendancy.')), source(339)); root.append(branch);
    const theory = el('section', null, 'combo-section');
    theory.append(el('p', pair('Theorycraft · Not yet tested', 'Theorycraft · Chưa kiểm chứng'), 'eyebrow'), el('h2', pair('Proposed boss burst sequence', 'Trình tự dồn sát thương boss dự kiến')),
      el('p', pair('Mist explicitly says this interaction may be right or wrong. Read this as a test plan, not a guaranteed one-shot combo.', 'Mist nói rõ tương tác này có thể đúng hoặc sai. Đây là kế hoạch để thử nghiệm, chưa phải combo bảo đảm one-shot.'), 'section-intro'));
    const sequence = el('ol', null, 'combo-flow'); combo.forEach(([title, description, time], index) => {
      const node = el('li', null, 'combo-node'); node.append(el('span', String(index + 1), 'step-number'), el('h3', title), el('p', description), source(time)); sequence.append(node);
    }); theory.append(sequence,
      el('p', pair('During setup: detonate when needed so the boss does not leave the traps or attack freely. Consider Contingency Plan before detonation for the proposed damage boost.', 'Trong lúc setup: kích nổ khi cần để tránh boss rời bãi Trap hoặc tự do tấn công. Cân nhắc Contingency Plan trước khi kích nổ để tăng sát thương theo dự kiến.'), 'combo-tip'), source(316)); root.append(theory);
    const footer = el('footer', null, 'source-panel');
    footer.append(el('h2', pair('Based on Mist’s own plan', 'Dựa trên kế hoạch của Mist')),
      el('p', pair('Source: the Vietnamese speech in the video, using the owner-provided YouTube captions. Automatic captions garble several skill names; uncertain names are described by function here. Final skill names, gem links, gear and launch balance remain to be confirmed.', 'Nguồn: lời nói tiếng Việt trong video, qua phụ đề YouTube do Mist cung cấp. Phụ đề tự động nhận sai một số tên skill; các tên chưa rõ được mô tả theo chức năng. Tên skill cuối cùng, gem link, trang bị và balance lúc ra mắt vẫn chờ xác nhận.')),
      source(0, pair('Watch the full plan ↗', 'Xem toàn bộ kế hoạch ↗'))); root.append(footer);
  }
  document.querySelectorAll('[data-language]').forEach(button => button.addEventListener('click', () => window.MistI18n.setLanguage(button.dataset.language)));
  window.addEventListener('mistdory:languagechange', render); render();
})();
