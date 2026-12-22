// Conta visita no site do terreiro. Manda o tipo da página pro Worker, que tira
// robô, guarda só a cidade e um código do dia (sem IP) e grava em site_visitas.
//
// Quem é da casa abre uma vez terreirodocandieiro.com.br/?equipe=1 em cada
// aparelho: o aparelho sai da conta pra sempre (link no card do admin).
//
// As páginas chamam window.visita('horario', { servico }) e window.visita('enviou')
// no agendar, pro funil. O resto é automático no carregar.
(() => {
  const URL_VISITA = window.VISITA_URL || 'https://terreiro-email.hunter-soares-c.workers.dev/visita';
  // Aviso de privacidade no rodapé de toda página que conta visita (vale pra equipe também).
  const aviso = () => {
    const f = document.querySelector('footer'); if (!f || f.querySelector('.aviso-visitas')) return;
    const p = document.createElement('p');
    p.className = 'aviso-visitas';
    p.style.cssText = 'font-size:11px;opacity:.6;margin:12px auto 0;max-width:520px;text-align:center;line-height:1.5';
    p.textContent = 'Contamos as visitas e gravamos a navegação de forma anônima, com o Microsoft Clarity, para melhorar o site. O que você digita nos formulários não é gravado.';
    f.appendChild(p);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aviso); else aviso();
  const q = new URLSearchParams(location.search);
  try {
    if (q.get('equipe') === '1') localStorage.setItem('candieiro_equipe', '1');
    if (q.get('equipe') === '0') localStorage.removeItem('candieiro_equipe');
    if (localStorage.getItem('candieiro_equipe')) { window.visita = () => {}; return; }
  } catch {}
  // Microsoft Clarity (mapa de calor e gravação), conta terreiro.candieiro@gmail.com.
  // Fica depois da trava da equipe: aparelho da casa não entra. O modo padrão
  // (Balanced) já mascara campo de formulário, número e email nas gravações.
  (function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","zx3jvla8wb");
  const nome = location.pathname.split('/').pop().replace('.html', '') || 'index';
  const PAGINAS = { index: 'home', agendar: 'agendar', buzios: 'buzios', 'baralho-cigano': 'baralho', visitar: 'visitar', evento: 'evento', vendas: 'vendas' };
  const ref = document.referrer && !document.referrer.includes(location.host) ? new URL(document.referrer).host : '';
  // Origem pra conversão. ?c=nome-do-post sai do gerador de link do admin.
  // Vale 7 dias neste aparelho: viu o story hoje e agendou amanhã, conta pro
  // story. Chegada nova de fora troca a origem; navegação direta não troca.
  const fonteAgora = /Instagram/.test(navigator.userAgent) ? 'Instagram' : q.get('utm_source') || ref.replace(/^(www|m|l|lm)\./, '');
  const campAgora = (q.get('c') || q.get('utm_campaign') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 60);
  let origem = {};
  try {
    origem = JSON.parse(localStorage.getItem('candieiro_origem') || '{}');
    if (fonteAgora || campAgora) localStorage.setItem('candieiro_origem', JSON.stringify(origem = { fonte: fonteAgora || 'direto', campanha: campAgora, em: Date.now() }));
    else if (Date.now() - (origem.em || 0) > 7 * 86400000) origem = {};
  } catch {}
  window.origemVisita = { fonte: origem.fonte || 'direto', campanha: origem.campanha || '' };
  window.visita = (tipo, extra = {}) => {
    // text/plain não dispara preflight de CORS; o Worker lê o corpo como JSON igual.
    const corpo = JSON.stringify({ tipo, ref, utm: q.get('utm_source') || '', campanha: window.origemVisita.campanha, ...extra });
    if (!navigator.sendBeacon?.(URL_VISITA, corpo)) fetch(URL_VISITA, { method: 'POST', body: corpo, keepalive: true }).catch(() => {});
  };
  window.visita(PAGINAS[nome] || 'outra', { servico: q.get('s') || '' });
})();
