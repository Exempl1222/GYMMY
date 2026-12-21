import { handle } from './handle.js';

export default {
  fetch(request, env) {
    return handle(request, env, Date.now());
  },
};
