import { fromSxzz } from '@magicdawn/eslint-config'
export default fromSxzz(
  undefined,
  {
    ignores: ['./demo'],
  },
  {
    rules: {
      'e18e/ban-dependencies': ['error', { allowed: ['fs-extra'] }],
    },
  },
)
