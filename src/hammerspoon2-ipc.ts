import { stripVTControlCharacters } from 'node:util'
import { dedent } from 'es-toolkit'
import { exec } from 'tinyexec'

export const Hammerspoon2Ipc = {
  /**
   * jsCode 需要使用分号
   * hs2要求：单行代码, 为了达成要求, 需要使用 `;`
   */
  async evaluate(jsCode: string) {
    const usingCode = dedent(jsCode).replaceAll('\n', '')
    let { stdout } = await exec('hs2', ['--no-prompt'], { stdin: usingCode })
    stdout = stripVTControlCharacters(stdout) // strip ansi
    const prefix = 'Connected to Hammerspoon 2'
    if (stdout.startsWith(prefix)) stdout = stdout.slice(prefix.length)
    stdout = stdout.trim()
    return stdout
  },

  async getMainWindowIdByBundleId(appName: string) {
    const output = await Hammerspoon2Ipc.evaluate(`
      const app = hs.application.matchingBundleID("${appName}");
      app?.mainWindow?.id
    `)
    if (!output) return
    return Number(output)
  },
  async getMainWindowIdByAppName(appName: string) {
    const output = await Hammerspoon2Ipc.evaluate(`
      const app = hs.application.matchingName("${appName}");
      app?.mainWindow?.id
    `)
    if (!output) return
    return Number(output)
  },

  async getWindowInfos() {
    const jsCode = `
      const getWindowInfo = (win) => {
        if (!win) return;
        return {
          id: win.id,
          title: win.title,
          isVisible: win.isVisible,
          isFocused: win.isFocused,
          isFullscreen: win.isFullscreen,
        }
      };
      const app = hs.application.matchingName('Path Finder');
      ({
        mainWindow: getWindowInfo(app?.mainWindow),
        focusedWindow: getWindowInfo(app?.focusedWindow),
      })
    `
    const output = await Hammerspoon2Ipc.evaluate(jsCode)
    return JSON.parse(output)
  },
}
