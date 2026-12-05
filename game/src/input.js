'use strict';
/* Starlight Chart — keyboard and mouse input.
   Held keys live in Input.keys; one-shot presses queue in Input.pressed and are
   consumed once per frame by the main loop. */

var Input = {
  keys: {},
  pressed: {},
  clickQueued: false,
  mouseX: 0,
  mouseY: 0
};

function setupInput(canvas) {
  window.addEventListener('keydown', function (e) {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.code) >= 0) e.preventDefault();
    if (!e.repeat) Input.pressed[e.code] = true;
    Input.keys[e.code] = true;
  });
  window.addEventListener('keyup', function (e) {
    Input.keys[e.code] = false;
  });
  window.addEventListener('blur', function () { Input.keys = {}; });
  canvas.addEventListener('mousemove', function (e) {
    var rect = canvas.getBoundingClientRect();
    Input.mouseX = (e.clientX - rect.left) * (SC.VIEW_W / rect.width);
    Input.mouseY = (e.clientY - rect.top) * (SC.VIEW_H / rect.height);
  });
  canvas.addEventListener('mousedown', function () {
    Input.clickQueued = true;
    AudioSys.ensure();
  });
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
}

function consumePressed(code) {
  if (Input.pressed[code]) { Input.pressed[code] = false; return true; }
  return false;
}

function endFrameInput() {
  Input.pressed = {};
  Input.clickQueued = false;
}
