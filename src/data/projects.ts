import { parseProjects, type Project } from '../models/content';
import { withBase } from '../lib/utils';

/**
 * Showcase projects, rendered on `/projects` and as thumbnails on the home page.
 * Paths are site-relative; `withBase` adds the `/youtube` prefix.
 * Validated against `projectSchema`, so a malformed entry fails the build.
 */
export const projects: Project[] = parseProjects([
	{
		title: 'Batch File Executor',
		description: 'Executes selected batch file',
		imageUrl: withBase('resource/projects/01-batch-executor.png'),
		link: withBase('projects/batch-executor/'),
		tags: ['.NET 8', 'SQLite', 'XUnit', 'WinForms'],
	},
	{
		title: 'Simple OPCUA Server and Client',
		description: 'A demo project',
		imageUrl: withBase('resource/projects/02-simple-opcua-server-and-client.png'),
		link: withBase('projects/simple-opcua-server-and-client/'),
		tags: ['.net', 'python', 'IoT', 'OPC-UA', 'docker'],
	},
]);
