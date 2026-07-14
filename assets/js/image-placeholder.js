(function () {
  'use strict';

  var imagePlaceholder = window.buildflow?.imagePlaceholder || '';

  if (!imagePlaceholder) return;

  // Add CSS to hide placeholder from panel
  var style = document.createElement('style');
  style.textContent = '.builderius-placeholder-hidden { display: none !important; }';
  document.head.appendChild(style);

  // Wait for builder to initialize
  var pollTimer = setInterval(function () {
    if (!document.querySelector('.uniMainPanel')) return;
    clearInterval(pollTimer);
    init();
  }, 200);

  function init() {
    setInterval(hideFromPanel, 500);
  }

  function hideFromPanel() {
    var inputs = document.querySelectorAll('.uniLeftPanel input');
    for (var i = 0; i < inputs.length; i++) {
      var input = inputs[i];
      if (input.value === imagePlaceholder && input.style.color !== 'transparent') {
        input.style.color = 'transparent';
      } else if (input.value !== imagePlaceholder && input.style.color === 'transparent') {
        input.style.color = '';
      }
    }

    var images = document.querySelectorAll('.uniLeftPanel img');
    for (var j = 0; j < images.length; j++) {
      var img = images[j];
      var isPlaceholder = img.src === imagePlaceholder;
      var isHidden = img.classList.contains('builderius-placeholder-hidden');

      if (isPlaceholder && !isHidden) {
        img.classList.add('builderius-placeholder-hidden');
      } else if (!isPlaceholder && isHidden) {
        img.classList.remove('builderius-placeholder-hidden');
      }
    }
  }
})();
