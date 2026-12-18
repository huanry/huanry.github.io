// Covers are embedded as data URIs (binary files cannot be pushed via the
// connector), so Facebook cannot fetch them and og:image was missing.
// Decode each post's data-URI cover to a real file at build time and point
// page.photos at it, which Hexo's open_graph helper uses for og:image.
function coverFile(post) {
  if (!post || !post.cover || !post.cover.startsWith('data:image/')) return null;
  const m = post.cover.match(/^data:image\/(\w+);base64,(.+)$/s);
  if (!m) return null;
  const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
  return { path: `img/covers/${post.slug}.${ext}`, data: Buffer.from(m[2], 'base64') };
}
hexo.extend.filter.register('template_locals', function (locals) {
  const f = coverFile(locals.page);
  if (f && (!locals.page.photos || !locals.page.photos.length)) {
    locals.page.photos = ['/' + f.path];
  }
  return locals;
});
hexo.extend.generator.register('og-covers', function (locals) {
  return locals.posts.map(coverFile).filter(Boolean);
});
