import { stopOfficeHost } from '../../scripts/e2e-office-host.mjs'

export default async function teardown() {
  await stopOfficeHost()
}
