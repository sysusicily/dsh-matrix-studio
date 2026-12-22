import { startOfficeHost } from '../../scripts/e2e-office-host.mjs'

export default async function setup() {
  const started = await startOfficeHost()
  process.env.E2E_OFFICE_URL = started.url
  process.env.E2E_OFFICE_HOME = started.home
}
