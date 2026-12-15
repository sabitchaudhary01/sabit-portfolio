(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  $('#year').textContent = new Date().getFullYear();

  const burger = $('.burger');
  const links = $('.links');
  const setMenu = open => {
    links.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.firstElementChild.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
  };
  burger.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  $$('a', links).forEach(a => a.addEventListener('click', () => setMenu(false)));

  const fillBar = el => {
    $('i', el).style.width = el.dataset.level + '%';
  };
  const revealObs = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('visible');
      $$('.bar', e.target).forEach(fillBar);
      obs.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  $$('.reveal').forEach(el => revealObs.observe(el));
  if (reduce) $$('.bar').forEach(fillBar);

  const sections = $$('main section');
  const navLinks = $$('a', links);
  const navObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => navObs.observe(s));

  $$('.t-head').forEach(btn => {
    btn.addEventListener('click', () => {
      const body = btn.nextElementSibling;
      const open = body.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
    });
  });

  const toast = $('.toast');
  let timer;
  const showToast = msg => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('show'), 2800);
  };
  $$('.demo').forEach(b => b.addEventListener('click', () => showToast(b.dataset.name + ': live demo is coming soon.')));

  const flip = $('.flip');
  const front = $('.face.front');
  const back = $('.face.back');
  const setFace = flipped => {
    flip.classList.toggle('flipped', flipped);
    front.inert = flipped;
    back.inert = !flipped;
    (flipped ? $('.flip-btn', back) : $('.flip-btn', front)).focus({ preventScroll: true });
  };
  back.inert = true;
  $$('.flip-btn', flip).forEach(b => b.addEventListener('click', () => setFace(!flip.classList.contains('flipped'))));

  if (fine && !reduce) {
    $$('.tilt').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateZ(0)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  if (fine) {
    const cur = $('.cursor');
    document.body.classList.add('has-cursor');
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
    const loop = () => {
      cx += (tx - cx) * (reduce ? 1 : 0.22);
      cy += (ty - cy) * (reduce ? 1 : 0.22);
      cur.style.transform = `translate(${cx - cur.offsetWidth / 2}px, ${cy - cur.offsetHeight / 2}px)`;
      raf = requestAnimationFrame(loop);
    };
    addEventListener('mousemove', e => {
      tx = e.clientX; ty = e.clientY;
      cur.classList.add('on');
      if (!raf) loop();
    });
    document.addEventListener('mouseleave', () => cur.classList.remove('on'));
    document.addEventListener('mouseover', e => {
      cur.classList.toggle('hover', !!e.target.closest('a, button'));
    });
  }
})();


async function downloadCV() {
  const url = "assets/Sabit_Chaudhary_CV.pdf";
  const fileName = "Sabit_Chaudhary_CV.pdf";

  try {
    // Fetch the file and save it as a blob, which forces a download
    const response = await fetch(url);
    if (!response.ok) throw new Error("File not found");
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(blobUrl);
  } catch (error) {
    // Fallback: plain download link
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
}