import { defineResource } from '@openv/tooling';

export default defineResource({
  description: 'Sample module built only on @openv/sdk-server and @openv/sdk-client',
  version: '0.1.0',
  dependencies: ['openv-core'],
});
