export const sections = {
  features: ['git', 'sftp', 'terminal', 'gitlab-pipelines', 'github-actions', 'workspaces', 'mcp'],
  download: ['macos', 'windows', 'linux'],
  compare: ['vscode', 'sublime-text', 'zed'],
  guides: ['remote-files', 'file-history', 'failed-pipeline'],
  blog: ['rust-editor', 'release-notes'],
} as const
export type Section = keyof typeof sections
export const sectionKeys = Object.keys(sections) as Section[]
export const discoveryPaths = sectionKeys.flatMap((section) =>
  ['', ...sections[section]].map((slug) => '/' + section + '/' + (slug ? slug + '/' : '')),
)

export type Topic = (typeof sections)[Section][number]
export const relatedDocs = {
  git: 'git',
  sftp: 'deployment',
  terminal: 'terminal',
  'gitlab-pipelines': 'pipelines',
  'github-actions': 'accounts',
  workspaces: 'workspaces',
  mcp: 'mcp',
  macos: 'getting-started',
  linux: 'getting-started',
  windows: 'getting-started',
  vscode: 'git',
  'sublime-text': 'workspaces',
  zed: 'deployment',
  'remote-files': 'deployment',
  'file-history': 'git',
  'failed-pipeline': 'pipelines',
  'rust-editor': 'editing',
  'release-notes': 'release-notes',
} as const
export const references: Partial<Record<Topic, string>> = {
  vscode: 'https://code.visualstudio.com/docs/sourcecontrol/overview',
  'sublime-text': 'https://www.sublimetext.com/docs/projects.html',
  zed: 'https://zed.dev/docs/remote-development',
}
