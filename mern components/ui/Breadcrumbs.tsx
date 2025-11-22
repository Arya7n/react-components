import React from 'react';
import { Link, useLocation, matchPath } from 'react-router-dom';
import { paths } from '../../config/paths';

const breadcrumbNameMap: Record<string, string> = {
  [paths.app.root.getHref()]: 'Admin',
  [paths.app.dashboard.getHref()]: 'Dashboard',
  [paths.app.users.getHref()]: 'Users',
  [paths.app.prompt.root.getHref()]: 'Prompts',
  [paths.app.prompt.addPrompt.getHref()]: 'Add Prompt',
  [paths.app.prompt.editPrompt.getHref("")]: 'Edit',
  // [paths.app.promptTable.getHref()]: 'Prompt Table',
  // Dynamic routes will be handled separately
  // '/admin/prompt/edit-prompt/:id': 'Edit Prompt',
  [paths.app.addUser.getHref()]: 'Add User',
  '/admin/users/edit-user/:id': 'Edit User',
  [paths.app.chats.root.getHref()]: 'Chats',
  '/admin/chats/:chatId': 'Chat Pannel',
};

const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  const breadcrumbs = pathnames.map((_, index) => {
    const url = '/' + pathnames.slice(0, index + 1).join('/');
    // Find matching breadcrumb name
    let breadcrumbName = breadcrumbNameMap[url];
    if (!breadcrumbName) {
      // Try to match dynamic routes
      Object.keys(breadcrumbNameMap).forEach((path) => {
        if (matchPath({ path, end: true }, url)) {
          breadcrumbName = breadcrumbNameMap[path];
        }
      });
    }
    return { breadcrumbName, url };
  });

  // Add root breadcrumb
  breadcrumbs.unshift({ breadcrumbName: 'Home', url: '/' });

  return (
    <nav className="text-sm breadcrumbs py-2 px-4 bg-gray-100 rounded mb-4">
      <ul className="flex space-x-2">
        {breadcrumbs.map(({ breadcrumbName, url }, index) => {
          const isLast = index === breadcrumbs.length - 1;
          return (
            <li key={url} className="flex items-center">
              {!isLast ? (
                <Link to={url} className="text-blue-600 hover:underline">
                  {breadcrumbName}
                </Link>
              ) : (
                <span className="text-gray-500">{breadcrumbName}</span>
              )}
              {!isLast && <span className="mx-2 text-gray-400">/</span>}
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default Breadcrumbs;
