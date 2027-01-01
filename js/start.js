/* Everything is loaded: open the save and show the home screen. */
(function () {
  const G = window.G; G.load(); document.documentElement.classList.toggle('big', !!G.S.set.big); G.look.start(); G.home();
})();
