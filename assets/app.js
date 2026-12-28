/* MIKE — comportamiento accesible sin dependencias. Datos conceptuales del portafolio. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const WA = '573218842729';
  const whatsApp = (message) => `https://wa.me/${WA}?text=${encodeURIComponent(message)}`;

  // Header y navegación móvil
  const header = $('#header');
  const menuToggle = $('#menuToggle');
  const navigation = $('#navigation');
  const scrollProgress = $('#scrollProgress');
  function closeMenu() {
    navigation.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menú');
    $('use', menuToggle).setAttribute('href', '#i-menu');
  }
  menuToggle.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    if (expanded) closeMenu();
    else {
      navigation.classList.add('open');
      menuToggle.setAttribute('aria-expanded', 'true');
      menuToggle.setAttribute('aria-label', 'Cerrar menú');
      $('use', menuToggle).setAttribute('href', '#i-close');
    }
  });
  $$('a', navigation).forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('click', e => {
    if (!header.contains(e.target)) closeMenu();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && navigation.classList.contains('open')) {
      closeMenu(); menuToggle.focus();
    }
  });
  window.addEventListener('resize', () => { if (window.innerWidth > 900) closeMenu(); }, {passive:true});
  let scrollPending = false;
  function updateScroll() {
    header.classList.toggle('scrolled', window.scrollY > 10);
    const available = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress.style.width = `${available > 0 ? Math.min(100, window.scrollY / available * 100) : 0}%`;
    scrollPending = false;
  }
  window.addEventListener('scroll', () => {
    if (!scrollPending) {
      requestAnimationFrame(updateScroll);
      scrollPending = true;
    }
  }, {passive:true});
  updateScroll();

  // Selector de soluciones con semántica de pestañas
  const solutions = {
    presencia: {index:'01 / PRESENCIA', title:'Haz que tu negocio se vea profesional.', desc:'Sitios y experiencias digitales que explican tu propuesta y facilitan que te encuentren y contacten.', icon:'#i-monitor', service:'Páginas web', list:['Páginas corporativas y landing pages','Catálogos, portafolios y menús digitales','WhatsApp, formularios y SEO básico']},
    sistemas: {index:'02 / SISTEMAS', title:'Tu operación, más clara y conectada.', desc:'Convertimos procesos manuales en herramientas hechas para tus flujos, equipos y necesidades.', icon:'#i-grid', service:'Sistemas a medida', list:['Ventas, caja, POS y pedidos','Inventario, proveedores, despachos y CRM','Roles, paneles y reportes administrativos']},
    publicidad: {index:'03 / PUBLICIDAD', title:'La estrategia correcta para cada mensaje.', desc:'Organizamos la oferta, el anuncio y el recorrido de contacto para generar conversaciones comerciales.', icon:'#i-megaphone', service:'Marketing digital', list:['Anuncios en Meta Ads','Creatividades y textos comerciales','Landing pages, medición y optimización']},
    automatizacion: {index:'04 / AUTOMATIZACIÓN', title:'Menos tareas repetitivas. Más enfoque.', desc:'Exploramos integraciones, aplicaciones y flujos que permiten ordenar el trabajo cotidiano.', icon:'#i-bolt', service:'Aplicaciones y automatización', list:['Aplicaciones web y plataformas','Formularios y registro de solicitudes','Seguimiento comercial e integraciones compatibles']}
  };
  const solTabs = $$('[data-solution]');
  const solPanel = $('#solution-panel');
  function setSolution(key, focus = false) {
    const data = solutions[key]; if (!data) return;
    solTabs.forEach(tab => {
      const active = tab.dataset.solution === key;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.setAttribute('tabindex', active ? '0' : '-1');
      if (active && focus) tab.focus();
    });
    solPanel.setAttribute('aria-labelledby', `tab-${key}`);
    $('#solutionIndex').textContent = data.index;
    $('#solutionTitle').textContent = data.title;
    $('#solutionDesc').textContent = data.desc;
    $('use', $('#solutionIcon')).setAttribute('href', data.icon);
    $('#solutionList').replaceChildren(...data.list.map(text => {
      const li = document.createElement('li'); li.textContent = text; return li;
    }));
    $('#solutionCta').dataset.pickService = data.service;
  }
  solTabs.forEach((tab, i) => {
    tab.addEventListener('click', () => setSolution(tab.dataset.solution));
    tab.addEventListener('keydown', e => {
      const horizontalKeys = ['ArrowRight', 'ArrowDown'];
      const backwardKeys = ['ArrowLeft', 'ArrowUp'];
      if (!horizontalKeys.includes(e.key) && !backwardKeys.includes(e.key) && e.key !== 'Home' && e.key !== 'End') return;
      e.preventDefault();
      let next = i;
      if (horizontalKeys.includes(e.key)) next = (i + 1) % solTabs.length;
      if (backwardKeys.includes(e.key)) next = (i + solTabs.length - 1) % solTabs.length;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = solTabs.length - 1;
      setSolution(solTabs[next].dataset.solution, true);
    });
  });

  // Filtrado del portafolio, incluido el contador accesible
  const projectCards = $$('.project-card');
  const filterButtons = $$('.filter-button');
  filterButtons.forEach(button => button.addEventListener('click', () => {
    filterButtons.forEach(b => {
      const active = button === b;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    let visible = 0;
    projectCards.forEach(card => {
      const match = button.dataset.filter === 'all' || card.dataset.category.split(' ').includes(button.dataset.filter);
      card.hidden = !match;
      if (match) visible++;
    });
    $('#projectCount').textContent = `${visible} proyecto${visible === 1 ? '' : 's'}`;
  }));

  // Información original de los proyectos demostrativos
  const projects = {
    gastropos: {title:'GastroPOS Pro', type:'SISTEMA PARA RESTAURANTES', description:'Concepto de sistema operativo para restaurantes que centraliza ventas, comandas, caja e inventario.', problem:'Información dispersa, control manual y poca trazabilidad del día.', solution:'Un POS conectado con comandas, inventario, caja, recetas y reportes.', components:'POS · Comandas · Inventario · Caja · Reportes', objective:'Reducir errores y mejorar el control operativo.'},
    novahome: {title:'NovaHome Servicios', type:'PÁGINA WEB LOCAL', description:'Sitio de servicios locales diseñado para convertir búsquedas y visitas en solicitudes de cotización.', problem:'El cliente encuentra información fragmentada y no sabe cómo cotizar rápido.', solution:'Web clara con servicios, ubicación, prueba social y contacto directo.', components:'Web · Formularios · Mapas · WhatsApp · SEO local', objective:'Aumentar contactos de clientes cercanos.'},
    fuegosafe: {title:'FuegoSafe Industrial', type:'WEB B2B Y CONTACTOS', description:'Concepto de sitio técnico para una empresa de sistemas contra incendios orientada a ingenieros y compradores empresariales.', problem:'Servicios técnicos difíciles de explicar y contactos poco calificados.', solution:'Web B2B con lenguaje técnico, catálogo y formularios de requerimiento.', components:'Web · Catálogo · Formularios · Leads · B2B', objective:'Generar oportunidades comerciales de mayor calidad.'},
    secureview: {title:'SecureView CCTV', type:'SEGURIDAD ELECTRÓNICA', description:'Landing y catálogo para vender circuitos cerrados y soluciones de videovigilancia a hogares y negocios.', problem:'El usuario no entiende qué solución necesita ni cuánto puede costar.', solution:'Paquetes claros, beneficios, preguntas frecuentes y cotización directa.', components:'Landing · Catálogo · CCTV · WhatsApp · Cotizador', objective:'Convertir la necesidad de seguridad en solicitud de cotización.'},
    impulsa: {title:'Impulsa Local', type:'MARKETING DIGITAL', description:'Ecosistema de captación para negocios locales que conecta Meta Ads, landing y WhatsApp.', problem:'Campañas que generan alcance pero pocas conversaciones útiles.', solution:'Anuncio, landing, CTA y seguimiento con un mismo mensaje comercial.', components:'Meta Ads · Landing · WhatsApp · Embudo · Medición', objective:'Mover tráfico hacia conversaciones comerciales.'},
    flowstock: {title:'FlowStock', type:'SISTEMA ADMINISTRATIVO', description:'Concepto de sistema para centralizar ventas, inventario, proveedores, compras y pedidos.', problem:'Datos repartidos entre hojas de cálculo, chats y registros manuales.', solution:'Panel único con módulos conectados y reportes operativos.', components:'Ventas · Inventario · Compras · Proveedores · Reportes', objective:'Tener una sola fuente de información para operar.'}
  };
  const projectDialog = $('#projectDialog');
  const dialogClose = $('#dialogClose');
  let opener = null;
  function openProject(key, source) {
    const project = projects[key];
    const card = $(`.project-card[data-project="${key}"]`);
    if (!project || !card) return;
    opener = source;
    $('#dialogTitle').textContent = project.title;
    $('#dialogType').textContent = project.type + ' / CONCEPTO DEMOSTRATIVO';
    $('#dialogDescription').textContent = project.description;
    $('#dialogProblem').textContent = project.problem;
    $('#dialogSolution').textContent = project.solution;
    $('#dialogComponents').textContent = project.components;
    $('#dialogObjective').textContent = project.objective;
    const sourceImg = $('.project-photo img', card);
    $('#dialogImage').src = sourceImg.src;
    $('#dialogImage').alt = `Vista demostrativa de ${project.title}`;
    $('#dialogCta').href = whatsApp(`Hola, soy cliente potencial de MIKE. Me interesa una solución similar al concepto ${project.title}. Quisiera una asesoría.`);
    projectDialog.showModal();
    dialogClose.focus();
  }
  $$('[data-open-project]').forEach(button => button.addEventListener('click', () => openProject(button.dataset.openProject, button)));
  dialogClose.addEventListener('click', () => projectDialog.close());
  projectDialog.addEventListener('click', e => {
    if (e.target === projectDialog) projectDialog.close();
  });
  projectDialog.addEventListener('close', () => {
    if (opener && opener.isConnected) opener.focus();
    opener = null;
  });

  // Enlaces de servicios que preseleccionan una cotización
  const contactService = $('#contactService');
  $$('[data-pick-service]').forEach(link => link.addEventListener('click', () => {
    const value = link.dataset.pickService;
    if ([...contactService.options].some(opt => opt.value === value)) contactService.value = value;
  }));

  // Mensaje local: no se envían datos a un servidor
  $('#contactForm').addEventListener('submit', e => {
    e.preventDefault();
    if (!contactService.value) {contactService.focus();return;}
    const detail = $('#contactMessage').value.trim();
    const message = `Hola, equipo MIKE Asesorías y Diseños. Me interesa: ${contactService.value}.${detail ? `\nMi proyecto: ${detail}` : ''}\nQuisiera recibir orientación y una cotización.`;
    const link = whatsApp(message);
    window.location.href = link;
  });

  // Efectos discretos con alternativa sin animación
  const animated = $$('.reveal');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    animated.forEach(el => el.classList.add('visible'));
  } else {
    const reveal = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {entry.target.classList.add('visible'); reveal.unobserve(entry.target);}
      });
    }, {threshold:.08, rootMargin:'0px 0px 35px 0px'});
    animated.forEach(el => reveal.observe(el));
  }
  $('#currentYear').textContent = String(new Date().getFullYear());
})();
