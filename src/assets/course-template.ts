import type { Course } from '../types';

export function buildCourseHtml(course: Course, enrolled: boolean): string {
  const t = escapeHtml(course.title);
  const d = escapeHtml(course.description);
  const i = escapeHtml(course.instructorName);
  const c = escapeHtml(course.category);
  const b = escapeHtml(course.brand);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${t}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 20px;
    }
    .card {
      background: #fff;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 10px 40px rgba(0,0,0,0.15);
      max-width: 600px;
      margin: 0 auto;
    }
    .hero { width: 100%; height: 200px; object-fit: cover; }
    .content { padding: 24px; color: #1e293b; }
    h1 { font-size: 1.5rem; margin-bottom: 8px; }
    .instructor { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; color: #64748b; }
    .instructor img { width: 36px; height: 36px; border-radius: 50%; }
    .badge { display: inline-block; background: #eef2ff; color: #4f46e5; padding: 4px 12px; border-radius: 20px; font-size: 0.75rem; font-weight: 600; margin-bottom: 12px; }
    .description { line-height: 1.6; color: #475569; margin-bottom: 20px; }
    .meta { display: flex; gap: 16px; margin-bottom: 20px; }
    .meta-item { background: #f8fafc; padding: 12px; border-radius: 12px; flex: 1; text-align: center; }
    .meta-item strong { display: block; font-size: 1.25rem; color: #4f46e5; }
    .meta-item span { font-size: 0.75rem; color: #94a3b8; }
    .status { padding: 12px; border-radius: 12px; text-align: center; font-weight: 600; background: ${enrolled ? '#dcfce7' : '#fef3c7'}; color: ${enrolled ? '#166534' : '#92400e'}; }
  </style>
</head>
<body>
  <div class="card">
    <img class="hero" src="${course.thumbnail}" alt="${t}" />
    <div class="content">
      <span class="badge">${c}</span>
      <h1>${t}</h1>
      <div class="instructor">
        <img src="${course.instructorAvatar}" alt="${i}" />
        <span>${i}</span>
      </div>
      <p class="description">${d}</p>
      <div class="meta">
        <div class="meta-item"><strong>${course.rating.toFixed(1)}</strong><span>Rating</span></div>
        <div class="meta-item"><strong>$${course.price}</strong><span>Price</span></div>
        <div class="meta-item"><strong>${b}</strong><span>Brand</span></div>
      </div>
      <div class="status">${enrolled ? 'Enrolled' : 'Preview mode'}</div>
    </div>
  </div>
  <script>
    if (window.ReactNativeWebView) {
      var h = window.__NATIVE_HEADERS__ || {};
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'READY', courseId: h['X-Course-Id'] || '' }));
    }
  </script>
</body>
</html>`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
