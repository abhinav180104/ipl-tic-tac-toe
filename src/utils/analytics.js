const GAME_ROUTES = {
  hub: { path: '/', title: 'IPL Games — Hub' },
  grid: { path: '/grid', title: 'IPL Grid' },
  bingo: { path: '/bingo', title: 'IPL Bingo' },
  tenable: { path: '/tenable', title: 'IPL Tenable' },
  contexto: { path: '/contexto', title: 'IPL Contexto' },
  careerpath: { path: '/careerpath', title: 'IPL Career Path' },
  missingxi: { path: '/missingxi', title: 'IPL Missing XI' },
};

function isLocalHost() {
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '';
}

export function trackGameView(activeGame) {
  if (typeof window === 'undefined' || isLocalHost()) return;
  const route = GAME_ROUTES[activeGame] || GAME_ROUTES.hub;

  const send = () => {
    if (window.goatcounter && typeof window.goatcounter.count === 'function') {
      window.goatcounter.count({
        path: route.path,
        title: route.title,
      });
      return true;
    }
    return false;
  };

  if (send()) return;

  // Retry briefly if async count.js is still loading
  let attempts = 0;
  const timer = window.setInterval(() => {
    attempts += 1;
    if (send() || attempts >= 15) {
      window.clearInterval(timer);
    }
  }, 250);
}
