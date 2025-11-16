let ref = document.referrer; // full referrer URL
let refHost = '';
if (ref) {
  try {
    refHost = new URL(ref).hostname;
  } catch (e) {
    refHost = ''; // invalid URL or empty
  }
}

console.log(refHost);

const hostname = window.location.hostname;
console.log(hostname);

// make data available to the rest of the file
let data = {};

// wrap the async work in an IIFE
(async () => {
  const url = window.location.href; // use href for URL()
  const params = new URL(url).searchParams;
  var createHit = false;
  if (refHost != hostname) {
    createHit = true;
  }

  if (params.get('id')) {
    // 👇 await is now inside an async function, so it's valid
    const data = await fetch(
      `${VITE_API_BASE_URL}ArtWork/GetById/${params.get('id')}/${createHit}`
    ).then((r) => r.json());
    console.log(data);

    const app = new ArtWorkPreview(data);
    app.init();
  } else {
    console.log('Some problem with ID');
  }
})();

class ArtWorkPreview {
  constructor(data) {
    this.data = data || null;

    // Cached lightbox elements
    this.lb = this.$('#lightbox');
    this.stage = this.$('#lightbox .stage');

    // Bind global helpers for legacy HTML hooks
    window.addComment = this.addComment.bind(this);
    window.closeLightbox = this.closeLightbox.bind(this);

    // "See more / see less" toggles
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.section-desc .toggle');
      if (!btn) return;
      const box = btn.closest('.section-desc');
      const expanded = box.classList.toggle('expanded');
      btn.textContent = expanded ? 'See less' : 'See more';
      btn.setAttribute('aria-expanded', String(expanded));
    });

    // Lightbox click-to-close (backdrop)
    if (this.lb) {
      this.lb.addEventListener('click', (e) => {
        if (e.target === this.lb) this.closeLightbox();
      });
    }
  }

  /* ========== Generic Helpers ========== */
  $(selector, root = document) {
    return root.querySelector(selector);
  }

  getTpl(id) {
    const el = document.getElementById(id);
    return el ? el.innerHTML.trim() : '';
  }

  renderInto(targetEl, template, data) {
    if (!targetEl || !template) return;
    targetEl.innerHTML = Mustache.render(template, data);
  }

  strip(html) {
    return (html || '').replace(/<[^>]+>/g, '');
  }

  fmtTime(seconds) {
    let s = Math.floor(seconds || 0);
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  /* ========== YouTube Helpers ========== */
  youtubeThumb(url) {
    try {
      const u = new URL(url);
      if (u.hostname.includes('youtube.com')) {
        const id = u.searchParams.get('v');
        if (id) return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
      }
      if (u.hostname.includes('youtu.be')) {
        const id = u.pathname.slice(1);
        if (id) return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
      }
    } catch {}
    return '';
  }

  youtubeEmbed(url) {
    try {
      const u = new URL(url);
      if (u.hostname.includes('youtube.com')) {
        const id = u.searchParams.get('v');
        if (id) return `https://www.youtube.com/embed/${id}`;
      }
      if (u.hostname.includes('youtu.be')) {
        const id = u.pathname.slice(1);
        if (id) return `https://www.youtube.com/embed/${id}`;
      }
    } catch {}
    return url;
  }

  /* ========== Lightbox Methods ========== */
  openLightboxImage(src, title = '') {
    const lbTitle = this.$('#lightboxTitle');
    if (lbTitle) lbTitle.textContent = title || 'Preview';
    if (!this.stage || !this.lb) return;

    this.stage.innerHTML = '';
    const img = document.createElement('img');
    img.src = src;
    img.alt = title || 'Image preview';
    this.stage.appendChild(img);

    this.lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  openLightboxVideo(embedUrl, title = 'Video') {
    const lbTitle = this.$('#lightboxTitle');
    if (lbTitle) lbTitle.textContent = title;
    if (!this.stage || !this.lb) return;

    this.stage.innerHTML = '';
    const iframe = document.createElement('iframe');
    iframe.src =
      embedUrl + (embedUrl.includes('?') ? '&' : '?') + 'autoplay=1&rel=0';
    iframe.setAttribute(
      'allow',
      'autoplay; encrypted-media; picture-in-picture'
    );
    iframe.setAttribute('allowfullscreen', 'true');

    this.stage.appendChild(iframe);
    this.lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  closeLightbox() {
    if (!this.lb || !this.stage) return;
    this.lb.classList.remove('open');
    this.stage.innerHTML = '';
    document.body.style.overflow = '';
  }

  /* ========== Comments ========== */
  addComment(e) {
    e.preventDefault();
    const input = this.$('#commentInput');
    if (!input) return false;
    const text = (input.value || '').trim();
    if (!text) return false;

    const section = this.$('#comments');
    if (!section) return false;

    const wrap = document.createElement('div');
    wrap.className = 'comment';
    wrap.innerHTML = `
      <div class="avatar glass-soft">
        <img src="https://i.pravatar.cc/72?u=${Date.now()}" alt="User"/>
      </div>
      <div>
        <div class="bubble glass-soft"></div>
        <small class="muted">— You · just now</small>
      </div>
    `;
    wrap.querySelector('.bubble').textContent = text;

    const form = section.querySelector('.comment-form');
    section.insertBefore(wrap, form || null);

    input.value = '';
    return false;
  }

  /* ========== Main App Init ========== */
  init() {
    // Resolve item from this.data (array or single object)
    let item = null;
    if (Array.isArray(this.data)) {
      const params = new URLSearchParams(location.search);
      const id = params.get('id');
      item = id ? this.data.find((a) => a.id === id) : this.data[0];
    } else {
      item = this.data;
    }

    if (!item) {
      console.error('No artwork item resolved from JSON');
      return;
    }

    // Background image
    const bgFromJson =
      item.image ||
      (Array.isArray(item.gallery) && item.gallery.length
        ? item.gallery[0].url
        : '');
    if (bgFromJson) {
      document.body.style.setProperty('--page-bg', `url("${bgFromJson}")`);
    }

    // Derived fields
    const detailsPairs = [
      { label: 'Year', value: item.year ?? '-' },
      {
        label: 'Price',
        value: item.price
          ? `${item.currency || 'AED'} ${(+item.price).toLocaleString()}`
          : '—',
      },
      { label: 'Orientation', value: item.orientation || '—' },
    ];

    const gallery = (item.gallery || []).map((g) => ({
      url: g.url,
      desc: g.desc || 'Preview',
    }));

    const videos = (item.videos || []).map((v) => ({
      embed: this.youtubeEmbed(v.url),
      thumb: v.thumb || this.youtubeThumb(v.url),
      desc: v.desc || 'Video',
    }));

    // Templates
    const tpl = {
      hero: this.getTpl('tpl-hero'),
      sectionDesc: this.getTpl('tpl-section-desc'),
      details: this.getTpl('tpl-details'),
      gallery: this.getTpl('tpl-gallery'),
      videos: this.getTpl('tpl-videos'),
      artist: this.getTpl('tpl-artist'),
      comments: this.getTpl('tpl-comments'),
      mainImage: this.getTpl('tpl-main-image'),
      voiceover: this.getTpl('tpl-voiceover'),
    };

    /* ---------- HERO ---------- */
    this.renderInto(this.$('.hero-title'), tpl.hero, {
      title: item.title,
      tags: item.tags || [],
      dimensions: item.dimensions,
      availability: item.availability,
      text: item.description,
    });

    /* ---------- DETAILS ---------- */
    const detailsEl = this.$('#details');
    if (detailsEl) {
      detailsEl.insertAdjacentHTML(
        'afterbegin',
        Mustache.render(tpl.sectionDesc, {
          text:
            this.strip(item.description) ||
            'Artwork details including dimensions, materials, orientation, and presentation.',
        })
      );
      this.renderInto(detailsEl, tpl.details, {
        pairs: detailsPairs,
      });
    }

    /* ---------- VOICEOVER ---------- */
    const voiceEl = document.getElementById('voiceover');

    const audioUrl =
      item.audio?.url ||
      item.voiceover?.url ||
      item.voiceOver?.url ||
      item.audioUrl ||
      item.voiceoverUrl;

    const audioTitle =
      item.audio?.title ||
      item.voiceover?.title ||
      item.voiceOver?.title ||
      item.audioTitle ||
      'Narration';

    if (voiceEl && audioUrl) {
      voiceEl.insertAdjacentHTML(
        'afterbegin',
        Mustache.render(tpl.sectionDesc, {
          text: 'Listen to the narrated description of the artwork. Use Play/Pause to control playback or Stop to reset to the beginning.',
        })
      );

      this.renderInto(voiceEl, tpl.voiceover, { title: audioTitle });

      const audio = new Audio(audioUrl);
      const playPauseBtn = voiceEl.querySelector('.playpause');
      const stopBtn = voiceEl.querySelector('[data-action="stop"]');
      const posEl = voiceEl.querySelector('.time .pos');
      const durEl = voiceEl.querySelector('.time .dur');

      audio.addEventListener('loadedmetadata', () => {
        if (durEl) durEl.textContent = this.fmtTime(audio.duration);
      });

      audio.addEventListener('timeupdate', () => {
        if (posEl) posEl.textContent = this.fmtTime(audio.currentTime);
      });

      audio.addEventListener('ended', () => {
        if (playPauseBtn) playPauseBtn.textContent = 'Play';
        if (posEl) posEl.textContent = '0:00';
      });

      voiceEl.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;

        const action = btn.dataset.action;

        if (action === 'toggle') {
          if (audio.paused) {
            audio
              .play()
              .then(() => {
                btn.textContent = 'Pause';
              })
              .catch(console.error);
          } else {
            audio.pause();
            btn.textContent = 'Play';
          }
        }

        if (action === 'stop') {
          audio.pause();
          audio.currentTime = 0;
          if (playPauseBtn) playPauseBtn.textContent = 'Play';
          if (posEl) posEl.textContent = '0:00';
        }
      });
    }

    /* ---------- IMAGES ---------- */
    const imagesEl = this.$('#images');
    if (imagesEl) {
      imagesEl.insertAdjacentHTML(
        'afterbegin',
        Mustache.render(tpl.sectionDesc, {
          text: 'Browse close-ups, installation views, and studio shots to appreciate surface detail. Tap any thumbnail to open the lightbox.',
        })
      );
      this.renderInto(imagesEl, tpl.gallery, { gallery });

      imagesEl.addEventListener('click', (e) => {
        const link = e.target.closest('.thumb');
        if (!link) return;
        e.preventDefault();
        const img = link.querySelector('img');
        if (img) {
          this.openLightboxImage(
            img.src,
            link.dataset.title || img.alt || 'Preview'
          );
        }
      });
    }

    /* ---------- VIDEOS ---------- */
    const videosEl = this.$('#videos');
    if (videosEl) {
      videosEl.insertAdjacentHTML(
        'afterbegin',
        Mustache.render(tpl.sectionDesc, {
          text: 'Watch making-of clips, time-lapses, and curator walk-throughs. Tap a card to play in the lightbox.',
        })
      );
      this.renderInto(videosEl, tpl.videos, { videos });

      videosEl.addEventListener('click', (e) => {
        const card = e.target.closest('.video-card');
        if (!card) return;
        const url = card.dataset.embed;
        const title = card.dataset.title || 'Video';
        this.openLightboxVideo(url, title);
      });
    }

    /* ---------- MAIN IMAGE ---------- */
    const mainSrc =
      item.image ||
      (Array.isArray(item.gallery) && item.gallery.length
        ? item.gallery[0].url
        : '');

    const mainEl = this.$('#main-image');
    if (mainEl && mainSrc) {
      mainEl.insertAdjacentHTML(
        'afterbegin',
        Mustache.render(tpl.sectionDesc, {
          text: 'High-resolution primary view of the artwork. Tap the image to open a lightbox preview.',
        })
      );

      this.renderInto(mainEl, tpl.mainImage, {
        src: mainSrc,
        title: item.title || 'Artwork',
        alt: item.title || 'Artwork',
      });

      mainEl.addEventListener('click', (e) => {
        const link = e.target.closest('.main-image-link');
        if (!link) return;
        e.preventDefault();
        this.openLightboxImage(mainSrc, item.title || 'Artwork');
      });
    }

    /* ---------- ABOUT ---------- */
    const aboutEl = this.$('#about');
    if (aboutEl) {
      aboutEl.insertAdjacentHTML(
        'afterbegin',
        Mustache.render(tpl.sectionDesc, {
          text: 'Learn about the artist’s background, influences, and recent exhibitions.',
        })
      );
      this.renderInto(aboutEl, tpl.artist, {
        avatar:
          item.artist?.avatar ||
          'https://images.unsplash.com/photo-1544006659-f0b21884ce1d?q=80&w=300&auto=format&fit=crop',
        name: item.artist?.name || 'Layla Al Qasimi',
        tagline: item.artist?.tagline || 'Contemporary painter based in Dubai.',
        bio:
          item.artist?.bio || 'Explores light and texture in arid landscapes.',
      });
    }

    /* ---------- COMMENTS SECTION ---------- */
    const commentsEl = this.$('#comments');
    if (commentsEl) {
      commentsEl.insertAdjacentHTML(
        'afterbegin',
        Mustache.render(tpl.sectionDesc, {
          text: 'Share thoughts, ask questions, or request information about the piece.',
        })
      );
      this.renderInto(commentsEl, tpl.comments, {
        comments: item.comments || [
          {
            author: 'Amal',
            ago: '2h ago',
            text: 'Love the palette!',
            avatar: 'https://i.pravatar.cc/72?img=12',
          },
          {
            author: 'Rami',
            ago: '1d ago',
            text: 'Are prints available?',
            avatar: 'https://i.pravatar.cc/72?img=32',
          },
        ],
      });
    }
  }
}
