/** 工作台 */

import type { Domain } from '../../shared/domain.js'

export const officeModule = {
  id: 'office',
  enabled: true,
  stages: [],
  channels: ['doc'],
} as const satisfies Domain
