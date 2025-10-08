import { createRoot } from 'react-dom/client';
import '@athena/spark/dist/spark.css';
import Root from '@athena/spark/Root';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement)
	throw new Error('document missing root element in index.html');

const root = createRoot(rootElement);
root.render(
	<Root>
		<App />
	</Root>
);
