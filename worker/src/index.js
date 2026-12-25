import { handle } from './handle.js';
export { RestTimer } from './rest.js';

export default {
  fetch(request, env) {
    return handle(request, env, Date.now());
  },
};
