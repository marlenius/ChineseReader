export function stopEventPropagation(event) {
  event.stopPropagation();
}

export function preventDefaultAndStop(event) {
  event.preventDefault();
  event.stopPropagation();
}

export function runWithStoppedEvent(event, action) {
  preventDefaultAndStop(event);
  action?.();
}
