/* Interface language and translations shared across v5.4. Video titles are source content. */
(function () {
  'use strict';
  const STORAGE_KEY = 'mistdory.language';
  const supported = ['en', 'vi'];
  const translations = {
  "Builds / Google Sheet": "Builds / Google Sheet",
  "Find Mist's builds": "Tìm build của Mist",
  "Builds, gear and guides are collected in Mist's Google Sheets.": "Build, trang bị và hướng dẫn được tổng hợp trong Google Sheet của Mist.",
  "Open the sheet, then use the tabs at the bottom to find your build or topic.": "Mở Sheet, rồi chọn tab ở phía dưới để tìm build hoặc nội dung bạn cần.",
  "Open PoE 1 Google Sheet": "Mở Google Sheet PoE 1",
  "Open PoE 2 Google Sheet": "Mở Google Sheet PoE 2",
  "Opens in a new tab": "Mở trong tab mới",
  "Pick your game. Each Google Sheet opens in a new tab.": "Chọn game. Mỗi Google Sheet sẽ mở trong một tab mới.",
  "Trap into Sekhema Trial carry — if Trap avoids nerfs.": "Trap → carry Sekhema Trial, với điều kiện Trap không bị nerf.",
  "Pre-launch plan, conditional on balance changes. Summary based on Mist's video description and chapters; final gems, gear and Ascendancy are not confirmed here.": "Kế hoạch trước ra mắt, phụ thuộc thay đổi cân bằng. Tóm tắt từ mô tả và các chương video của Mist; chưa chốt gem, trang bị hay Ascendancy tại đây.",
  "Bossing and clearing references": "Tham khảo bossing và clear map",
  "Jungroan's Trap bossing, Ventrua's Null Trap clearing and mapping thoughts from ZiggyD's footage.": "Trap bossing của Jungroan, Null Trap clear của Ventrua và nhận xét đi map qua footage của ZiggyD.",
  "First farming target: Sekhema Trial carry": "Mục tiêu farm đầu tiên: carry Sekhema Trial",
  "The video's stated league-start direction. Costs, income and required gear are not established by the chapter list.": "Hướng league start được nêu trong video. Danh sách chương chưa xác lập chi phí, thu nhập hay trang bị cần thiết.",
  "Leveling feasibility and early setup": "Khả năng leveling và setup đầu game",
  "Leveling discussion using ZiggyD's footage, followed by the very early leveling setup chapter.": "Bàn về leveling qua footage ZiggyD, tiếp theo là chương setup leveling từ rất sớm.",
  "Sekhema bossing technique": "Kỹ thuật đánh boss Sekhema",
  "A potential best-in-slot approach is discussed, rather than a confirmed launch result.": "Thảo luận hướng có thể tối ưu cho Sekhema; hiệu quả lúc ra mắt chưa được xác nhận.",
  "Other viable Ascendancies": "Các Ascendancy khác có thể phù hợp",
  "Watch Mist's full plan": "Xem toàn bộ kế hoạch của Mist",
  'Page views': 'Lượt xem',
  'MY LEAGUE START PLAN': 'KẾ HOẠCH LEAGUE START',
  'My league start roadmap.': 'Lộ trình khởi đầu mùa của tôi.',
  'Last updated:': 'Cập nhật lần cuối:',
  "Main navigation": "Điều hướng chính",
  "Home": "Trang chủ",
  "Builds": "Builds",
  "Guides": "Hướng dẫn",
  "Crafting": "Crafting",
  "Crafting — coming soon": "Crafting — sắp có",
  "Videos": "Video",
  "FAQ": "Hỏi đáp",
  "FAQ — coming soon": "Hỏi đáp — sắp có",
  "Soon": "Sắp có",
  "Support Mist": "Ủng hộ Mist",
  "About": "Giới thiệu",
  "Useful resources": "Tài nguyên hữu ích",
  "Website language": "Ngôn ngữ website",
  "MistDory — Path of Exile Hub": "MistDory — Cổng thông tin Path of Exile",
  "MistDory — Path of Exile builds, crafting guides and featured videos.": "MistDory — Builds, hướng dẫn Crafting và video nổi bật về Path of Exile.",
  "Path of Exile Content Hub": "Cổng thông tin Path of Exile",
  "Path of Exile content hub": "Cổng thông tin Path of Exile",
  "Main server": "Máy chủ chính",
  "Craft Guides": "Hướng dẫn Crafting",
  "Loading…": "Đang tải…",
  "Featured YouTube Video": "Video YouTube nổi bật",
  "Having trouble playing?": "Bạn gặp khó khăn khi phát video?",
  "Watch on YouTube": "Xem trên YouTube",
  "Try again": "Thử lại",
  "Guides & Info": "Hướng dẫn & Thông tin",
  "WIP Projects": "Dự án đang phát triển",
  "Written Guides": "Tài liệu hướng dẫn",
  "Leveling": "Leveling",
  "Miscellaneous": "Tổng hợp",
  "Builds, guides & gameplay": "Builds, hướng dẫn & trải nghiệm",
  "Videos from Mist": "Video của Mist",
  "All videos": "Tất cả video",
  "Search videos": "Tìm video",
  "Search builds, skills, videos…": "Tìm build, kỹ năng, video…",
  "Short video": "Video ng?n",
  "Video category": "Danh mục video",
  "Sort videos": "Sắp xếp video",
  "All Categories": "Tất cả danh mục",
  "Latest": "Mới nhất",
  "Most viewed": "Xem nhiều nhất",
  "Playlist order": "Thứ tự danh sách phát",
  "Name A–Z": "Tên A–Z",
  "Loading videos…": "Đang tải video…",
  "All Videos — MistDory": "Tất cả video — MistDory",
  "Browse MistDory's public Path of Exile and Path of Exile 2 videos by latest, most viewed or keyword, with ten videos per page.": "Khám phá video công khai về Path of Exile và Path of Exile 2 của MistDory theo thời gian, lượt xem hoặc từ khóa, với mười video mỗi trang.",
  "← Back to homepage": "← Về trang chủ",
  "All videos from Mist": "Tất cả video của Mist",
  "Find your next build, guide or gameplay video. Browse up to ten videos per page.": "Tìm video build, hướng dẫn hoặc trải nghiệm tiếp theo. Mỗi trang hiển thị tối đa mười video.",
  "Video pages": "Các trang video",
  "Mist's build library": "Thư viện build của Mist",
  "Choose your build sheet": "Chọn build theo game",
  "Close build picker": "Đóng hộp chọn build",
  "Pick your game. Each sheet opens in a new tab.": "Chọn trò chơi. Mỗi bảng hướng dẫn sẽ mở trong một tab mới.",
  "PoE 1 Builds": "PoE 1 Builds",
  "PoE 2 Builds": "PoE 2 Builds",
  "Path of Exile 1 builds by Mist": "Builds Path of Exile 1 của Mist",
  "Path of Exile 2 builds by Mist": "Builds Path of Exile 2 của Mist",
  "Also explore PoE 2 builds on Mobalytics ↗": "Xem thêm build PoE 2 trên Mobalytics ↗"
};
  let language = preferredLanguage();

  function preferredLanguage() {
    const requested = new URL(window.location.href).searchParams.get('lang');
    if (supported.includes(requested)) return requested;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (supported.includes(saved)) return saved;
    } catch { /* Language URLs work without browser storage. */ }
    return 'en';
  }

  function t(source, values = {}) {
    const phrase = language === 'vi' ? (translations[source] ?? source) : source;
    return String(phrase).replace(/\{(\w+)\}/g, (match, key) =>
      Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : match);
  }

  function addTranslations(values) {
    for (const [source, translated] of Object.entries(values)) {
      if (typeof translated === 'string') translations[source] = translated;
    }
  }

  function apply(root = document) {
    const selector = '[data-i18n], [data-i18n-aria-label], [data-i18n-placeholder], [data-i18n-content], [data-i18n-title]';
    const elements = [...(root.matches?.(selector) ? [root] : []), ...root.querySelectorAll(selector)];
    for (const element of elements) {
      if (element.hasAttribute('data-i18n')) element.textContent = t(element.dataset.i18n);
      for (const attribute of ['aria-label', 'placeholder', 'content', 'title']) {
        const source = element.getAttribute('data-i18n-' + attribute);
        if (source !== null) element.setAttribute(attribute, t(source));
      }
    }
    syncSwitches();
  }

  function syncSwitches() {
    document.querySelectorAll('.language-switch').forEach(control => {
      control.setAttribute('aria-label', t('Website language'));
      control.querySelectorAll('[data-language]').forEach(button =>
        button.setAttribute('aria-pressed', String(button.dataset.language === language)));
    });
  }

  function setLanguage(next) {
    if (!supported.includes(next)) return;
    const changed = next !== language;
    language = next;
    document.documentElement.lang = language;
    document.documentElement.dataset.language = language;
    try { localStorage.setItem(STORAGE_KEY, language); } catch { /* Optional preference storage. */ }
    const url = new URL(window.location.href);
    url.searchParams.set('lang', language);
    history.replaceState(null, '', url.pathname + url.search + url.hash);
    if (changed) {
      apply();
      window.dispatchEvent(new CustomEvent('mistdory:languagechange', { detail: { language } }));
    } else syncSwitches();
  }

  document.documentElement.lang = language;
  document.documentElement.dataset.language = language;
  window.MistI18n = {
    t, addTranslations, apply, setLanguage,
    getLanguage: () => language,
    getLocale: () => language === 'vi' ? 'vi-VN' : 'en-GB'
  };
  window.addEventListener('popstate', () => {
    const next = preferredLanguage();
    if (next === language) return;
    language = next;
    document.documentElement.lang = language;
    document.documentElement.dataset.language = language;
    apply();
    window.dispatchEvent(new CustomEvent('mistdory:languagechange', { detail: { language } }));
  });
  document.addEventListener('DOMContentLoaded', () => apply());
})();
