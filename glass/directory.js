// The Gallery shares its current image selection with the site's project directory.
const projectGroups = [
  { id: 'films', title: '影片', titleEn: 'Films', categories: ['Film', 'AI Film'] },
  { id: 'photography', title: '攝影', titleEn: 'Photography', categories: ['Photography'], imageUnit: '張照片' },
  { id: 'design', title: '平面設計', titleEn: 'Graphic design', categories: ['Design'] },
  { id: 'packaging', title: '3D 包裝', titleEn: '3D packaging', categories: ['3D Packaging'], imageUnit: '件模型' },
  { id: 'other', title: '其他作品', titleEn: 'Other work', categories: [] },
];

export function createDirectory(dialog, projects, openItem) {
  const scopes = dialog.querySelector('#index-scopes');
  const images = dialog.querySelector('#index-images');
  const list = dialog.querySelector('#index-list');
  const modes = [...scopes.querySelectorAll('button')];
  let returnPoint = null;

  function renderProjects() {
    const groups = projectGroups.map(group => ({ ...group, entries: [] }));
    for (const project of projects) {
      const group = groups.find(group => group.categories.includes(project.category)) ?? groups.at(-1);
      group.entries.push(project);
    }
    const sections = groups.filter(group => group.entries.length).map(group => {
      const section = document.createElement('section');
      section.className = 'index-group';
      section.dataset.indexGroup = group.id;
      const header = document.createElement('header');
      header.className = 'index-group-header';
      const heading = document.createElement('h2');
      heading.id = `index-group-${group.id}`;
      section.setAttribute('aria-labelledby', heading.id);
      const english = document.createElement('span');
      english.lang = 'en';
      english.textContent = group.titleEn;
      heading.append(group.title, english);
      const count = document.createElement('span');
      count.className = 'index-group-count';
      count.textContent = `${group.entries.length} 個系列`;
      header.append(heading, count);
      section.append(header);

      for (const project of group.entries) {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'index-project';
        row.dataset.directoryKey = `project:${project.id}`;
        const cover = document.createElement('img');
        cover.src = project.cover;
        cover.alt = '';
        cover.loading = 'lazy';
        const name = document.createElement('span');
        name.className = 'index-project-name';
        name.append(project.title);
        if (project.titleZh && project.titleZh !== project.title) {
          const translation = document.createElement('small');
          translation.textContent = project.titleZh;
          name.append(translation);
        }
        const films = project.items.filter(item => item.type === 'video').length;
        const stills = project.items.length - films;
        const details = document.createElement('span');
        details.className = 'index-project-count';
        details.textContent = [
          stills && `${stills} ${group.imageUnit || '件作品'}`,
          films && `${films} 部影片`,
          project.category === 'AI Film' && 'AI 輔助',
        ].filter(Boolean).join(' · ');
        row.append(cover, name, details);
        row.addEventListener('click', () => openItem(project.id, 0, row));
        section.append(row);
      }
      return section;
    });
    list.classList.add('is-grouped');
    list.replaceChildren(...sections);
  }
  renderProjects();

  function renderImages(entries) {
    const cards = entries.map((entry, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'index-image';
      button.dataset.directoryKey = entry.key;
      const title = entry.item.labelZh || entry.item.label || entry.project.title;
      const project = entry.project.titleZh || entry.project.title;
      const number = String(index + 1).padStart(2,'0');
      button.setAttribute('aria-label', [number, title, project !== title && project].filter(Boolean).join(' · '));
      const img = document.createElement('img');
      img.alt = '';
      img.src = entry.item.small || entry.item.image;
      img.loading = 'lazy';
      const caption = document.createElement('span');
      caption.className = 'index-image-caption';
      const position = document.createElement('small');
      position.className = 'index-image-number';
      position.textContent = number;
      const name = document.createElement('span');
      name.className = 'index-image-name';
      name.textContent = title;
      caption.append(position, name);
      if (title !== project) {
        const series = document.createElement('small');
        series.className = 'index-image-project';
        series.textContent = project;
        caption.append(series);
      }
      button.append(img, caption);
      button.addEventListener('click', () => openItem(entry.projectId,entry.index,button));
      return button;
    });
    images.replaceChildren(...cards);
  }

  function select(scope) {
    images.hidden = scope !== 'images';
    list.hidden = !images.hidden;
    for (const button of modes) button.setAttribute('aria-pressed',String(button.dataset.indexScope === scope));
  }

  for (const mode of modes) {
    mode.addEventListener('click', () => {
      const scope = mode.dataset.indexScope;
      const hash = scope === 'projects' ? '#helix/index/projects' : '#helix/index';
      history.replaceState(history.state,'',hash);
      select(scope);
      dialog.scrollTop = 0;
    });
  }

  return {
    remember(trigger) {
      returnPoint = {hash:location.hash, trigger, key:trigger?.dataset.directoryKey, scroll:dialog.scrollTop};
    },
    clear() { returnPoint = null; },
    show(entries, requestedScope) {
      // showModal moves focus synchronously; capture the intended return card first.
      const saved = returnPoint?.hash === location.hash ? returnPoint : null;
      returnPoint = null;
      const hasImages = Array.isArray(entries);
      scopes.hidden = !hasImages;
      modes[0].querySelector('span').textContent = hasImages ? String(entries.length) : '';
      modes[1].querySelector('span').textContent = String(projects.length);
      renderImages(entries || []);
      select(hasImages && requestedScope !== 'projects' ? 'images' : 'projects');
      if (!dialog.open) dialog.showModal();
      const focused = saved?.trigger?.isConnected ? saved.trigger :
        saved?.key && [...dialog.querySelectorAll('[data-directory-key]')].find(el => el.dataset.directoryKey === saved.key);
      dialog.scrollTop = saved?.scroll || 0;
      (focused || dialog.querySelector('#close-index')).focus({preventScroll:true});
    }
  };
}
