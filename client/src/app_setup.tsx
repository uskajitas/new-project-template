import type { ShellSetup } from '@skin/shell/Layout';
import { VersionPills } from '@uwidget/versions/version_pills';

// __PROJECT_NAME__'s menu and top bar. Add a section here for each part of the app.

export const appShell: ShellSetup = {
  id: '__PROJECT_NAME__',
  brand: {
    name: '__PROJECT_NAME__',
    sub: '',
    logo: '/mark.svg',
    home: '/home',
  },
  // __PROJECT_NAME__'s version, then each service it imports, each checked against what it runs live.
  info: <VersionPills />,
  sections: [
    {
      id: 'home',
      label: 'Home',
      c: 'navSandbox',
      icon: 'widgets',
      items: [{ to: '/home', label: 'Home', icon: 'widgets' }],
    },
    {
      id: 'code',
      label: 'Docs',
      c: 'navDocs',
      icon: 'rules',
      items: [{ to: '/source-code', label: 'Source code', icon: 'rules' }],
    },
    {
      id: 'admin',
      label: 'Admin',
      c: 'navAdmin',
      icon: 'settings',
      items: [{ to: '/users', label: 'Users', icon: 'agents' }],
    },
  ],
};
