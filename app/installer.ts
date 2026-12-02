interface InstallerAsset {
  name: string
  size: number
  browser_download_url: string
}

export function installerFor(assets: InstallerAsset[], version: string, suffix: string) {
  for (const prefix of ['qiwe-code', 'iwe-code']) {
    const name = `${prefix}-${version}-${suffix}`
    const asset = assets.find((file) => file.size > 0 && file.name === name)
    if (asset) return asset
  }
}
